package app.migimnasio.movil;

import static org.junit.Assert.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import org.json.JSONObject;
import org.junit.Test;

public class PasosYWidgetsTest {

    private static final ZoneId ZONA = ZoneId.of("Europe/Madrid");
    private static final LocalDate JUEVES = LocalDate.of(2026, 12, 24);

    private static long hora(int dia, int h, int min) {
        return LocalDateTime.of(2026, 12, dia, h, min).atZone(ZONA).toInstant().toEpochMilli();
    }

    @Test
    public void sumaLoQueSubioElSensor() {
        assertEquals(250, CuentaPasos.nuevos(1000, hora(24, 9, 0), 1250, hora(24, 18, 0), ZONA));
    }

    @Test
    public void trasReiniciarElTelefonoEmpiezaDeCero() {
        assertEquals(40, CuentaPasos.nuevos(9000, hora(24, 9, 0), 40, hora(24, 10, 0), ZONA));
    }

    @Test
    public void noAtribuyeAHoyLosPasosDeOtroDia() {
        assertEquals(0, CuentaPasos.nuevos(1000, hora(23, 12, 0), 9000, hora(24, 12, 0), ZONA));
        assertEquals(30, CuentaPasos.nuevos(1000, hora(23, 23, 50), 1030, hora(24, 0, 20), ZONA));
    }

    @Test
    public void descartaUnSaltoImposible() {
        assertEquals(0, CuentaPasos.nuevos(0, hora(24, 9, 0), 5_000_000, hora(24, 9, 5), ZONA));
    }

    private static JSONObject resumen(String entrenados) throws Exception {
        return new JSONObject("{\"rutinas\":[{\"nombre\":\"Pecho\",\"detalle\":\"4 ejercicios\"},null,null,{\"nombre\":\"Pierna\",\"musculo\":\"Piernas\",\"detalle\":\"5 ejercicios\"},null,null,null],\"entrenados\":" + entrenados + "}");
    }

    @Test
    public void widgetDeHoy() throws Exception {
        assertEquals("Pierna", ResumenWidgets.hoy(resumen("[]"), JUEVES).titulo());
        var hecho = ResumenWidgets.hoy(resumen("[\"2026-12-24\"]"), JUEVES);
        assertEquals("Entrenamiento hecho", hecho.titulo());
        assertEquals("El lunes: Pecho", hecho.detalle());
        // Al día siguiente cambia solo, sin abrir la app
        assertEquals("Día de descanso", ResumenWidgets.hoy(resumen("[]"), JUEVES.plusDays(1)).titulo());
        assertEquals("Mañana: Pierna", ResumenWidgets.hoy(resumen("[]"), JUEVES.minusDays(1)).detalle());
        assertEquals("/entrenar", ResumenWidgets.hoy(new JSONObject("{\"enCurso\":true}"), JUEVES).ruta());
        assertEquals("Mi gimnasio", ResumenWidgets.hoy(new JSONObject(), JUEVES).titulo());
        // Tu compañero enseña el músculo de hoy, y el botón solo sale si queda algo por hacer
        assertEquals("Piernas", ResumenWidgets.hoy(resumen("[]"), JUEVES).pose());
        assertEquals("Empezar", ResumenWidgets.hoy(resumen("[]"), JUEVES).boton());
        assertEquals("Piernas", hecho.pose());
        assertEquals("", hecho.boton());
        assertEquals("Descanso", ResumenWidgets.hoy(resumen("[]"), JUEVES.plusDays(1)).pose());
        assertEquals("Normal", ResumenWidgets.hoy(new JSONObject(), JUEVES).pose());
    }

    @Test
    public void laSemanaEmpiezaEnLunes() throws Exception {
        assertArrayEquals(new int[] { ResumenWidgets.HECHO, 0, 0, ResumenWidgets.HOY, 0, 0, 0 }, ResumenWidgets.semana(resumen("[\"2026-12-21\"]"), JUEVES));
        assertArrayEquals(new int[] { ResumenWidgets.HOY, 0, 0, 0, 0, 0, 0 }, ResumenWidgets.semana(resumen("[\"2026-12-21\"]"), LocalDate.of(2026, 12, 28)));
    }

    @Test
    public void pasosDelWidget() throws Exception {
        var medidos = new JSONObject("{\"pasos\":{\"dia\":\"2026-12-24\",\"total\":500,\"manual\":false}}");
        var escritos = new JSONObject("{\"pasos\":{\"dia\":\"2026-12-24\",\"total\":500,\"manual\":true}}");
        assertEquals(Integer.valueOf(800), ResumenWidgets.pasos(medidos, JUEVES, 800));
        assertEquals(Integer.valueOf(500), ResumenWidgets.pasos(escritos, JUEVES, 800));
        assertEquals(Integer.valueOf(500), ResumenWidgets.pasos(medidos, JUEVES, null));
        assertNull(ResumenWidgets.pasos(medidos, JUEVES.plusDays(1), null)); // lo de ayer no cuenta
        assertNull(ResumenWidgets.pasos(new JSONObject("{\"pasos\":{\"dia\":\"2026-12-24\",\"total\":null}}"), JUEVES, null));
    }
}
