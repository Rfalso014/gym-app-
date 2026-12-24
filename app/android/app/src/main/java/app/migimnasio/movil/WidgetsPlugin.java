package app.migimnasio.movil;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;

/** Puente entre la app y los widgets. */
@CapacitorPlugin(name = "Widgets")
public class WidgetsPlugin extends Plugin {

    @PluginMethod
    public void guardar(PluginCall call) {
        try {
            Widgets.guardar(getContext(), call.getString("resumen", "{}"));
            call.resolve();
        } catch (JSONException e) {
            call.reject("Resumen no válido.", e);
        }
    }

    /** Android pregunta dónde ponerlo. No todas las pantallas de inicio lo permiten. */
    @PluginMethod
    public void poner(PluginCall call) {
        AppWidgetManager gestor = AppWidgetManager.getInstance(getContext());
        boolean puede = gestor != null && gestor.isRequestPinAppWidgetSupported();
        call.resolve(new JSObject().put("pedido", puede && gestor.requestPinAppWidget(new ComponentName(getContext(), Widgets.clase(call.getString("tipo", "hoy"))), null, null)));
    }

    /** Pantalla que pidió el widget o el aviso que se tocó. */
    @PluginMethod
    public void tomarRuta(PluginCall call) {
        call.resolve(new JSObject().put("ruta", MainActivity.tomarRuta()));
    }
}
