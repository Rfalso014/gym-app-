package app.migimnasio.movil;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Lee los pasos cada media hora y vuelve a ponerlo todo en marcha al encender el teléfono o actualizar la app. */
public class PasosReceptor extends BroadcastReceiver {

    static final String LEER = "app.migimnasio.movil.LEER_PASOS";

    @Override
    public void onReceive(Context c, Intent i) {
        String accion = i.getAction();
        boolean deNuevo = Intent.ACTION_BOOT_COMPLETED.equals(accion) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(accion);
        if (!deNuevo && !LEER.equals(accion)) return;
        Context app = c.getApplicationContext();
        if (deNuevo) {
            Pasos.programar(app); // Android borra las alarmas al apagarse
            if (Pasos.activo(app)) TelefonoPlugin.suscribir(app);
        }
        PendingResult espera = goAsync(); // la lectura tarda un momento: Android no debe cerrar la app antes
        Pasos.leer(app, () -> {
            Widgets.pintar(app);
            espera.finish();
        });
    }
}
