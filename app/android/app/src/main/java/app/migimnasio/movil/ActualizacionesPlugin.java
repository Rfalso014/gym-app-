package app.migimnasio.movil;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.IOException;
import java.util.concurrent.atomic.AtomicBoolean;

/** Puente entre las pantallas (TypeScript) y el actualizador: Version → Descarga → Instalador. */
@CapacitorPlugin(name = "Actualizaciones")
public class ActualizacionesPlugin extends Plugin {

    private final AtomicBoolean ocupado = new AtomicBoolean();

    @PluginMethod
    public void revisar(PluginCall call) {
        // GitHub publica la app normal: Android no la dejaría instalar encima de la de prueba
        if (Version.esDePrueba(getContext().getPackageName())) {
            call.reject("Esta es la app de prueba. Se actualiza a mano.");
            return;
        }
        // Internet nunca se usa en el hilo principal: congelaría la pantalla
        new Thread(() -> {
            try {
                Version v = Version.consultar();
                call.resolve(new JSObject()
                    .put("hayNueva", v.esMasNuevaQue(Version.instalada(getContext())))
                    .put("nombre", v.nombre)
                    .put("novedades", v.novedades));
            } catch (Exception e) {
                call.reject("No se pudo comprobar. Revisa tu conexión.", e);
            }
        }).start();
    }

    /** Descarga la versión nueva y la instala. La primera vez, Android pide permitirlo en sus ajustes. */
    @PluginMethod
    public void actualizar(PluginCall call) {
        if (getContext().getPackageManager().canRequestPackageInstalls()) {
            descargarEInstalar(call);
            return;
        }
        Intent ajustes = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
        try {
            startActivityForResult(call, ajustes, "trasElPermiso");
        } catch (ActivityNotFoundException e) {
            call.reject("Este teléfono no permite instalar desde la app.");
        }
    }

    @ActivityCallback
    private void trasElPermiso(PluginCall call, ActivityResult r) {
        if (call == null) return;
        if (getContext().getPackageManager().canRequestPackageInstalls()) descargarEInstalar(call);
        else call.reject("Falta el permiso para instalar.");
    }

    private void descargarEInstalar(PluginCall call) {
        if (!ocupado.compareAndSet(false, true)) {
            call.reject("Ya se está descargando.");
            return;
        }
        File apk = new File(getContext().getCacheDir(), "actualizacion.apk");
        new Thread(() -> {
            try {
                Descarga.guardar(Version.consultar().enlace(), apk, (p) -> notifyListeners("progreso", new JSObject().put("porciento", p)));
            } catch (Exception e) {
                terminar(apk);
                call.reject("No se pudo descargar. Revisa tu conexión.", e);
                return;
            }
            try {
                Instalador.comprobar(getContext(), apk);
                notifyListeners("instalando", new JSObject());
                Instalador.instalar(getContext().getApplicationContext(), apk, new Instalador.Respuesta() {
                    @Override
                    public void preguntar(Intent ventana) {
                        getActivity().startActivity(ventana);
                    }

                    @Override
                    public void fin(int estado, String detalle) {
                        // Si todo va bien, Android cierra la app y casi nunca se llega aquí.
                        terminar(apk);
                        if (estado == PackageInstaller.STATUS_SUCCESS) call.resolve();
                        else if (estado == PackageInstaller.STATUS_FAILURE_ABORTED) call.reject("Cancelaste la instalación.");
                        else if (estado == PackageInstaller.STATUS_FAILURE_STORAGE) call.reject("No hay espacio en el teléfono.");
                        else call.reject("Android no pudo instalarla.", new IOException(detalle));
                    }
                });
            } catch (Exception e) {
                terminar(apk);
                call.reject("La versión nueva aún no está lista. Prueba en unos minutos.", e);
            }
        }).start();
    }

    private void terminar(File apk) {
        apk.delete();
        ocupado.set(false);
    }
}
