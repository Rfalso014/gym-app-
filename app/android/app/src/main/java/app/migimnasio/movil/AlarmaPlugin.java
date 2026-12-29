package app.migimnasio.movil;

import android.app.NotificationManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.lang.ref.WeakReference;

/** Puente entre estado/descanso.ts y la alarma de Android. */
@CapacitorPlugin(name = "Alarma")
public class AlarmaPlugin extends Plugin {

    private static WeakReference<AlarmaPlugin> abierto = new WeakReference<>(null);

    @Override
    public void load() {
        abierto = new WeakReference<>(this);
    }

    /** Se pulsó un botón del aviso. Si la app está abierta, se entera al momento. */
    static void avisarCambio() {
        AlarmaPlugin p = abierto.get();
        if (p != null) p.notifyListeners("cambio", new JSObject());
    }

    @PluginMethod
    public void programar(PluginCall call) {
        long fin = call.getData().optLong("fin", 0);
        if (fin <= 0) {
            call.reject("Falta la hora de fin.");
            return;
        }
        AlarmaDescanso.programar(getContext(), fin, call.getInt("total", 0), call.getString("despues", ""), call.getString("sonido", "Campana"), call.getString("tono", ""),
            Boolean.TRUE.equals(call.getBoolean("suena", true)), Boolean.TRUE.equals(call.getBoolean("vibra", true)));
        call.resolve();
    }

    @PluginMethod
    public void cancelar(PluginCall call) {
        AlarmaDescanso.cancelar(getContext());
        call.resolve();
    }

    /** Lo que pasó con los botones del aviso mientras la app no se veía. `fin` 0 = no hay descanso en marcha. */
    @PluginMethod
    public void estado(PluginCall call) {
        var d = AlarmaDescanso.datos(getContext());
        JSObject r = new JSObject().put("fin", d.getLong("fin", 0)).put("saltado", d.getBoolean("saltado", false));
        d.edit().putBoolean("saltado", false).apply();
        call.resolve(r);
    }

    /** Desde Android 14, el usuario puede prohibir que una app se muestre sobre la pantalla bloqueada. */
    @PluginMethod
    public void pantallaBloqueada(PluginCall call) {
        boolean si = Build.VERSION.SDK_INT < 34 || getContext().getSystemService(NotificationManager.class).canUseFullScreenIntent();
        call.resolve(new JSObject().put("permitida", si));
    }

    @PluginMethod
    public void permitirPantallaBloqueada(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 34) getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:" + getContext().getPackageName())));
        call.resolve();
    }
}
