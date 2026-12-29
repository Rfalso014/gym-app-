package app.migimnasio.movil;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Recibe la hora de los recordatorios y su botón «En 1 hora», aunque la app esté cerrada. */
public class RecordatorioReceptor extends BroadcastReceiver {

    static final String POSPONER = "app.migimnasio.movil.POSPONER";

    @Override
    public void onReceive(Context c, Intent i) {
        String accion = i.getAction() == null ? "" : i.getAction();
        int dia = Recordatorios.diaDe(i);
        switch (accion) {
            case Recordatorios.AVISAR -> Recordatorios.avisar(c, dia);
            case Recordatorios.LUEGO -> Recordatorios.avisarLuego(c, dia);
            case POSPONER -> Recordatorios.posponer(c, dia);
            // Android borra las alarmas al apagarse, y al cambiar la hora quedan mal puestas
            case Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED, Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED -> Recordatorios.programar(c);
            default -> { }
        }
    }
}
