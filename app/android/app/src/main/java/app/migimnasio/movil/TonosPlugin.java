package app.migimnasio.movil;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.database.Cursor;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Elegir con qué suenan la alarma y los recordatorios. Ver nativo/tonos.ts. */
@CapacitorPlugin(name = "Tonos")
public class TonosPlugin extends Plugin {

    private static final long MAXIMO = 20L * 1024 * 1024;
    private final Handler hilo = new Handler(Looper.getMainLooper());
    private final Runnable parar = this::parar;
    private Ringtone sonando;

    private static boolean esAlarma(PluginCall call) {
        return "alarma".equals(call.getString("uso"));
    }

    /** La lista de tonos de Android. */
    @PluginMethod
    public void elegir(PluginCall call) {
        String actual = call.getString("actual");
        Intent lista = new Intent(RingtoneManager.ACTION_RINGTONE_PICKER)
            .putExtra(RingtoneManager.EXTRA_RINGTONE_TYPE, esAlarma(call) ? RingtoneManager.TYPE_ALARM : RingtoneManager.TYPE_NOTIFICATION)
            .putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_SILENT, false)
            .putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_DEFAULT, false)
            .putExtra(RingtoneManager.EXTRA_RINGTONE_EXISTING_URI, actual == null ? null : Uri.parse(actual));
        abrir(call, lista, "tonoElegido");
    }

    @ActivityCallback
    private void tonoElegido(PluginCall call, ActivityResult r) {
        if (call == null) return;
        Uri tono = r.getResultCode() == Activity.RESULT_OK && r.getData() != null ? r.getData().getParcelableExtra(RingtoneManager.EXTRA_RINGTONE_PICKED_URI) : null;
        if (tono == null) call.resolve(); // se cerró sin elegir
        else if (!Tonos.seLee(getContext(), tono)) call.reject("Android no deja usar ese tono desde aquí. Prueba con «Un audio tuyo».");
        else {
            Ringtone t = RingtoneManager.getRingtone(getContext(), tono);
            call.resolve(resultado(tono, t == null ? "" : t.getTitle(getContext())));
        }
    }

    /** Un archivo de audio tuyo. No hace falta permiso: solo se lee el que eliges. */
    @PluginMethod
    public void elegirAudio(PluginCall call) {
        if (Build.VERSION.SDK_INT < 29) call.reject("Tu Android no lo permite. Elige un tono de tu teléfono.");
        else abrir(call, new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*"), "audioElegido");
    }

    @ActivityCallback
    private void audioElegido(PluginCall call, ActivityResult r) {
        if (call == null) return;
        Uri audio = r.getResultCode() == Activity.RESULT_OK && r.getData() != null ? r.getData().getData() : null;
        if (audio == null) {
            call.resolve();
            return;
        }
        // Copiar puede tardar: nunca en el hilo que dibuja la pantalla
        new Thread(() -> {
            try {
                String nombre = nombreDe(audio);
                call.resolve(resultado(copiar(audio, nombre, esAlarma(call)), nombre.replaceFirst("\\.[^.]+$", "")));
            } catch (IOException | RuntimeException e) {
                call.reject(e instanceof AudioGrande ? e.getMessage() : "No se pudo usar ese audio.", e);
            }
        }).start();
    }

    private static final class AudioGrande extends IOException {
        AudioGrande() {
            super("Ese audio es muy grande. Elige uno de menos de 20 MB.");
        }
    }

    /**
     * Quien hace sonar un aviso es Android, no la app, y no puede leer un archivo privado tuyo.
     * Por eso se guarda una copia donde Android guarda los tonos: la carpeta Alarmas o Notificaciones.
     */
    private Uri copiar(Uri audio, String nombre, boolean alarma) throws IOException {
        ContentResolver archivos = getContext().getContentResolver();
        String tipo = archivos.getType(audio);
        ContentValues ficha = new ContentValues();
        ficha.put(MediaStore.Audio.Media.DISPLAY_NAME, nombre);
        ficha.put(MediaStore.Audio.Media.MIME_TYPE, tipo != null && tipo.startsWith("audio/") ? tipo : "audio/mpeg");
        ficha.put(MediaStore.Audio.Media.RELATIVE_PATH, alarma ? Environment.DIRECTORY_ALARMS : Environment.DIRECTORY_NOTIFICATIONS);
        ficha.put(MediaStore.Audio.Media.IS_PENDING, 1); // nadie lo ve hasta que esté entero
        Uri copia = archivos.insert(MediaStore.Audio.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), ficha);
        if (copia == null) throw new IOException("Sin sitio para el tono");
        try (InputStream de = archivos.openInputStream(audio); OutputStream a = archivos.openOutputStream(copia)) {
            if (de == null || a == null) throw new IOException("No se pudo abrir");
            byte[] trozo = new byte[65536];
            long total = 0;
            for (int n; (n = de.read(trozo)) > 0; ) {
                if ((total += n) > MAXIMO) throw new AudioGrande();
                a.write(trozo, 0, n);
            }
        } catch (IOException | RuntimeException e) {
            archivos.delete(copia, null, null);
            throw e;
        }
        ficha.clear();
        ficha.put(MediaStore.Audio.Media.IS_PENDING, 0);
        archivos.update(copia, ficha, null, null);
        return copia;
    }

    private String nombreDe(Uri archivo) {
        try (Cursor c = getContext().getContentResolver().query(archivo, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0);
        }
        return "Mi audio";
    }

    /** Borra la copia de un audio que ya no usas. Solo puede borrar las que creó la app. */
    @PluginMethod
    public void olvidar(PluginCall call) {
        try {
            getContext().getContentResolver().delete(Uri.parse(call.getString("uri", "")), null, null);
        } catch (RuntimeException e) {
            // ya no estaba
        }
        call.resolve();
    }

    @PluginMethod
    public void tocar(PluginCall call) {
        Uri tono = Uri.parse(call.getString("uri", ""));
        int segundos = call.getInt("segundos", 5);
        hilo.post(() -> {
            parar();
            Ringtone t = Tonos.seLee(getContext(), tono) ? RingtoneManager.getRingtone(getContext(), tono) : null;
            if (t == null) {
                call.reject("Ese tono ya no está en tu teléfono.");
                return;
            }
            // El mismo volumen que la alarma de verdad
            t.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            sonando = t;
            t.play();
            hilo.postDelayed(parar, segundos * 1000L);
            call.resolve();
        });
    }

    @PluginMethod
    public void callar(PluginCall call) {
        hilo.post(parar);
        call.resolve();
    }

    private void parar() {
        hilo.removeCallbacks(parar);
        if (sonando != null) sonando.stop();
        sonando = null;
    }

    @Override
    protected void handleOnStop() {
        parar();
    }

    @PluginMethod
    public void canalAvisos(PluginCall call) {
        call.resolve(new JSObject().put("id", Tonos.canalAvisos(getContext(), call.getString("sonido", "Normal"), call.getString("tono", ""))));
    }

    private void abrir(PluginCall call, Intent pantalla, String alVolver) {
        try {
            startActivityForResult(call, pantalla, alVolver);
        } catch (android.content.ActivityNotFoundException e) {
            call.reject("Tu teléfono no tiene una app para elegirlo.");
        }
    }

    private static JSObject resultado(Uri tono, String nombre) {
        return new JSObject().put("uri", tono.toString()).put("nombre", nombre);
    }
}
