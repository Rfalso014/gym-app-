package app.migimnasio.movil;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import java.util.List;

/**
 * La alarma de fin de descanso. La lleva Android, no la app: suena con la pantalla apagada o con la app cerrada.
 * Mientras descansas hay un aviso con la cuenta atrás y una barra que baja (la mueve CuentaServicio); al acabar, otro que suena y enciende la pantalla.
 */
final class AlarmaDescanso {

    static final String FIN = "app.migimnasio.movil.FIN_DESCANSO", MAS = "app.migimnasio.movil.MAS_DESCANSO", SALTAR = "app.migimnasio.movil.SALTAR_DESCANSO";
    static final int ID_CUENTA = 102;
    private static final int ID_ALARMA = 101; // del 1 al 16 los usa avisos.ts; el 100, AppActualizada
    private static final String CANAL_CUENTA = "descanso-cuenta", PREFIJO = "alarma-";
    private static final int VERDE = 0xFF23553F;
    private static final long[] VIBRACION = { 0, 250, 120, 250, 400, 250, 120, 250 };

    private AlarmaDescanso() {}

    static SharedPreferences datos(Context c) {
        return c.getSharedPreferences("descanso", Context.MODE_PRIVATE);
    }

    static void programar(Context c, long fin, int total, String despues, String sonido, boolean suena, boolean vibra) {
        datos(c).edit().putLong("fin", fin).putInt("total", total).putString("despues", despues).putString("sonido", sonido)
            .putBoolean("suena", suena).putBoolean("vibra", vibra).putBoolean("saltado", false).apply();
        callar(c);
        poner(c, fin);
    }

