package app.migimnasio.movil;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.text.NumberFormat;
import java.time.LocalDate;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/** Los widgets de la pantalla de inicio. Usan un resumen que deja la app, sin abrir su base de datos. */
public final class Widgets {

    /** Android llama a estas clases al añadir un widget y cada media hora. */
    public abstract static class Widget extends AppWidgetProvider {

        @Override
        public void onUpdate(Context c, AppWidgetManager gestor, int[] ids) {
            pintar(c);
        }

        /** Al cambiarlo de tamaño: con más sitio cabe también la semana. */
        @Override
        public void onAppWidgetOptionsChanged(Context c, AppWidgetManager gestor, int id, Bundle opciones) {
            pintar(c);
        }
    }

    public static class DeHoy extends Widget {}

    /** El de tu compañero. No se cambia el nombre de la clase: los que ya están puestos dejarían de funcionar. */
    public static class DeAnimal extends Widget {}

    public static class DePasos extends Widget {}

    public static class DeMeta extends Widget {}

    private static final int ALTO_CON_SEMANA = 190; // dp

    private Widgets() {}

    static void guardar(Context c, String resumen) throws JSONException {
        new JSONObject(resumen); // si no es válido, falla aquí y se conserva el anterior
        datos(c).edit().putString("resumen", resumen).apply();
        pintar(c);
    }

    static Class<?> clase(String tipo) {
        return switch (tipo) {
            case "companero" -> DeAnimal.class;
            case "pasos" -> DePasos.class;
            case "meta" -> DeMeta.class;
            default -> DeHoy.class;
        };
    }

    static void pintar(Context c) {
        AppWidgetManager gestor = AppWidgetManager.getInstance(c);
        if (gestor == null) return; // hay dispositivos sin widgets
        JSONObject d = resumen(c);
        LocalDate hoy = LocalDate.now();
        for (int id : gestor.getAppWidgetIds(new ComponentName(c, DeHoy.class))) {
            int alto = gestor.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0); // con el teléfono de pie
            gestor.updateAppWidget(id, hoy(c, d, hoy, alto >= ALTO_CON_SEMANA));
        }
        gestor.updateAppWidget(new ComponentName(c, DeAnimal.class), companero(c, d, hoy));
        gestor.updateAppWidget(new ComponentName(c, DePasos.class), pasos(c, d, hoy));
        gestor.updateAppWidget(new ComponentName(c, DeMeta.class), meta(c, d));
    }

    /** Lo último que dejó escrito la app. Vacío si aún no se ha abierto. */
    static JSONObject resumen(Context c) {
        try {
            return new JSONObject(datos(c).getString("resumen", "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    private static RemoteViews hoy(Context c, JSONObject d, LocalDate dia, boolean conSemana) {
        ResumenWidgets.Hoy h = ResumenWidgets.hoy(d, dia);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_hoy);
        v.setTextViewText(R.id.etiqueta, h.etiqueta());
        v.setTextViewText(R.id.titulo, h.titulo());
        v.setTextViewText(R.id.detalle, h.detalle());
        v.setImageViewBitmap(R.id.figura, Retratos.quieto(c, d.optString("clave"), h.pose()));
        v.setTextViewText(R.id.boton, h.boton());
        v.setViewVisibility(R.id.boton, h.boton().isEmpty() ? View.GONE : View.VISIBLE);
        v.setOnClickPendingIntent(R.id.boton, MainActivity.abrir(c, h.boton().equals("Empezar") ? Recordatorios.EMPEZAR : h.ruta()));
        v.setViewVisibility(R.id.semana, conSemana ? View.VISIBLE : View.GONE);
        v.removeAllViews(R.id.semana);
        int[] semana = ResumenWidgets.semana(d, dia);
        for (int i = 0; i < 7; i++) {
            int forma = semana[i] == ResumenWidgets.HECHO ? R.layout.widget_dia_hecho : semana[i] == ResumenWidgets.HOY ? R.layout.widget_dia_hoy : R.layout.widget_dia;
            RemoteViews casilla = new RemoteViews(c.getPackageName(), forma);
            casilla.setTextViewText(R.id.dia, "LMXJVSD".substring(i, i + 1));
            v.addView(R.id.semana, casilla);
        }
        v.setOnClickPendingIntent(android.R.id.background, MainActivity.abrir(c, h.ruta()));
        return v;
    }

    private static RemoteViews companero(Context c, JSONObject d, LocalDate dia) {
        ResumenWidgets.Hoy h = ResumenWidgets.hoy(d, dia);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_companero);
        v.setImageViewBitmap(R.id.figura, Retratos.quieto(c, d.optString("clave"), h.pose()));
        v.setTextViewText(R.id.titulo, h.pose().equals("Normal") ? "Mi gimnasio" : h.pose());
        v.setOnClickPendingIntent(android.R.id.background, MainActivity.abrir(c, h.ruta()));
        return v;
    }

    private static RemoteViews pasos(Context c, JSONObject d, LocalDate dia) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_pasos);
        JSONObject p = d.optJSONObject("pasos");
        int meta = Math.max(1, p == null ? 8000 : p.optInt("meta", 8000));
        Integer total = ResumenWidgets.pasos(d, dia, Pasos.deDia(c, dia.toString()));
        v.setTextViewText(R.id.valor, total == null ? "–" : num(total));
        v.setTextViewText(R.id.detalle, total == null ? "Sin datos hoy" : total >= meta ? "¡Meta cumplida!" : "de " + num(meta));
        v.setProgressBar(R.id.barra, 100, total == null ? 0 : ResumenWidgets.porcentaje((double) total / meta), false);
        v.setOnClickPendingIntent(android.R.id.background, MainActivity.abrir(c, "/pasos"));
        return v;
    }

    private static RemoteViews meta(Context c, JSONObject d) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_meta);
        JSONObject m = d.optJSONObject("meta");
        v.setTextViewText(R.id.titulo, m == null ? "Metas" : m.optString("nombre"));
        v.setTextViewText(R.id.valor, m == null ? "–" : m.optString("valor"));
        v.setTextViewText(R.id.detalle, m == null ? "Crea una meta" : m.optString("texto"));
        v.setProgressBar(R.id.barra, 100, m == null ? 0 : ResumenWidgets.porcentaje(m.optDouble("parte", 0)), false);
        v.setViewVisibility(R.id.barra, m == null ? View.INVISIBLE : View.VISIBLE);
        v.setOnClickPendingIntent(android.R.id.background, MainActivity.abrir(c, "/objetivos"));
        return v;
    }

    private static String num(int n) {
        return NumberFormat.getIntegerInstance(new Locale("es", "ES")).format(n);
    }

    private static SharedPreferences datos(Context c) {
        return c.getSharedPreferences("widgets", Context.MODE_PRIVATE);
    }
}
