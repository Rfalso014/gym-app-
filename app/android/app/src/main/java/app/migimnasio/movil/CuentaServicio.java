package app.migimnasio.movil;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.util.Log;
import androidx.core.app.ServiceCompat;

/**
 * Baja la barra del descanso cada segundo, también con el teléfono bloqueado.
 * Hace falta un «servicio en primer plano»: sin él, Android congela la app al salir y la barra se quedaría quieta.
 * Solo vive mientras descansas. La alarma no depende de él: la lleva AlarmManager (ver AlarmaDescanso).
 */
public class CuentaServicio extends Service {

    private final Handler hilo = new Handler(Looper.getMainLooper());
    private final Runnable tic = this::tic;
    private final BroadcastReceiver alEncender = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            tic(); // con la pantalla apagada el teléfono duerme: al encenderla, la barra se pone al día al momento
        }
    };

    static void empezar(Context c) {
        AlarmaDescanso.crearCanalCuenta(c);
        try {
            c.startService(new Intent(c, CuentaServicio.class));
        } catch (IllegalStateException e) {
            // Android no deja arrancarlo ahora: queda el aviso con la cuenta atrás, sin barra que baje
            avisos(c).notify(AlarmaDescanso.ID_CUENTA, AlarmaDescanso.cuenta(c, false));
        }
    }

    static void parar(Context c) {
        c.stopService(new Intent(c, CuentaServicio.class));
        avisos(c).cancel(AlarmaDescanso.ID_CUENTA);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        registerReceiver(alEncender, new IntentFilter(Intent.ACTION_SCREEN_ON));
    }

    @Override
    public int onStartCommand(Intent i, int opciones, int id) {
        if (AlarmaDescanso.quedan(this) <= 0) {
            stopSelf();
            return START_NOT_STICKY;
        }
        Notification aviso = AlarmaDescanso.cuenta(this, true);
        try {
            ServiceCompat.startForeground(this, AlarmaDescanso.ID_CUENTA, aviso, Build.VERSION.SDK_INT >= 34 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE : 0);
        } catch (IllegalStateException | SecurityException e) {
            Log.w("CuentaServicio", e);
            avisos(this).notify(AlarmaDescanso.ID_CUENTA, AlarmaDescanso.cuenta(this, false));
            stopSelf();
            return START_NOT_STICKY;
        }
        tic();
        return START_NOT_STICKY;
    }

    private void tic() {
        hilo.removeCallbacks(tic);
        long quedan = AlarmaDescanso.quedan(this);
        if (quedan <= 0) {
            stopSelf(); // al terminar, el aviso que suena es otro
            return;
        }
        boolean encendida = getSystemService(PowerManager.class).isInteractive();
        avisos(this).notify(AlarmaDescanso.ID_CUENTA, AlarmaDescanso.cuenta(this, encendida));
        // Justo en el cambio de segundo. Con la pantalla apagada basta con mucho menos.
        hilo.postDelayed(tic, encendida ? quedan % 1000 + 20 : Math.min(5000, quedan + 20));
    }

    @Override
    public void onDestroy() {
        hilo.removeCallbacks(tic);
        unregisterReceiver(alEncender);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    private static NotificationManager avisos(Context c) {
        return c.getSystemService(NotificationManager.class);
    }
}
