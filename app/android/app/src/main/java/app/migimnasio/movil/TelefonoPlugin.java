package app.migimnasio.movil;

import android.Manifest;
import android.os.Build;
import android.view.WindowManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.common.ConnectionResult;
import com.google.android.gms.common.GoogleApiAvailability;
import com.google.android.gms.fitness.FitnessLocal;
import com.google.android.gms.fitness.LocalRecordingClient;
import com.google.android.gms.fitness.data.LocalBucket;
import com.google.android.gms.fitness.data.LocalDataPoint;
import com.google.android.gms.fitness.data.LocalDataSet;
import com.google.android.gms.fitness.data.LocalDataType;
import com.google.android.gms.fitness.data.LocalField;
import com.google.android.gms.fitness.request.LocalDataReadRequest;
import com.google.android.gms.fitness.result.LocalDataReadResponse;
import com.google.android.gms.tasks.Task;
import com.google.android.gms.tasks.Tasks;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Puente entre la app (TypeScript) y funciones de Android que Capacitor no trae.
 *
 * Los pasos los cuenta el sensor del teléfono y los guarda Google Play Services DENTRO del teléfono,
 * sin cuenta y sin enviarlos a ningún sitio. Cuenta aunque esta app esté cerrada, desde que lo activas.
 */
@CapacitorPlugin(name = "Telefono", permissions = @Permission(alias = "actividad", strings = { Manifest.permission.ACTIVITY_RECOGNITION }))
public class TelefonoPlugin extends Plugin {

    private LocalRecordingClient cliente() {
        return FitnessLocal.getLocalRecordingClient(getContext());
    }

    /** Antes de Android 10 este permiso se concede solo, al instalar. */
    private boolean permitido() {
        return Build.VERSION.SDK_INT < 29 || getPermissionState("actividad") == PermissionState.GRANTED;
    }

    @PluginMethod
    public void pasosDisponibles(PluginCall call) {
        int estado = GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(getContext(), LocalRecordingClient.LOCAL_RECORDING_CLIENT_MIN_VERSION_CODE);
        call.resolve(new JSObject().put("disponible", estado == ConnectionResult.SUCCESS));
    }

    @PluginMethod
    public void activarPasos(PluginCall call) {
        if (permitido()) suscribir(call);
        else requestPermissionForAlias("actividad", call, "trasPermiso");
    }

    @PermissionCallback
    private void trasPermiso(PluginCall call) {
        if (permitido()) suscribir(call);
        else call.resolve(new JSObject().put("concedido", false));
    }

    private void suscribir(PluginCall call) {
        cliente()
            .subscribe(LocalDataType.TYPE_STEP_COUNT_DELTA)
            .addOnSuccessListener((r) -> call.resolve(new JSObject().put("concedido", true)))
            .addOnFailureListener((e) -> call.reject("No se pudo activar el contador de pasos.", e));
    }

    @PluginMethod
    public void desactivarPasos(PluginCall call) {
        if (!permitido()) {
            call.resolve();
            return;
        }
        cliente()
            .unsubscribe(LocalDataType.TYPE_STEP_COUNT_DELTA)
            .addOnSuccessListener((r) -> call.resolve())
            .addOnFailureListener((e) -> call.reject("No se pudo apagar el contador de pasos.", e));
    }

    /** Suma los pasos de cada tramo. Un tramo sin ninguna medición devuelve null, no 0. */
    @PluginMethod
    public void leerPasos(PluginCall call) {
        if (!permitido()) {
            call.reject("Falta el permiso «Actividad física».");
            return;
        }
        List<Task<LocalDataReadResponse>> lecturas = new ArrayList<>();
        try {
            for (JSONObject t : call.getArray("tramos", new JSArray()).<JSONObject>toList()) {
                lecturas.add(cliente().readData(
                    new LocalDataReadRequest.Builder()
                        .aggregate(LocalDataType.TYPE_STEP_COUNT_DELTA)
                        .bucketByTime(1, TimeUnit.DAYS)
                        .setTimeRange(t.getLong("inicio"), t.getLong("fin"), TimeUnit.MILLISECONDS)
                        .build()
                ));
            }
        } catch (JSONException | IllegalArgumentException | IllegalStateException e) {
            call.reject("Fechas no válidas.", e);
            return;
        }
        Tasks.<LocalDataReadResponse>whenAllSuccess(lecturas)
            .addOnSuccessListener((respuestas) -> {
                JSArray pasos = new JSArray();
                for (LocalDataReadResponse r : respuestas) {
                    Integer total = sumar(r);
                    pasos.put(total == null ? JSONObject.NULL : total);
                }
                call.resolve(new JSObject().put("pasos", pasos));
            })
            .addOnFailureListener((e) -> call.reject("No se pudieron leer los pasos.", e));
    }

    private static Integer sumar(LocalDataReadResponse respuesta) {
        Integer total = null;
        for (LocalBucket b : respuesta.getBuckets()) {
            for (LocalDataSet conjunto : b.getDataSets()) {
                for (LocalDataPoint p : conjunto.getDataPoints()) {
                    total = (total == null ? 0 : total) + p.getValue(LocalField.FIELD_STEPS).asInt();
                }
            }
        }
        return total;
    }

    @PluginMethod
    public void mantenerEncendida(PluginCall call) {
        boolean activa = Boolean.TRUE.equals(call.getBoolean("activa", false));
        // Todo lo que toca la pantalla debe hacerse en el hilo principal de Android
        getActivity().runOnUiThread(() -> {
            if (activa) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }
}
