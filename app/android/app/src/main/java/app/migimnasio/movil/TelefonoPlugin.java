package app.migimnasio.movil;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.view.WindowManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.common.ConnectionResult;
import com.google.android.gms.common.GoogleApiAvailability;
import com.google.android.gms.fitness.FitnessLocal;
import com.google.android.gms.fitness.LocalRecordingClient;
import com.google.android.gms.fitness.data.LocalBucket;
import com.google.android.gms.fitness.data.LocalDataPoint;
import com.google.android.gms.fitness.data.LocalDataSet;
import com.google.android.gms.fitness.data.LocalDataType;
import com.google.android.gms.fitness.data.LocalField;
import com.google.android.gms.fitness.request.LocalDataReadRequest;
import com.google.android.gms.fitness.result.LocalDataReadResponse;
import com.google.android.gms.tasks.Task;
import com.google.android.gms.tasks.Tasks;
import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Puente entre la app (TypeScript) y funciones de Android que Capacitor no trae.
 *
 * Los pasos los cuenta el sensor del teléfono y los guarda Google Play Services DENTRO del teléfono,
 * sin cuenta y sin enviarlos a ningún sitio. Cuenta aunque esta app esté cerrada, desde que lo activas.
 * Pasos.java lleva además una cuenta propia, por si ese servicio falla o se retrasa.
 */
@CapacitorPlugin(name = "Telefono", permissions = @Permission(alias = "actividad", strings = { Manifest.permission.ACTIVITY_RECOGNITION }))
public class TelefonoPlugin extends Plugin {

    private SensorEventListener enVivo;

    private static LocalRecordingClient cliente(Context c) {
        return FitnessLocal.getLocalRecordingClient(c);
    }

    private boolean permitido() {
        return Pasos.permitido(getContext());
    }

    @PluginMethod
    public void pasosDisponibles(PluginCall call) {
        int google = GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(getContext(), LocalRecordingClient.LOCAL_RECORDING_CLIENT_MIN_VERSION_CODE);
        call.resolve(new JSObject().put("disponible", google == ConnectionResult.SUCCESS || Pasos.sensor(getContext()) != null));
    }

    @PluginMethod
    public void activarPasos(PluginCall call) {
        if (permitido()) activar(call);
        else requestPermissionForAlias("actividad", call, "trasPermiso");
    }

    @PermissionCallback
    private void trasPermiso(PluginCall call) {
        if (permitido()) activar(call);
        else call.resolve(new JSObject().put("concedido", false));
    }

    private void activar(PluginCall call) {
        Pasos.activar(getContext(), true);
        escuchar(true);
        suscribir(getContext())
            .addOnSuccessListener((r) -> call.resolve(new JSObject().put("concedido", true)))
            .addOnFailureListener((e) -> {
                if (Pasos.sensor(getContext()) != null) call.resolve(new JSObject().put("concedido", true)); // queda el otro contador
                else call.reject("No se pudo activar el contador de pasos.", e);
            });
    }

    /** Pide a Google Play Services que cuente. Repetirlo no hace daño, y lo recupera si había dejado de hacerlo. */
    @SuppressLint("MissingPermission") // quien llama ya lo comprobó
    static Task<Void> suscribir(Context c) {
        return cliente(c).subscribe(LocalDataType.TYPE_STEP_COUNT_DELTA);
    }

    @PluginMethod
    public void desactivarPasos(PluginCall call) {
        escuchar(false);
        Pasos.activar(getContext(), false);
        if (!permitido()) {
            call.resolve();
            return;
        }
        cliente(getContext())
            .unsubscribe(LocalDataType.TYPE_STEP_COUNT_DELTA)
            .addOnCompleteListener((r) -> call.resolve()); // aunque Google falle, nuestro contador ya está apagado
    }

