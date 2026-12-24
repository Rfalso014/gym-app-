package app.migimnasio.movil;

import java.time.Instant;
import java.time.ZoneId;

/** La cuenta de pasos, sin nada de Android: así se puede probar sola. */
final class CuentaPasos {

    private static final long TRES_HORAS = 3 * 3_600_000L;
    private static final int IMPOSIBLE = 100_000; // más pasos seguidos que estos es un fallo del sensor

    private CuentaPasos() {}

    /** Pasos que se suman a hoy desde la lectura anterior. */
    static int nuevos(long totalAntes, long cuandoAntes, long total, long ahora, ZoneId zona) {
        boolean mismoDia = Instant.ofEpochMilli(cuandoAntes).atZone(zona).toLocalDate().equals(Instant.ofEpochMilli(ahora).atZone(zona).toLocalDate());
        // Si la lectura anterior es de otro día y de hace mucho, no se sabe a qué día pertenecen: no se inventan
        if (!mismoDia && ahora - cuandoAntes > TRES_HORAS) return 0;
        // Si el total bajó, el teléfono se reinició y el sensor empezó otra vez desde 0
        long subio = total >= totalAntes ? total - totalAntes : total;
        return subio > IMPOSIBLE ? 0 : (int) subio;
    }
}
