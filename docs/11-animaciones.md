# 11 · Animaciones y biblioteca grande

La biblioteca tiene 1.285 ejercicios con animación. Los datos y las animaciones son de [ExerciseDB, de AscendAPI](https://ascendapi.com).

## Cómo funciona
1. Abres un ejercicio o su fila aparece en la lista.
2. La app mira si la animación ya está guardada en el teléfono.
3. Si no está, la descarga (unos 100 KB) y la guarda. Desde entonces funciona sin internet.
4. Mientras tanto se ve el mapa de músculos.

En las listas se ve el primer cuadro, quieto. En la ficha y al entrenar, se mueve.

## Por qué no se muestra el GIF tal cual
Los GIF gratis tienen dos dibujos (a veces más) y, entre ellos, cuadros donde uno se borra mientras aparece el otro. Se veían dos barras a la vez, como fantasmas.

1. `nativo/posturas.ts` abre el GIF y se queda solo con los dibujos quietos: los que duran 0,4 segundos o más.
2. `componentes/Posturas.tsx` pasa de uno a otro con un cambio muy corto.
3. Si el teléfono no sabe abrirlo así, se muestra el GIF de siempre.

El archivo guardado no se modifica. **Se probó** a inventar el movimiento intermedio, pero en 47 ejercicios solo quedó bien en unos 5: en los demás se deformaban los brazos. El movimiento real solo está en los vídeos de pago de AscendAPI.

## Archivos
| Archivo | Qué hace |
|---|---|
| `dominio/exercisedb.ts` | La lista: código, nombre en español, músculos y equipo |
| `dominio/catalogo.ts` | Une nuestros 43 ejercicios con los demás, y busca |
| `ExerciseDb.java` | Descarga, comprueba y guarda |
| `AnimacionesPlugin.java` | Puente entre Java y las pantallas. Tres descargas a la vez como mucho |
| `nativo/animaciones.ts` | Pide la animación y recuerda lo ya pedido |
| `componentes/Animacion.tsx` | La dibuja, con pausa y crédito |
| `nativo/posturas.ts` | Saca del GIF los dibujos limpios |
| `componentes/Posturas.tsx` | Los alterna y dice cuál se ve |
| `componentes/useVisible.ts` | Avisa cuando algo entra en la pantalla |

## Vídeos de YouTube
- El botón **Ver videos en YouTube** (`componentes/VerVideos.tsx`) abre YouTube con el nombre del ejercicio ya buscado. Está en la ficha y en «Cómo se hace» al entrenar.
- La app no elige ni guarda vídeos: solo crea el enlace, con `busquedaDeVideos` en `catalogo.ts`. Por eso no necesita ninguna clave.
- Necesita internet. YouTube recibe la búsqueda, como si la escribieras tú; la app no le envía nada más.
- Si en un ejercicio tuyo guardaste un enlace, sale antes: **Ver tu video**.

## Condiciones de uso
- Gratis solo para uso personal y citando a AscendAPI. Si algún día vendes la app, necesitas su plan de pago.
- Sus animaciones **no se suben a GitHub**: las descarga cada teléfono. Sus textos ya no se usan: las explicaciones son nuestras (ver el documento 19).
- No está claro si la versión gratis permite guardarlas sin límite de tiempo. Lo pueden confirmar en support@ascendapi.com.

## Seguridad y privacidad
- Solo se envía el código del ejercicio. Como en cualquier web, el servicio ve la dirección de internet del teléfono.
- El código se comprueba antes de usarlo como nombre de archivo.
- Solo se guardan archivos que de verdad son GIF y ocupan menos de 3 MB.

## Cómo probarlo
1. Ejercicios → busca «press arnold» → ábrelo: la animación aparece en un par de segundos.
2. Activa el modo avión y vuelve a abrirlo: sigue ahí.
3. En modo avión, abre uno que no hayas visto: explica que necesita internet y deja reintentar.

Pruebas automáticas: `e2e/animaciones.spec.ts` y `ExerciseDbTest.java`.

## Errores comunes
- **En el navegador del PC no hay animaciones.** Es normal: la descarga está hecha en Java y solo funciona en Android.
- **Cambiar un código en `exercisedb.ts`**: las rutinas guardan ese código. Si lo cambias, saldrá «Ejercicio eliminado».

## Mejoras posibles
- Un botón para borrar las animaciones guardadas. Todas juntas ocuparían unos 125 MB.

## 📚 Glosario de Aprendizaje
- **API**: la ventanilla de un servicio. Pides algo con un código y te responde.
- **GIF**: una imagen con varios dibujos que pasan rápido, como un folioscopio.
- **Caché**: guardar lo descargado para no pedirlo otra vez. Como dejar la sal en la mesa.
- **Carga perezosa**: descargar algo solo cuando se va a ver.
- **Licencia**: las reglas del dueño para usar su trabajo.
