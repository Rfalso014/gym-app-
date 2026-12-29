package app.migimnasio.movil;

import android.content.Context;
import java.text.Normalizer;
import java.util.Locale;

/** Encuentra la imagen de un animal. Las crea scripts/animales.mjs, con nombres como «aviso_leon_biceps». */
final class Animales {

    static final String AVISO = "aviso", WIDGET = "animal";
    static final String NORMAL = "Normal", DESCANSO = "Descanso";

    private Animales() {}

    /** Si algo no existe, sale el lobo posando: un widget nunca se queda vacío. */
    static int imagen(Context c, String tipo, String animal, String pose) {
        int id = buscar(c, nombre(tipo, animal, pose));
        return id != 0 ? id : tipo.equals(AVISO) ? R.drawable.aviso_lobo_pecho : R.drawable.animal_lobo_normal;
    }

    static int cara(Context c, String animal) {
        int id = buscar(c, "cara_" + limpio(animal));
        return id != 0 ? id : R.drawable.cara_lobo;
    }

    static String nombre(String tipo, String animal, String pose) {
        return tipo + "_" + limpio(animal) + "_" + limpio(pose);
    }

    /** «Águila» → «aguila»: los nombres de archivo de Android no admiten tildes ni mayúsculas. */
    private static String limpio(String s) {
        return Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT);
    }

    @SuppressWarnings("DiscouragedApi") // son 150 imágenes: buscarlas por su nombre es más claro que una lista a mano
    private static int buscar(Context c, String nombre) {
        return c.getResources().getIdentifier(nombre, "drawable", c.getPackageName());
    }
}
