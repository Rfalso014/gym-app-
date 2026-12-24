package app.migimnasio.movil;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import androidx.core.app.NotificationCompat;

/** Android cierra la app al actualizarla y no le deja abrirse sola. Este aviso permite volver con un toque. */
public class AppActualizada extends BroadcastReceiver {

    private static final String CANAL = "actualizaciones";
    private static final int ID = 100; // del 1 al 16 los usa avisos.ts

    @Override
    public void onReceive(Context c, Intent i) {
        if (!Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) return;
        NotificationManager gestor = c.getSystemService(NotificationManager.class);
        gestor.createNotificationChannel(new NotificationChannel(CANAL, "Actualizaciones", NotificationManager.IMPORTANCE_DEFAULT));
        Intent abrir = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        // Si no diste permiso para los avisos, Android ignora esta orden sin dar error.
        gestor.notify(ID, new NotificationCompat.Builder(c, CANAL)
            .setSmallIcon(R.drawable.ic_aviso)
            .setColor(0xFF23553F)
            .setContentTitle("Mi gimnasio se actualizó")
            .setContentText("Tus datos siguen ahí. Toca para abrirla.")
            .setContentIntent(PendingIntent.getActivity(c, 0, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
            .setAutoCancel(true)
            .build());
    }
}
