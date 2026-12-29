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
    public void estanLasImagenesDeFabrica() {
        File carpeta = new File("src/main/res/drawable-nodpi");
        String[] poses = { "Pecho", "Espalda", "Hombros", "Bíceps", "Tríceps", "Antebrazos", "Piernas", "Glúteos", "Pantorrillas", "Abdomen", "Cardio", "Normal", "Descanso" };
        assertTrue(new File(carpeta, "cara.webp").exists());
        for (String p : poses) assertTrue(new File(carpeta, "figura_" + Retratos.limpio(p) + ".webp").exists());
    }

    @Test
    public void soloSeGuardanImagenesConUnNombreCorrecto() {
        assertTrue(Retratos.valido(Retratos.nombre("0a1b2c3d", Retratos.AVISO, "Bíceps")));
        assertFalse(Retratos.valido("0a1b2c3d_aviso_../../otra"));
        assertFalse(Retratos.valido("_aviso_biceps"));
        assertFalse(Retratos.valido(null));
    }
}
