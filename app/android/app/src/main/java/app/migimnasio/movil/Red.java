package app.migimnasio.movil;

import java.io.ByteArrayOutputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Descarga archivos pequeños a la memoria. Para el APK, que es grande, está Descarga.java. */
final class Red {

    /** Usa Internet: hay que llamarlo fuera del hilo principal. Si el archivo no existe, lanza FileNotFoundException. */
    static byte[] leer(String enlace, int tamanoMaximo) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(enlace).openConnection();
        c.setConnectTimeout(10_000);
        c.setReadTimeout(15_000);
        c.setUseCaches(false);
        try {
            int respuesta = c.getResponseCode();
            if (respuesta == 404) throw new FileNotFoundException(enlace);
            if (respuesta != 200) throw new IOException("El servidor respondió " + respuesta);
            try (InputStream entrada = c.getInputStream(); ByteArrayOutputStream salida = new ByteArrayOutputStream()) {
                byte[] trozo = new byte[16 * 1024];
                for (int n; (n = entrada.read(trozo)) != -1; ) {
                    salida.write(trozo, 0, n);
                    if (salida.size() > tamanoMaximo) throw new IOException("Respuesta demasiado grande");
                }
                return salida.toByteArray();
            }
        } finally {
            c.disconnect();
        }
    }

    private Red() {}
}
