package app.migimnasio.movil;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Animaciones e instrucciones de ExerciseDB (ascendapi.com), gratis para uso personal.
 * Cada una se descarga la primera vez que la ves y queda guardada en el teléfono.
 * Solo se envía el código del ejercicio: ningún dato tuyo.
 */
final class ExerciseDb {

    private static final String ANIMACION = "https://static.exercisedb.dev/media/";
    private static final String FICHA = "https://oss.exercisedb.dev/api/v1/exercises/";
    private static final Pattern CODIGO = Pattern.compile("[A-Za-z0-9]{7}");

    private final File carpeta;

    ExerciseDb(File carpeta) {
        this.carpeta = carpeta;
    }

    File animacion(String codigo) throws IOException {
        File destino = new File(carpeta, comprobar(codigo) + ".gif");
        if (!destino.exists()) {
            byte[] gif = Red.leer(ANIMACION + codigo + ".gif", 3_000_000);
            if (!esGif(gif)) throw new IOException("No es una animación");
            guardar(gif, destino);
        }
        return destino;
    }

    JSONArray pasos(String codigo) throws IOException, JSONException {
        File destino = new File(carpeta, comprobar(codigo) + ".json");
        if (!destino.exists()) {
            JSONArray pasos = leerPasos(new String(Red.leer(FICHA + codigo, 50_000), StandardCharsets.UTF_8));
            guardar(pasos.toString().getBytes(StandardCharsets.UTF_8), destino);
            return pasos;
        }
        return new JSONArray(new String(Files.readAllBytes(destino.toPath()), StandardCharsets.UTF_8));
    }

    /** El código forma parte del nombre del archivo: con letras y números nada más, no puede salirse de la carpeta. */
    static String comprobar(String codigo) {
        if (codigo == null || !CODIGO.matcher(codigo).matches()) throw new IllegalArgumentException("Código no válido");
        return codigo;
    }

    static boolean esGif(byte[] b) {
        return b.length > 6 && b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8';
    }

    /** «Step:1 Lie down.» → «Lie down.» */
    static JSONArray leerPasos(String json) throws JSONException {
        JSONArray originales = new JSONObject(json).getJSONObject("data").getJSONArray("instructions");
        JSONArray limpios = new JSONArray();
        for (int i = 0; i < originales.length(); i++) limpios.put(originales.getString(i).replaceFirst("^Step:\\d+\\s*", ""));
        return limpios;
    }

    /** Escribe con otro nombre y lo cambia al final: si la app se cierra a mitad, no queda un archivo roto. */
    private void guardar(byte[] datos, File destino) throws IOException {
        carpeta.mkdirs();
        File parcial = File.createTempFile("parcial", null, carpeta);
        try (FileOutputStream salida = new FileOutputStream(parcial)) {
            salida.write(datos);
        }
        if (!parcial.renameTo(destino)) {
            parcial.delete();
            throw new IOException("No se pudo guardar");
        }
    }
}
