package app.migimnasio.movil;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.net.Uri;
import android.provider.Settings;
import java.io.IOException;

/** Qué archivo suena: uno de la app, un tono del teléfono o un audio tuyo. */
final class Tonos {

    private static final String PREFIJO = "avisos-";

    private Tonos() {}

    /** Si el tono ya no existe (lo borraste, o cambiaste de teléfono), devuelve el sonido de la app: nunca se queda mudo. */
    static Uri archivo(Context c, String sonido, String tono) {
        if (!tono.isEmpty() && seLee(c, Uri.parse(tono))) return Uri.parse(tono);
        if (sonido.equals("Normal")) return Settings.System.DEFAULT_NOTIFICATION_URI;
        // El nombre del archivo, no su número: el número puede cambiar en cada versión y el canal lo recuerda
        return Uri.parse("android.resource://" + c.getPackageName() + "/raw/alarma_" + switch (sonido) {
            case "Silbato" -> "silbato";
            case "Digital" -> "digital";
            case "Gong" -> "gong";
            case "Suave" -> "suave";
            default -> "campana";
        });
    }

    static boolean seLee(Context c, Uri tono) {
        try (AssetFileDescriptor a = c.getContentResolver().openAssetFileDescriptor(tono, "r")) {
            return a != null;
        } catch (IOException | RuntimeException e) {
            return false; // no está, o Android no deja leerlo
        }
    }

    /** Un nombre corto y distinto para cada sonido: Android no deja cambiar el de un canal ya creado. */
    static String clave(Uri archivo) {
        return Integer.toHexString(archivo.toString().hashCode());
    }

    /** Borra los canales que empiezan igual, menos el que se usa ahora. */
    static void borrarOtros(NotificationManager gestor, String prefijo, String menos) {
        for (NotificationChannel otro : gestor.getNotificationChannels()) {
            if (otro.getId().startsWith(prefijo) && !otro.getId().equals(menos)) gestor.deleteNotificationChannel(otro.getId());
        }
    }

    /** El canal de los recordatorios. Usa el volumen de los avisos, no el de las alarmas. */
    static String canalAvisos(Context c, String sonido, String tono) {
        Uri archivo = archivo(c, sonido, tono);
        String id = PREFIJO + clave(archivo);
        NotificationManager gestor = c.getSystemService(NotificationManager.class);
        borrarOtros(gestor, PREFIJO, id);
        NotificationChannel canal = new NotificationChannel(id, "Días de entrenamiento", NotificationManager.IMPORTANCE_HIGH);
        canal.setSound(archivo, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        canal.enableVibration(true);
        canal.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE); // tu mensaje es tuyo: respeta lo que pusiste en Android
        gestor.createNotificationChannel(canal);
        return id;
    }
}
