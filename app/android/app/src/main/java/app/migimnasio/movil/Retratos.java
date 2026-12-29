package app.migimnasio.movil;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Rect;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.text.Normalizer;
import java.util.Locale;

/**
 * Las imágenes de tu compañero para los avisos y los widgets.
 * Las tuyas las crea la app (nativo/retratos.ts) y se guardan como «clave_tipo_pose.webp»: la clave cambia con el aspecto.
 * Mientras no estén, salen las de fábrica, que crea scripts/figura.mjs.
 */
final class Retratos {

    static final String AVISO = "aviso", QUIETO = "figura", CARA = "cara";
    static final String NORMAL = "Normal", DESCANSO = "Descanso";
    private static final int MENTA = 0xFFBFE3CD;
    private static final String SISTEMA = "com.android.systemui"; // la app de Android que dibuja los avisos

    private Retratos() {}

    /** Tu compañero quieto y sin fondo, para los widgets. */
    static Bitmap quieto(Context c, String clave, String pose) {
        Bitmap mia = leer(archivo(c, nombre(clave, QUIETO, pose)));
        return mia != null ? mia : deFabrica(c, pose);
    }

    static Bitmap cara(Context c, String clave) {
        Bitmap mia = leer(archivo(c, nombre(clave, CARA, NORMAL)));
        return mia != null ? mia : BitmapFactory.decodeResource(c.getResources(), R.drawable.cara);
    }

    /** La imagen grande del recordatorio. Se mueve desde Android 12; antes se ve quieta la primera, que ya enseña el músculo. */
    static void ponerEscena(Context c, NotificationCompat.BigPictureStyle foto, String clave, String pose) {
        File mia = archivo(c, nombre(clave, AVISO, pose));
        if (Build.VERSION.SDK_INT >= 31 && mia.exists()) {
            Uri direccion = FileProvider.getUriForFile(c, c.getPackageName() + ".fileprovider", mia);
            // La carpeta de la app es privada: se deja leer solo esta imagen, y solo a quien dibuja los avisos
            c.grantUriPermission(SISTEMA, direccion, android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
            foto.bigPicture(Icon.createWithContentUri(direccion)).setContentDescription("Tu compañero: " + pose);
            return;
        }
        Bitmap quieta = leer(mia);
        foto.bigPicture(quieta != null ? quieta : sobreMenta(quieto(c, clave, pose)));
    }

    /** Guarda una imagen creada por la app. Se escribe aparte y luego se cambia el nombre: nunca queda una a medias. */
    static void guardar(Context c, String nombre, byte[] datos) throws IOException {
        if (!valido(nombre)) throw new IOException("Nombre no válido.");
        File destino = archivo(c, nombre), aparte = new File(carpeta(c), "nueva.tmp");
        try (FileOutputStream f = new FileOutputStream(aparte)) {
            f.write(datos);
        }
        if (!aparte.renameTo(destino)) throw new IOException("No se pudo guardar la imagen.");
    }

    static String[] nombres(Context c) {
        String[] archivos = carpeta(c).list((d, n) -> n.endsWith(".webp"));
        if (archivos == null) return new String[0];
        for (int i = 0; i < archivos.length; i++) archivos[i] = archivos[i].substring(0, archivos[i].length() - 5);
        return archivos;
    }

    /** Borra las de otros aspectos. */
    static void conservar(Context c, String clave) {
        for (String n : nombres(c)) if (!n.startsWith(clave + "_")) archivo(c, n).delete();
    }

    static String nombre(String clave, String tipo, String pose) {
        return clave + "_" + tipo + "_" + limpio(pose);
    }

    /** Solo letras, números y guiones bajos: así un nombre no puede señalar a otra carpeta. */
    static boolean valido(String nombre) {
        return nombre != null && nombre.matches("[0-9a-f]{8}_(aviso|figura|cara)_[a-z]{1,20}");
    }

    /** «Águila» → «aguila»: los nombres de archivo de Android no admiten tildes ni mayúsculas. */
    static String limpio(String s) {
        return Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT);
    }

    private static Bitmap deFabrica(Context c, String pose) {
        int id = buscar(c, "figura_" + limpio(pose));
        return BitmapFactory.decodeResource(c.getResources(), id != 0 ? id : R.drawable.figura_normal);
    }

    private static Bitmap sobreMenta(Bitmap figura) {
        Bitmap hoja = Bitmap.createBitmap(800, 400, Bitmap.Config.ARGB_8888);
        Canvas lienzo = new Canvas(hoja);
        lienzo.drawColor(MENTA);
        float talla = Math.min(760f / figura.getWidth(), 380f / figura.getHeight());
        int ancho = Math.round(figura.getWidth() * talla), alto = Math.round(figura.getHeight() * talla), x = (800 - ancho) / 2;
        lienzo.drawBitmap(figura, null, new Rect(x, 395 - alto, x + ancho, 395), new android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG));
        return hoja;
    }

    /** null si no existe o está dañada. */
    private static Bitmap leer(File f) {
        return f.exists() ? BitmapFactory.decodeFile(f.getPath()) : null;
    }

    private static File archivo(Context c, String nombre) {
        return new File(carpeta(c), nombre + ".webp");
    }

    private static File carpeta(Context c) {
        File d = new File(c.getFilesDir(), "retratos");
        d.mkdirs();
        return d;
    }

    @SuppressWarnings("DiscouragedApi") // son 13 imágenes: buscarlas por su nombre es más claro que una lista a mano
    private static int buscar(Context c, String nombre) {
        return c.getResources().getIdentifier(nombre, "drawable", c.getPackageName());
    }
}
