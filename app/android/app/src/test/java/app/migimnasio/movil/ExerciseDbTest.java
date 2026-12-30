package app.migimnasio.movil;

import static org.junit.Assert.*;

import java.nio.charset.StandardCharsets;
import org.junit.Test;

public class ExerciseDbTest {

    @Test
    public void rechazaCodigosQueSaldrianDeLaCarpeta() {
        assertEquals("EIeI8Vf", ExerciseDb.comprobar("EIeI8Vf"));
        for (String malo : new String[] {null, "", "../../a", "abc/def", "EIeI8Vf1"}) {
            assertThrows(IllegalArgumentException.class, () -> ExerciseDb.comprobar(malo));
        }
    }

    @Test
    public void soloAceptaAnimaciones() {
        assertTrue(ExerciseDb.esGif("GIF89a...".getBytes(StandardCharsets.US_ASCII)));
        assertFalse(ExerciseDb.esGif("<html>...".getBytes(StandardCharsets.US_ASCII)));
    }
}
