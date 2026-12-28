package app.migimnasio.movil;

import static org.junit.Assert.*;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import org.junit.Test;

public class ActualizadorTest {

    @Test
    public void soloEsNuevaSiElNumeroEsMayor() throws Exception {
        Version v = Version.leer("{\"codigo\":10100,\"nombre\":\"1.1.0\",\"novedades\":\"Algo\"}");
        assertTrue(v.esMasNuevaQue(10000));
        assertFalse(v.esMasNuevaQue(10100));
        assertFalse(v.esMasNuevaQue(10200));
        assertEquals("https://github.com/Rfalso014/gym-app-/raw/main/MiGimnasio.apk?v=10100", v.enlace());
    }

    @Test
    public void laAppDePruebaNoBuscaVersiones() {
        assertTrue(Version.esDePrueba("app.migimnasio.movil.prueba"));
        assertFalse(Version.esDePrueba("app.migimnasio.movil"));
    }

    @Test
    public void laDescargaAvisaDelAvanceYNotaSiSeCorta() throws Exception {
        byte[] datos = new byte[200_000];
        List<Integer> avance = new ArrayList<>();
        ByteArrayOutputStream salida = new ByteArrayOutputStream();
        Descarga.copiar(new ByteArrayInputStream(datos), salida, datos.length, avance::add);
        assertArrayEquals(datos, salida.toByteArray());
        assertEquals(100, (int) avance.get(avance.size() - 1));
        assertThrows(IOException.class, () -> Descarga.copiar(new ByteArrayInputStream(datos), new ByteArrayOutputStream(), datos.length + 1, (p) -> {}));
    }
}
