package app.migimnasio.movil;

import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.util.Arrays;

/** Puente entre nativo/retratos.ts, que dibuja a tu compañero, y Retratos.java, que lo guarda. */
@CapacitorPlugin(name = "Retratos")
public class RetratosPlugin extends Plugin {

    /** Las que ya están hechas. */
    @PluginMethod
    public void lista(PluginCall call) {
        call.resolve(new JSObject().put("nombres", new JSArray(Arrays.asList(Retratos.nombres(getContext())))));
    }

    @PluginMethod
    public void guardar(PluginCall call) {
        try {
            Retratos.guardar(getContext(), call.getString("nombre"), Base64.decode(call.getString("datos", ""), Base64.DEFAULT));
            call.resolve();
        } catch (IOException | IllegalArgumentException e) {
            call.reject("No se pudo guardar la imagen.", e);
        }
    }

    /** Las de los widgets ya están: que las enseñen. */
    @PluginMethod
    public void pintar(PluginCall call) {
        Widgets.pintar(getContext());
        call.resolve();
    }

    /** Ya están todas: las de aspectos anteriores sobran. */
    @PluginMethod
    public void terminar(PluginCall call) {
        String clave = call.getString("clave", "");
        if (clave.matches("[0-9a-f]{8}")) Retratos.conservar(getContext(), clave);
        call.resolve();
    }
}
