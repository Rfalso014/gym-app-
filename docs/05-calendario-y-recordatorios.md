# Etapa 5: calendario, historial y recordatorios

## Resumen
El calendario marca los días entrenados y los previstos. Puedes abrir, corregir o borrar cualquier entrenamiento y anotar uno olvidado.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `pantallas/Calendario.tsx` | El mes y el día elegido |
| `pantallas/SesionVista.tsx` | Un entrenamiento terminado: se consulta y se corrige |
| `nativo/avisos.ts` | Avisos de descanso y recordatorios |

Un círculo lleno es «entrenado»; un borde es «previsto», según los días de tus rutinas. Solo se leen los entrenamientos del mes visible, así seguirá rápido con años de historial.

El calendario tiene su sitio en la barra de abajo. En Inicio, cada día de «Tu semana» lo abre en ese día (`/calendario?dia=2026-12-30`). El botón «Hoy» vuelve a hoy. Los recordatorios se activan en Perfil → Recordatorios. Se vuelven a programar al cambiar una rutina o la hora.

## Dependencias
`@capacitor/local-notifications`.

## Cómo probarlo
1. Toca un día pasado y pulsa «Anotar un entrenamiento».
2. Abre ese entrenamiento, toca una serie y corrígela.
3. Pon el recordatorio dos minutos más tarde, en un día que tenga rutina.

## Errores comunes
- **Los meses empiezan en 0**: en JavaScript, diciembre es el 11.
- **La semana empieza en domingo**: `getDay()` devuelve 0 el domingo. Por eso se usa `(getDay() + 6) % 7`.

## Mejoras posibles
Mover un entrenamiento a otro día. Un color por rutina.

## Todo lo de un día (desde la 1.4.0)
`ResumenDia.tsx` junta lo que guardaste ese día: cada ejercicio con sus series, notas y récords, y además pasos, medidas y fotos. Si no hay medición de pasos dice «Sin datos de pasos», nunca 0.

## Fuego y racha
- Cada día entrenado se marca con una llama (`Llama.tsx`), también en «Tu semana» de Inicio. La llama siempre es naranja, elijas el color que elijas.
- **La racha cuenta semanas, no días**: descansar es parte de entrenar y no debe romperla. Sube cuando cumples tus días por semana (Perfil → Entrenamiento).
- La semana en curso suma cuando cumples la meta, pero no rompe la racha si aún no la cumpliste.
- Las semanas cumplidas llevan un fondo naranja en el calendario.
- **Ojo**: si cambias tu meta, la racha se recalcula con la meta nueva.

## 📚 Glosario de Aprendizaje
- **Dato derivado**: un dato que se calcula a partir de otros y no se guarda. La racha sale de tus entrenamientos: si corriges uno, se corrige sola.
- **Consulta por rango**: pedir a la base de datos solo lo que está entre dos fechas, en vez de leerlo todo y descartar.
- **Consulta**: una pregunta a la base de datos: «dame los entrenamientos de diciembre».
- **Rango**: desde un punto hasta otro. Aquí, desde el día 1 hasta el 1 del mes siguiente.
- **Permiso**: autorización que Android te pide antes de dejar que la app haga algo.

> Desde la 1.8.0 hay cambios en esta parte: saltar series, peso corporal, tonos propios y mensajes de los recordatorios. Están en [15 · Entrenar más simple](15-entrenar-mas-simple.md).

> Desde la 1.9.0 los recordatorios y los widgets llevan a tu compañero: [16 · Recordatorios y widget](16-recordatorios-y-widget.md).