    /** Con la app abierta, el número sube mientras caminas. */
    private void escuchar(boolean si) {
        SensorManager gestor = getContext().getSystemService(SensorManager.class);
        if (enVivo != null) gestor.unregisterListener(enVivo);
        enVivo = null;
        if (!si || !Pasos.activo(getContext())) return;
        enVivo = new SensorEventListener() {
            @Override
            public void onSensorChanged(SensorEvent e) {
                Pasos.anotar(getContext(), (long) e.values[0]);
                notifyListeners("pasos", new JSObject());
            }

            @Override
            public void onAccuracyChanged(Sensor s, int a) {}
        };
        gestor.registerListener(enVivo, Pasos.sensor(getContext()), SensorManager.SENSOR_DELAY_NORMAL);
    }

    @Override
    protected void handleOnStart() {
        super.handleOnStart();
        escuchar(true);
    }

    @Override
    protected void handleOnStop() {
        super.handleOnStop();
        escuchar(false);
        Widgets.pintar(getContext());
    }

    /** Pasos de cada tramo (un día): el mayor de los dos contadores. Un tramo sin ninguna medición devuelve null, no 0. */
    @PluginMethod
    public void leerPasos(PluginCall call) {
        if (!permitido()) {
            call.reject("Falta el permiso «Actividad física».", "SIN_PERMISO");
            return;
        }
        Context c = getContext();
        // Quien ya lo tenía activado en una versión anterior no debe volver a activarlo
        if (!Pasos.datos(c).getBoolean("activo", false)) {
            Pasos.activar(c, true);
            escuchar(true);
        }
        suscribir(c);
        List<Task<LocalDataReadResponse>> lecturas = new ArrayList<>();
        List<Integer> propios = new ArrayList<>();
        try {
            for (JSONObject t : call.getArray("tramos", new JSArray()).<JSONObject>toList()) {
                long inicio = t.getLong("inicio");
                propios.add(Pasos.deDia(c, Instant.ofEpochMilli(inicio).atZone(ZoneId.systemDefault()).toLocalDate().toString()));
                lecturas.add(cliente(c).readData(
                    new LocalDataReadRequest.Builder()
                        .aggregate(LocalDataType.TYPE_STEP_COUNT_DELTA)
                        .bucketByTime(1, TimeUnit.DAYS)
                        .setTimeRange(inicio, t.getLong("fin"), TimeUnit.MILLISECONDS)
                        .build()
                ));
            }
        } catch (JSONException | IllegalArgumentException | IllegalStateException e) {
            call.reject("Fechas no válidas.", e);
            return;
        }
        // whenAllComplete espera a todas aunque alguna falle: antes, un solo día con error borraba los demás
        Tasks.whenAllComplete(lecturas).addOnCompleteListener((r) -> {
            JSArray pasos = new JSArray();
            for (int i = 0; i < lecturas.size(); i++) {
                Integer total = mayor(lecturas.get(i).isSuccessful() ? sumar(lecturas.get(i).getResult()) : null, propios.get(i));
                pasos.put(total == null ? JSONObject.NULL : total);
            }
            call.resolve(new JSObject().put("pasos", pasos));
        });
    }

    private static Integer mayor(Integer a, Integer b) {
        if (a == null) return b;
        return b == null || a > b ? a : b;
    }

    private static Integer sumar(LocalDataReadResponse respuesta) {
        Integer total = null;
        for (LocalBucket b : respuesta.getBuckets()) {
            for (LocalDataSet conjunto : b.getDataSets()) {
                for (LocalDataPoint p : conjunto.getDataPoints()) {
                    total = (total == null ? 0 : total) + p.getValue(LocalField.FIELD_STEPS).asInt();
                }
            }
        }
        return total;
    }

    @PluginMethod
    public void mantenerEncendida(PluginCall call) {
        boolean activa = Boolean.TRUE.equals(call.getBoolean("activa", false));
        // Todo lo que toca la pantalla debe hacerse en el hilo principal de Android
        getActivity().runOnUiThread(() -> {
            if (activa) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }
}
