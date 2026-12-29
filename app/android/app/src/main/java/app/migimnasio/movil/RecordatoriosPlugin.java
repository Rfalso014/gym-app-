package app.migimnasio.movil;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;
import org.json.JSONObject;

/** Puente entre nativo/avisos.ts y los recordatorios de Android. */
@CapacitorPlugin(name = "Recordatorios")
public class RecordatoriosPlugin extends Plugin {

    @PluginMethod
    public void guardar(PluginCall call) {
        try {
            Recordatorios.guardar(getContext(), call.getString("plan", "{}"));
            call.resolve();
        } catch (JSONException e) {
            call.reject("Recordatorios no válidos.", e);
        }
    }

    /** Enseña uno ahora mismo. */
    @PluginMethod
    public void probar(PluginCall call) {
        JSONObject aviso = call.getObject("aviso");
        if (aviso == null) {
            call.reject("Falta el aviso.");
            return;
        }
        Recordatorios.mostrar(getContext(), Recordatorios.ID_PRUEBA, call.getData(), aviso, -1);
        call.resolve();
    }
}