    private static void poner(Context c, long fin) {
        AlarmManager reloj = c.getSystemService(AlarmManager.class);
        PendingIntent disparo = orden(c, FIN);
        // setAlarmClock es la única alarma que Android nunca retrasa para ahorrar batería
        if (Build.VERSION.SDK_INT < 31 || reloj.canScheduleExactAlarms()) reloj.setAlarmClock(new AlarmManager.AlarmClockInfo(fin, MainActivity.abrir(c, "/entrenar")), disparo);
        else reloj.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, fin, disparo);
        CuentaServicio.empezar(c);
    }

    static void cancelar(Context c) {
        datos(c).edit().remove("fin").putBoolean("saltado", false).apply();
        c.getSystemService(AlarmManager.class).cancel(orden(c, FIN));
        CuentaServicio.parar(c);
        callar(c);
    }

    /** Botón «+15 s» del aviso. */
    static void sumar(Context c) {
        long fin = datos(c).getLong("fin", 0);
        if (fin <= System.currentTimeMillis()) return;
        fin += 15_000;
        int quedan = (int) ((fin - System.currentTimeMillis()) / 1000);
        // Si ahora queda más de lo previsto, la barra vuelve a estar llena
        datos(c).edit().putLong("fin", fin).putInt("total", Math.max(quedan, datos(c).getInt("total", 0))).apply();
        poner(c, fin);
        AlarmaPlugin.avisarCambio();
    }

    /** Botón «Saltar» del aviso. Si la app está cerrada, se entera al volver a ella. */
    static void saltar(Context c) {
        cancelar(c);
        datos(c).edit().putBoolean("saltado", true).apply();
        AlarmaPlugin.avisarCambio();
    }

    /** Quita la alarma. Al quitar el aviso, Android también corta el sonido. */
    static void callar(Context c) {
        avisos(c).cancel(ID_ALARMA);
    }

    /** Llegó la hora. */
    static void sonar(Context c) {
        SharedPreferences d = datos(c);
        long fin = d.getLong("fin", 0);
        // Una alarma antigua no debe sonar si el descanso se canceló o se alargó justo antes
        if (fin == 0 || fin > System.currentTimeMillis() + 1500) return;
        d.edit().remove("fin").apply();
        CuentaServicio.parar(c);
        if (MainActivity.aLaVista) return; // con la app delante, suena la propia app
        String despues = d.getString("despues", "");
        PendingIntent pantalla = PendingIntent.getActivity(c, 2, new Intent(c, AlarmaActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String canal = canalAlarma(c, d.getString("sonido", "Campana"), d.getBoolean("suena", true), d.getBoolean("vibra", true));
        avisos(c).notify(ID_ALARMA, base(c, canal)
            .setContentTitle("¡A por otra!")
            .setContentText(despues.isEmpty() ? "Se acabó el descanso." : despues)
            .setContentIntent(MainActivity.abrir(c, "/entrenar"))
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setFullScreenIntent(pantalla, true) // enciende la pantalla y se ve encima del bloqueo
            .setAutoCancel(true)
            .setTimeoutAfter(10 * 60_000)
            .build());
    }

    /** Milisegundos que faltan. 0 = no hay descanso en marcha. */
    static long quedan(Context c) {
        return Math.max(0, datos(c).getLong("fin", 0) - System.currentTimeMillis());
    }

    /**
     * El aviso de la cuenta atrás, con su barra. La baja CuentaServicio, que lo crea de nuevo cada segundo.
     * `alDia`: el tiempo se escribe grande en el título. Si nadie va a actualizarlo, solo queda el reloj pequeño de Android, que va solo.
     */
    static Notification cuenta(Context c, boolean alDia) {
        String despues = datos(c).getString("despues", "");
        long fin = datos(c).getLong("fin", 0);
        int quedan = (int) Math.ceil(quedan(c) / 1000.0), total = Math.max(quedan, datos(c).getInt("total", quedan));
        NotificationCompat.Builder aviso = base(c, CANAL_CUENTA)
            .setContentTitle(alDia ? "Descansa " + reloj(quedan) : "Descansando")
            .setContentText(despues.isEmpty() ? null : "Después: " + despues)
            .setContentIntent(MainActivity.abrir(c, "/entrenar"))
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setWhen(fin).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true) // Android mueve estos números solo
            .setOngoing(true).setOnlyAlertOnce(true)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE) // si no, Android puede tardar 10 s en mostrarlo
            .setRequestPromotedOngoing(true) // Android 16: destacado en el bloqueo y con el tiempo arriba, junto a la hora
            .addAction(0, "+15 s", orden(c, MAS))
            .addAction(0, "Saltar", orden(c, SALTAR));
        if (Build.VERSION.SDK_INT >= 36) {
            aviso.setStyle(new NotificationCompat.ProgressStyle()
                .setProgressSegments(List.of(new NotificationCompat.ProgressStyle.Segment(Math.max(1, total)).setColor(VERDE)))
                .setProgress(quedan));
        } else aviso.setProgress(Math.max(1, total), quedan, false);
        return aviso.build();
    }

    static void crearCanalCuenta(Context c) {
        NotificationManager gestor = avisos(c);
        gestor.deleteNotificationChannel("cuenta"); // el de la 1.3.0: era «silencioso» y muchos teléfonos lo ocultan al bloquear
        NotificationChannel canal = new NotificationChannel(CANAL_CUENTA, "Cuenta atrás del descanso", NotificationManager.IMPORTANCE_DEFAULT);
        canal.setSound(null, null); // importancia normal para que se vea, pero sin sonido ni vibración
        canal.enableVibration(false);
        canal.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        gestor.createNotificationChannel(canal);
    }

    static String reloj(int segundos) {
        return segundos / 60 + ":" + (segundos % 60 < 10 ? "0" : "") + segundos % 60;
    }

    private static NotificationCompat.Builder base(Context c, String canal) {
        return new NotificationCompat.Builder(c, canal).setSmallIcon(R.drawable.ic_aviso).setColor(VERDE).setVisibility(NotificationCompat.VISIBILITY_PUBLIC);
    }

    /**
     * En Android el sonido pertenece al canal y no se puede cambiar después de crearlo.
     * Por eso hay un canal por combinación, y al elegir otra se borra el anterior.
     */
    private static String canalAlarma(Context c, String sonido, boolean suena, boolean vibra) {
        String id = PREFIJO + (suena ? sonido : "mudo") + (vibra ? "-vibra" : "");
        for (NotificationChannel otro : avisos(c).getNotificationChannels()) {
            if (otro.getId().startsWith(PREFIJO) && !otro.getId().equals(id)) avisos(c).deleteNotificationChannel(otro.getId());
        }
        NotificationChannel canal = new NotificationChannel(id, "Fin del descanso", NotificationManager.IMPORTANCE_HIGH);
        // USAGE_ALARM: usa el volumen de las alarmas y se oye aunque el teléfono esté en silencio
        AudioAttributes alarma = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        canal.setSound(suena ? Uri.parse("android.resource://" + c.getPackageName() + "/" + archivo(sonido)) : null, suena ? alarma : null);
        if (vibra) canal.setVibrationPattern(VIBRACION);
        canal.enableVibration(vibra);
        canal.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        avisos(c).createNotificationChannel(canal);
        return id;
    }

    /** El nombre del archivo, no su número: el número puede cambiar en cada versión y el canal lo recuerda. */
    private static String archivo(String sonido) {
        return "raw/alarma_" + switch (sonido) {
            case "Silbato" -> "silbato";
            case "Digital" -> "digital";
            case "Gong" -> "gong";
            case "Suave" -> "suave";
            default -> "campana";
        };
    }

    private static PendingIntent orden(Context c, String accion) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, AlarmaReceptor.class).setAction(accion), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static NotificationManager avisos(Context c) {
        return c.getSystemService(NotificationManager.class);
    }
}
