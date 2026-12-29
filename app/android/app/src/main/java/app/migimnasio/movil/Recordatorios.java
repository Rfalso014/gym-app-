package app.migimnasio.movil;

import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.drawable.Icon;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * El recordatorio de los días de entreno, con tu animal enseñando el músculo que toca.
 * La app deja escrito qué decir cada día (nativo/avisos.ts) y Android lo muestra aunque esté cerrada.
 * Solo hay una alarma puesta: la del próximo aviso. Al sonar, pone la siguiente.
 */
final class Recordatorios {

    static final String AVISAR = "app.migimnasio.movil.RECORDAR", LUEGO = "app.migimnasio.movil.RECORDAR_LUEGO";
    static final String EMPEZAR = "/empezar";
    static final int ID = 103, ID_PRUEBA = 104; // el 100, el 101 y el 102 son de otros avisos
    private static final String DIA = "dia";
    private static final int VERDE = 0xFF23553F;
    private static final long UNA_HORA = 3_600_000;

    private Recordatorios() {}

    /** `texto`: { hora, canal, animal, dias: [siete avisos o null, de lunes a domingo] }. Vacío = recordatorios apagados. */
    static void guardar(Context c, String texto) throws JSONException {
        new JSONObject(texto); // si no es válido, falla aquí y se conserva el anterior
        datos(c).edit().putString("plan", texto).apply();
        programar(c);
    }

    /** Pone la alarma del próximo aviso, y la de «En 1 hora» si estaba pedida. */
    static void programar(Context c) {
        JSONObject plan = plan(c);
        AlarmManager reloj = c.getSystemService(AlarmManager.class);
        LocalDateTime proximo = siguiente(plan, LocalDateTime.now());
        if (proximo == null) {
            reloj.cancel(orden(c, AVISAR, 0));
            reloj.cancel(orden(c, LUEGO, 0));
            datos(c).edit().remove("luego").apply();
            return;
        }
        poner(c, reloj, proximo.atZone(ZoneId.systemDefault()).toInstant().toEpochMilli(), orden(c, AVISAR, dia(proximo.toLocalDate())));
        long luego = datos(c).getLong("luego", 0);
        if (luego > System.currentTimeMillis()) poner(c, reloj, luego, orden(c, LUEGO, datos(c).getInt("luegoDia", 0)));
    }

    /** Cuándo toca el próximo aviso. null = ningún día tiene. Sin nada de Android, para poder probarlo. */
    static LocalDateTime siguiente(JSONObject plan, LocalDateTime ahora) {
        JSONArray dias = plan.optJSONArray("dias");
        if (dias == null) return null;
        LocalTime hora;
        try {
            hora = LocalTime.parse(plan.optString("hora"));
        } catch (DateTimeParseException e) {
            return null;
        }
        for (int n = 0; n <= 7; n++) {
            LocalDateTime vez = ahora.toLocalDate().plusDays(n).atTime(hora);
            if (vez.isAfter(ahora) && dias.optJSONObject(dia(vez.toLocalDate())) != null) return vez;
        }
        return null;
    }

    /** Llegó la hora del aviso normal. */
    static void avisar(Context c, int dia) {
        JSONObject plan = plan(c);
        JSONArray dias = plan.optJSONArray("dias");
        JSONObject aviso = dias == null ? null : dias.optJSONObject(dia);
        if (aviso != null) mostrar(c, ID, plan, aviso, dia);
        programar(c);
    }

    /** Pasó la hora que pediste. Si mientras tanto entrenaste, no hace falta repetirlo. */
    static void avisarLuego(Context c, int dia) {
        datos(c).edit().remove("luego").apply();
        JSONObject resumen = Widgets.resumen(c);
        if (resumen.optBoolean("enCurso") || ResumenWidgets.entrenado(resumen, LocalDate.now())) return;
        avisar(c, dia);
    }

    /** Botón «En 1 hora». */
    static void posponer(Context c, int dia) {
        quitar(c);
        datos(c).edit().putLong("luego", System.currentTimeMillis() + UNA_HORA).putInt("luegoDia", dia).apply();
        programar(c);
    }

    static void quitar(Context c) {
        NotificationManager gestor = c.getSystemService(NotificationManager.class);
        gestor.cancel(ID);
        gestor.cancel(ID_PRUEBA);
    }

    /** `dia` negativo = es una prueba: sin botones, porque no hay nada que empezar ni que posponer. */
    static void mostrar(Context c, int id, JSONObject plan, JSONObject aviso, int dia) {
        String animal = plan.optString("animal"), texto = aviso.optString("texto");
        int escena = Animales.imagen(c, Animales.AVISO, animal, aviso.optString("musculo"));
        NotificationCompat.BigPictureStyle foto = new NotificationCompat.BigPictureStyle()
            .setSummaryText(texto)
            .bigLargeIcon((Bitmap) null); // abierto ya se ve el animal entero: la cara sobra
        // Desde Android 12 la imagen se mueve. Antes, se ve quieta la primera, que ya enseña el músculo.
        if (Build.VERSION.SDK_INT >= 31) foto.bigPicture(Icon.createWithResource(c, escena)).setContentDescription(animal + ": " + aviso.optString("musculo"));
        else foto.bigPicture(BitmapFactory.decodeResource(c.getResources(), escena));
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, plan.optString("canal"))
            .setSmallIcon(R.drawable.ic_aviso)
            .setColor(VERDE)
            .setContentTitle(aviso.optString("titulo"))
            .setContentText(texto)
            .setLargeIcon(BitmapFactory.decodeResource(c.getResources(), Animales.cara(c, animal)))
            .setStyle(foto)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(MainActivity.abrir(c, "/"))
            .setAutoCancel(true);
        if (dia >= 0) b.addAction(0, "Empezar", MainActivity.abrir(c, EMPEZAR)).addAction(0, "En 1 hora", orden(c, RecordatorioReceptor.POSPONER, dia));
        // Sin permiso para los avisos, Android ignora esta orden sin dar error
        c.getSystemService(NotificationManager.class).notify(id, b.build());
    }

    private static void poner(Context c, AlarmManager reloj, long cuando, PendingIntent aviso) {
        if (Build.VERSION.SDK_INT < 31 || reloj.canScheduleExactAlarms()) reloj.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cuando, aviso);
        else reloj.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cuando, aviso);
    }

    private static PendingIntent orden(Context c, String accion, int dia) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, RecordatorioReceptor.class).setAction(accion).putExtra(DIA, dia), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static int diaDe(Intent i) {
        return i.getIntExtra(DIA, 0);
    }

    /** Lunes = 0, como en la app. */
    private static int dia(LocalDate d) {
        return d.getDayOfWeek().getValue() - 1;
    }

    private static JSONObject plan(Context c) {
        try {
            return new JSONObject(datos(c).getString("plan", "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    private static SharedPreferences datos(Context c) {
        return c.getSharedPreferences("recordatorios", Context.MODE_PRIVATE);
    }
}
