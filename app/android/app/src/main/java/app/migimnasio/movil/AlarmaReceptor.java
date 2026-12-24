package app.migimnasio.movil;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Recibe la hora del fin del descanso y los botones de su aviso, aunque la app esté cerrada. */
public class AlarmaReceptor extends BroadcastReceiver {

    @Override
    public void onReceive(Context c, Intent i) {
        String accion = i.getAction() == null ? "" : i.getAction();
        switch (accion) {
            case AlarmaDescanso.FIN -> AlarmaDescanso.sonar(c);
            case AlarmaDescanso.MAS -> AlarmaDescanso.sumar(c);
            case AlarmaDescanso.SALTAR -> AlarmaDescanso.saltar(c);
            default -> { }
        }
    }
}
