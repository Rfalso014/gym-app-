# 14 · Récords y orden de las pantallas

## Dos récords que no se mezclan
| | En serie | Máximo |
|---|---|---|
| Qué es | Lo mejor que haces en un entreno normal | Lo más que levantas **una sola vez** |
| Ejemplo | 70 kg × 5, cuando lo normal eran 50 | 100 kg, 1 vez |
| Quién lo anota | La app, sola | Tú, cuando lo pruebas |
| Dónde se guarda | En ningún sitio: se calcula con tus series | En la tabla `maximos` |

El máximo **nunca se estima** a partir de tus series. Existen fórmulas para eso, pero darían un número que no has levantado.

## Cuándo es récord una serie
1. **Más peso** (2 llamas): más kilos que nunca en una serie de ese ejercicio.
2. **Más repeticiones** (1 llama): ya habías usado ese peso y nunca hiciste tantas, ni con él ni con más.
3. **Tu máximo** (3 llamas): superas el que tenías anotado.

No es récord la primera vez que haces un ejercicio, ni hacer muchas repeticiones calentando con poco peso.
Sirve para barra, mancuernas, máquina y polea. Con tu peso corporal cuentan las repeticiones o los kilos de más. En los de tiempo, los segundos.

## Dónde se ve
- **Al preparar la serie:** «Si la completas: récord…», con las llamas apagadas.
- **Al descansar:** las llamas encendidas y cuánto mejoraste. Si no es récord pero superas la última vez, también lo dice.
- **Al terminar**, en el calendario, en la ficha del ejercicio, en Inicio y en Progreso → Récords.

## Cómo quedaron las pantallas
Cada cosa está ahora en un solo sitio principal:
| Pantalla | Contiene |
|---|---|
| Inicio | Lo de hoy: qué toca, tu semana, tu último récord, pasos y peso |
| Progreso | Resumen, Récords y Cuerpo, en tres pestañas. El calendario, arriba a la derecha |
| Metas | «Metas y retos» e «Insignias», en dos pestañas |
| Perfil | Tus datos y todos los ajustes. Cada fila dice cómo está puesto |

## Archivos
| Archivo | Qué hace |
|---|---|
| `dominio/records.ts` | Todas las reglas y las frases. Sin pantallas ni base de datos: fácil de probar |
| `datos/records.ts` | Guarda y lee los máximos |
| `componentes/TarjetaLogro.tsx` | Las tarjetas con llamas |
| `componentes/TusRecords.tsx` | Los récords de un ejercicio |
| `componentes/HojaMaximo.tsx` | Panel para anotar un máximo |
| `pantallas/ProgresoRecords.tsx` | La pestaña Récords |

## Base de datos
`bd.ts` pasa a la versión 2, que solo añade una tabla. Las copias de seguridad antiguas siguen sirviendo.

## Cómo probarlo
1. Entrena un ejercicio que ya hayas hecho y sube los kilos: aparece «Si la completas…».
2. Complétala: las llamas salen en el descanso.
3. Más abajo, en «Tus récords», toca «Máximo, 1 vez» y anota uno.

Pruebas automáticas: `tests/records.test.ts` y `e2e/entrenamiento.spec.ts`.

## 📚 Glosario de Aprendizaje
- **1RM (*one-rep max*):** los kilos que puedes levantar una sola vez con buena técnica.
- **Dato derivado:** el que se calcula a partir de otros en vez de guardarse. Si corriges una serie antigua, tus récords se corrigen solos.
- **Función pura:** la que con los mismos datos siempre da el mismo resultado y no cambia nada fuera. `logroDe` lo es, y por eso se prueba sin abrir la app.
- **Migración:** pasar una base de datos a una forma nueva sin perder lo guardado.
- **Parámetro de dirección (`?ver=records`):** guardar en la dirección qué pestaña está abierta, para poder enlazarla y volver a ella.
- **Popover:** elemento que el navegador dibuja por encima de todo, incluso de un panel abierto.
