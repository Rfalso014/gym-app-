package app.migimnasio.movil;

import android.Manifest;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import java.time.LocalDate;
import java.time.ZoneId;

/**
 * Segundo contador de pasos, directo del sensor del teléfono. El primero es Google Play Services (TelefonoPlugin).
 * Si uno falla o se retrasa, queda el otro. El sensor da el total desde que se encendió el teléfono:
 * aquí se apunta cuánto subió desde la última lectura.
 */
final class Pasos {

    private static final int DIAS_GUARDADOS = 15;

    private Pasos() {}

    static SharedPreferences datos(Context c) {
        return c.getSharedPreferences("pasos", Context.MODE_PRIVATE);
    }

    static boolean permitido(Context c) {
        // Antes de Android 10 este permiso se concede solo, al instalar
        return Build.VERSION.SDK_INT < 29 || c.checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED;
    }

    static Sensor sensor(Context c) {
        return c.getSystemService(SensorManager.class).getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
    }

    static boolean activo(Context c) {
        return datos(c).getBoolean("activo", false) && permitido(c) && sensor(c) != null;
    }

    static void activar(Context c, boolean si) {
        if (si) datos(c).edit().putBoolean("activo", true).apply();
        else datos(c).edit().remove("activo").remove("total").remove("cuando").apply(); // los días ya contados se quedan
        programar(c);
    }

    /** Pasos de un día («2026-12-24»). null = ese día no hubo ninguna lectura. */
    static Integer deDia(Context c, String dia) {
        SharedPreferences d = datos(c);
        return d.contains("dia:" + dia) ? Integer.valueOf(d.getInt("dia:" + dia, 0)) : null;
    }

    static synchronized void anotar(Context c, long total) {
        SharedPreferences d = datos(c);
        long ahora = System.currentTimeMillis();
        ZoneId zona = ZoneId.systemDefault();
        LocalDate hoy = LocalDate.now(zona);
        int nuevos = d.contains("total") ? CuentaPasos.nuevos(d.getLong("total", 0), d.getLong("cuando", 0), total, ahora, zona) : 0;
        String clave = "dia:" + hoy, limite = "dia:" + hoy.minusDays(DIAS_GUARDADOS);
        SharedPreferences.Editor e = d.edit().putLong("total", total).putLong("cuando", ahora).putInt(clave, d.getInt(clave, 0) + nuevos);
        for (String k : d.getAll().keySet()) if (k.startsWith("dia:") && k.compareTo(limite) < 0) e.remove(k);
        e.apply();
    }

    /** Lee el sensor una vez y avisa al terminar. Si no contesta en 3 segundos, sigue sin él. */
    static void leer(Context c, Runnable alTerminar) {
        if (!activo(c)) {
            alTerminar.run();
            return;
        }
        SensorManager gestor = c.getSystemService(SensorManager.class);
        Handler hilo = new Handler(Looper.getMainLooper());
        class Lectura implements SensorEventListener, Runnable {

            private boolean hecha;

            @Override
            public void onSensorChanged(SensorEvent e) {
                if (hecha) return;
                anotar(c, (long) e.values[0]);
                run();
            }

            @Override
            public void onAccuracyChanged(Sensor s, int a) {}

            @Override
            public void run() {
                if (hecha) return;
                hecha = true;
                gestor.unregisterListener(this);
                hilo.removeCallbacks(this);
                alTerminar.run();
            }
        }
        Lectura lectura = new Lectura();
        hilo.postDelayed(lectura, 3000);
        gestor.registerListener(lectura, sensor(c), SensorManager.SENSOR_DELAY_NORMAL, hilo);
    }

    /** Una lectura cada media hora. No despierta al teléfono: si está dormido, espera a que se encienda. */
    static void programar(Context c) {
        AlarmManager reloj = c.getSystemService(AlarmManager.class);
        PendingIntent orden = PendingIntent.getBroadcast(c, 0, new Intent(c, PasosReceptor.class).setAction(PasosReceptor.LEER), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (activo(c)) reloj.setInexactRepeating(AlarmManager.ELAPSED_REALTIME, SystemClock.elapsedRealtime() + AlarmManager.INTERVAL_HALF_HOUR, AlarmManager.INTERVAL_HALF_HOUR, orden);
        else reloj.cancel(orden);
    }
}
