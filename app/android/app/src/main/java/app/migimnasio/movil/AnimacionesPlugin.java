package app.migimnasio.movil;

import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileNotFoundException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Puente entre las pantallas (TypeScript) y ExerciseDb.java. */
@CapacitorPlugin(name = "Animaciones")
public class AnimacionesPlugin extends Plugin {

    // Tres a la vez como mucho: al deslizar una lista larga no se satura ni el teléfono ni el servicio
    private final ExecutorService trabajadores = Executors.newFixedThreadPool(3);
    private ExerciseDb exerciseDb;

    @Override
    public void load() {
        exerciseDb = new ExerciseDb(new File(getContext().getFilesDir(), "exercisedb"));
    }

    @PluginMethod
    public void animacion(PluginCall call) {
        hacer(call, () -> new JSObject().put("archivo", Uri.fromFile(exerciseDb.animacion(call.getString("codigo"))).toString()));
    }

    @PluginMethod
    public void pasos(PluginCall call) {
        hacer(call, () -> {
            JSObject respuesta = new JSObject();
            respuesta.put("pasos", exerciseDb.pasos(call.getString("codigo")));
            return respuesta;
        });
    }

    private interface Tarea { JSObject hacer() throws Exception; }

    private void hacer(PluginCall call, Tarea tarea) {
        trabajadores.execute(() -> {
            try {
                call.resolve(tarea.hacer());
            } catch (FileNotFoundException e) {
                call.reject("No disponible.", "NO_EXISTE", e);
            } catch (Exception e) {
                call.reject("No se pudo descargar. Revisa tu conexión.", "SIN_CONEXION", e);
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        trabajadores.shutdown();
    }
}
