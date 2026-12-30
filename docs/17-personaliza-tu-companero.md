# Personaliza a tu compañero

Tu compañero es una persona hecha de bloques: cabeza grande y cuadrada, patas cortas, brazos gordos y colores planos sin borde. Se cambia en **Perfil → Tu compañero**. Sustituye a los animales de la 1.9.0. El icono de la app sigue siendo el lobo.

## Qué se puede cambiar
| Pestaña | Opciones |
|---|---|
| Persona | Doce personas ya preparadas, hombre o mujer, 6 colores de piel, los niveles y el nombre |
| Pelo | 13 peinados, 9 colores y 5 barbas |
| Cara | Ojos, pestañas, cejas, nariz, boca, un detalle (mejillas, pecas, tirita o cicatriz) y el gesto al apretar |
| Ropa | Sin camiseta, tirantes, camiseta o sudadera; un dibujo en el pecho; pantalón corto, largo o falda; calcetines y zapatillas. 10 colores para cada cosa |
| Extras | Cinta, gorra, gorro, capucha, auriculares o corona; gafas, antifaz o máscara de lucha; cadena o medalla; capa, muñequeras, guantes de boxeo y cinturón de fuerza |

El dado de arriba («Sorpréndeme») elige al azar. «Volver al de antes» deshace el último cambio completo. El aspecto va dentro de la copia de seguridad.

## Se pone fuerte contigo
Empieza muy delgado y crece con los **días que has entrenado**: hay ocho niveles, a los 0, 3, 8, 16, 30, 50, 80 y 120 días (`NIVELES`, en `companero.ts`). Dos entrenamientos el mismo día cuentan como un día.

El nivel **no se guarda**: `datos/companero.ts` lo calcula cada vez a partir de tus entrenamientos. Así no puede estar mal, y si borras uno, también baja. El tamaño de cada parte sale de `CRECE`, en `figura.ts`: dice cómo es en el primer nivel y en el último, y los de en medio se calculan.

## Un ejercicio para cada músculo
| Músculo | Qué hace |
|---|---|
| Pecho | Aperturas con mancuernas |
| Espalda | Jalón en polea, de espaldas |
| Hombros | Press por encima de la cabeza |
| Bíceps | Curl con mancuernas |
| Tríceps | Extensión tras la cabeza, de espaldas |
| Antebrazos | Curl de muñeca |
| Abdomen | Encogimientos con giro |
| Piernas y pantorrillas | Sentadilla y elevación de talones con barra |
| Glúteos | Peso muerto, de espaldas |
| Cardio | Corre |

En Inicio entrena, uno detrás de otro, los tres músculos principales de la rutina de hoy (`FiguraDelDia.tsx`). Si es día de descanso, duerme.

Cada ejercicio es una línea de `MOVIMIENTOS`: los giros del brazo, del antebrazo y de la mano en descanso y en esfuerzo. `figura.css` va de uno a otro. La barra sigue a las manos porque `manoEn` calcula dónde están.

## Cómo está hecho
La persona se monta por piezas, como un muñeco de papel: piernas, brazos, tronco, ropa, hombros y cabeza. Las que se dibujan después tapan a las anteriores. Ninguna pieza lleva borde: el volumen sale de pintar la parte derecha con un tono más oscuro (`sombra` y `sombraPiel`) y de unos brillos con forma de pastilla.

Un músculo solo se dibuja cuando le toca. El que toca hoy lleva la clase `m-si`, y `figura.css` lo hincha y lo pinta de naranja con un borde claro.

## Los avisos y los widgets
Android no entiende estos dibujos fuera de la app. Hasta la 1.9.0 las imágenes iban ya hechas dentro del APK, pero con tantas combinaciones es imposible. Ahora **las crea tu teléfono**:

1. Cambias algo (o subes de nivel) y pasa un segundo y medio sin más cambios.
2. `nativo/retratos.ts` fotografía el dibujo y manda cada imagen a Android.
3. `Retratos.java` las guarda en la carpeta privada de la app.
4. Se borran las del aspecto anterior.

Solo se hacen las de los músculos de tus rutinas. El recordatorio son 40 imágenes seguidas, unidas en un archivo por `dominio/webp.ts`. Mientras no están listas sale la persona de fábrica. Si cierras la app antes de que acabe, sigue la próxima vez que la abras.

En el recordatorio se ve de cerca, para que el músculo salga grande. Si toca pierna, gemelos, glúteos o abdomen, sale entera.

## Archivos
| Archivo | Qué hace |
|---|---|
| `dominio/tipos.ts` | La lista de opciones (`esquemaCompanero`) |
| `datos/companero.ts` | Tu compañero de hoy, con su nivel |
| `dominio/companero.ts` | Los niveles, los colores, las doce personas, el azar y la clave de cada aspecto |
| `dominio/cabeza.ts` | Peinados, cara, barba, gafas, máscara y gorros |
| `dominio/figura.ts` | El cuerpo, la ropa y las posturas |
| `dominio/trazos.ts` | Las piezas mínimas: caja, bloque, línea, brillo |
| `tema/figura.css` | Cómo se mueve |
| `pantallas/CompaneroVista.tsx` | El editor |
| `nativo/retratos.ts` ↔ `RetratosPlugin.java` | Crean y guardan las imágenes de Android |

## Para añadir una opción
Por ejemplo, un peinado nuevo:
1. Escribe su nombre en `PEINADOS`, en `tipos.ts`. TypeScript te marcará lo que falta.
2. Dibújalo en `pelo`, en `cabeza.ts`.

El editor, el azar y las pruebas lo recogen solos. Si cambias un dibujo que ya existía, sube el número `DIBUJO` en `companero.ts` y repite `node --import ./scripts/ts.mjs scripts/figura.mjs`.

## Cómo probarlo
1. Cambia a tu compañero y mira Inicio y Perfil.
2. Espera unos segundos con la app abierta y mira los widgets.
3. En Perfil → Recordatorios toca «Probar este aviso» y ábrelo.

Pruebas automáticas: `tests/companero.test.ts`, `e2e/telefono.spec.ts` y `RecordatoriosTest.java`.

## 📚 Glosario de Aprendizaje
- **Capas:** en un SVG, lo que se escribe después se dibuja encima. El orden decide qué tapa a qué.
- **Composición:** hacer algo complejo juntando funciones pequeñas. Aquí, una persona es `piernas + brazos + tronco + cabeza`.
- **Canvas (lienzo):** una zona donde el programa pinta puntos. Sirve para convertir un dibujo en una imagen.
- **Clave o huella (hash):** un texto corto calculado a partir de datos. Si cambian los datos, cambia la clave. Así se sabe si una imagen ya está hecha.
- **Caché:** guardar un resultado que costó hacer, para no repetirlo.
- **Debounce (esperar a que pares):** no trabajar en cada toque, sino cuando dejas de tocar un momento.
- **FileProvider:** la forma segura de Android de prestar un solo archivo privado a otra app.
- **Dato derivado:** un dato que se calcula a partir de otros en vez de guardarse. El nivel sale de tus entrenamientos.
- **Interpolar:** calcular los valores intermedios entre un principio y un final.
- **Variable CSS:** un valor con nombre (`--b0`) que se pone en un sitio y se usa en otro. Con ellas, una sola animación sirve para todos los ejercicios.
- **Valor por defecto:** lo que se usa si un dato no existe. Gracias a eso, una copia antigua se sigue pudiendo restaurar.
