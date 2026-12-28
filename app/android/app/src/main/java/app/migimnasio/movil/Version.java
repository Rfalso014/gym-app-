package app.migimnasio.movil;

import android.content.Context;
import android.content.pm.PackageManager;
import androidx.core.content.pm.PackageInfoCompat;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * La última versión publicada en GitHub.
 * Solo se descarga un archivo de texto: no se envía ningún dato tuyo.
 */
final class Version {

    // Las direcciones están fijas aquí a propósito: el archivo descargado nunca decide adónde te lleva la app.
    private static final String ARCHIVO = "https://raw.githubusercontent.com/Rfalso014/gym-app-/main/version.json";
    private static final String APK = "https://github.com/Rfalso014/gym-app-/raw/main/MiGimnasio.apk";
    private static final int TAMANO_MAXIMO = 10_000;

    final long codigo;
    final String nombre;
    final String novedades;

    private Version(long codigo, String nombre, String novedades) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.novedades = novedades;
    }

    static Version leer(String json) throws JSONException {
        JSONObject o = new JSONObject(json);
        return new Version(o.getLong("codigo"), o.getString("nombre"), o.optString("novedades"));
    }

    /** El número de la versión que hay ahora en el teléfono. */
    static long instalada(Context c) {
        try {
            return PackageInfoCompat.getLongVersionCode(c.getPackageManager().getPackageInfo(c.getPackageName(), 0));
        } catch (PackageManager.NameNotFoundException e) {
            throw new IllegalStateException(e); // imposible: es esta misma app
        }
    }

    /** La app de prueba tiene otro identificador: ver «applicationIdSuffix» en build.gradle. */
    static boolean esDePrueba(String paquete) {
        return paquete.endsWith(".prueba");
    }

    boolean esMasNuevaQue(long instalada) {
        return codigo > instalada;
    }

    /** El número al final evita que se entregue un APK antiguo que tenía guardado. */
    String enlace() {
        return APK + "?v=" + codigo;
    }

    /** Usa Internet: hay que llamarlo fuera del hilo principal. */
    static Version consultar() throws IOException, JSONException {
        return leer(new String(Red.leer(ARCHIVO, TAMANO_MAXIMO), StandardCharsets.UTF_8));
    }
}
