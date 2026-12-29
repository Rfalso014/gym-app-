package app.migimnasio.movil;

import static org.junit.Assert.*;

import java.io.File;
import java.time.LocalDateTime;
import org.json.JSONObject;
import org.junit.Test;

public class RecordatoriosTest {

    private static final LocalDateTime MARTES_A_LAS_18 = LocalDateTime.of(2026, 12, 29, 18, 0);

    private static JSONObject plan(String dias) throws Exception {
        return new JSONObject("{\"hora\":\"18:00\",\"dias\":" + dias + "}");
    }

    @Test
    public void elProximoAvisoEsElDelSiguienteDiaConRutina() throws Exception {
        JSONObject martesYViernes = plan("[null,{},null,null,{},null,null]");
        assertEquals(MARTES_A_LAS_18, Recordatorios.siguiente(martesYViernes, MARTES_A_LAS_18.minusHours(3)));
        // Justo al sonar, el siguiente es el viernes: el de hoy no se repite
        assertEquals(MARTES_A_LAS_18.plusDays(3), Recordatorios.siguiente(martesYViernes, MARTES_A_LAS_18));
        assertEquals(MARTES_A_LAS_18.plusDays(7), Recordatorios.siguiente(plan("[null,{},null,null,null,null,null]"), MARTES_A_LAS_18.plusMinutes(1)));
    }

    @Test
    public void sinDiasOSinHoraNoHayAviso() throws Exception {
        assertNull(Recordatorios.siguiente(new JSONObject(), MARTES_A_LAS_18));
        assertNull(Recordatorios.siguiente(plan("[null,null,null,null,null,null,null]"), MARTES_A_LAS_18));
        assertNull(Recordatorios.siguiente(new JSONObject("{\"hora\":\"\",\"dias\":[{}]}"), MARTES_A_LAS_18));
    }

    @Test
    public void cadaAnimalTieneTodasSusImagenes() {
        File carpeta = new File("src/main/res/drawable-nodpi");
        String[] musculos = { "Pecho", "Espalda", "Hombros", "Bíceps", "Tríceps", "Antebrazos", "Piernas", "Glúteos", "Pantorrillas", "Abdomen", "Cardio" };
        for (String animal : new String[] { "Lobo", "Oso", "León", "Toro", "Águila", "Gato" }) {
            for (String m : musculos) {
                assertTrue(new File(carpeta, Animales.nombre(Animales.AVISO, animal, m) + ".webp").exists());
                assertTrue(new File(carpeta, Animales.nombre(Animales.WIDGET, animal, m) + ".webp").exists());
            }
            for (String p : new String[] { "Normal", "Descanso" }) assertTrue(new File(carpeta, Animales.nombre(Animales.WIDGET, animal, p) + ".webp").exists());
        }
    }
}
