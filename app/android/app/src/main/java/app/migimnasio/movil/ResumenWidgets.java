package app.migimnasio.movil;

import java.time.LocalDate;
import org.json.JSONArray;
import org.json.JSONObject;

/** Decide qué escriben los widgets hoy. Sin nada de Android: así se puede probar solo. Los datos los prepara dominio/widgets.ts. */
final class ResumenWidgets {

    static final int NORMAL = 0, HOY = 1, HECHO = 2;
    private static final String[] DIAS = { "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo" };

    /** `pose`: qué enseña tu compañero. `boton` vacío = no hay nada que empezar. */
    record Hoy(String etiqueta, String titulo, String detalle, String ruta, String pose, String boton) {}

    private ResumenWidgets() {}

    static Hoy hoy(JSONObject d, LocalDate hoy) {
        JSONArray semana = d.optJSONArray("rutinas");
        int dia = hoy.getDayOfWeek().getValue() - 1; // lunes = 0, como en la app
        boolean hecho = entrenado(d, hoy);
        JSONObject deHoy = rutina(semana, dia);
        String pose = deHoy == null ? "Normal" : deHoy.optString("musculo", "Normal");
        if (d.optBoolean("enCurso")) return new Hoy("En curso", "Sigue entrenando", "Toca para volver", "/entrenar", pose, "Seguir");
        if (deHoy != null && !hecho) return new Hoy("Hoy te toca", deHoy.optString("nombre"), deHoy.optString("detalle"), "/", pose, "Empezar");
        String luego = "Abre la app para elegir";
        for (int n = 1; n <= 7; n++) {
            JSONObject r = rutina(semana, (dia + n) % 7);
            if (r == null) continue;
            luego = (n == 1 ? "Mañana" : "El " + DIAS[(dia + n) % 7]) + ": " + r.optString("nombre");
            break;
        }
        return new Hoy("Hoy", hecho ? "Entrenamiento hecho" : semana == null ? "Mi gimnasio" : "Día de descanso", luego, "/", hecho || semana == null ? pose : "Descanso", "");
    }

    /** Cómo se pinta cada día de esta semana, de lunes a domingo. */
    static int[] semana(JSONObject d, LocalDate hoy) {
        LocalDate lunes = hoy.minusDays(hoy.getDayOfWeek().getValue() - 1);
        int[] r = new int[7];
        for (int i = 0; i < 7; i++) {
            LocalDate dia = lunes.plusDays(i);
            r[i] = entrenado(d, dia) ? HECHO : dia.equals(hoy) ? HOY : NORMAL;
        }
        return r;
    }

    /** Pasos de hoy: manda lo que escribiste; si no, el mayor de los dos contadores. null = sin datos. */
    static Integer pasos(JSONObject d, LocalDate hoy, Integer sensor) {
        JSONObject p = d.optJSONObject("pasos");
        if (p == null || !hoy.toString().equals(p.optString("dia")) || p.isNull("total")) return sensor;
        int app = p.optInt("total");
        return p.optBoolean("manual") || sensor == null ? app : Math.max(app, sensor);
    }

    static int porcentaje(double parte) {
        return (int) Math.round(Math.max(0, Math.min(1, parte)) * 100);
    }

    static boolean entrenado(JSONObject d, LocalDate dia) {
        JSONArray a = d.optJSONArray("entrenados");
        for (int i = 0; a != null && i < a.length(); i++) if (dia.toString().equals(a.optString(i))) return true;
        return false;
    }

    private static JSONObject rutina(JSONArray semana, int dia) {
        return semana == null ? null : semana.optJSONObject(dia);
    }
}
