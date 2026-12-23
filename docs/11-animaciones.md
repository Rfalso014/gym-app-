# 11 · Animaciones y biblioteca grande

La biblioteca tiene 1.285 ejercicios con animación. Los datos y las animaciones son de [ExerciseDB, de AscendAPI](https://ascendapi.com).

## Cómo funciona
1. Abres un ejercicio o su fila aparece en la lista.
2. La app mira si la animación ya está guardada en el teléfono.
3. Si no está, la descarga (unos 100 KB) y la guarda. Desde entonces funciona sin internet.
4. Mientras tanto se ve el mapa de músculos.

En las listas se ve el primer cuadro, quieto. En la ficha y al entrenar, se mueve.

## Archivos
| Archivo | Qué hace |
|---|---|
| `dominio/exercisedb.ts` | La lista: código, nombre en español, músculos y equipo |
| `dominio/catalogo.ts` | Une nuestros 43 ejercicios con los demás, y busca |
| `ExerciseDb.java` | Descarga, comprueba y guarda |
| `AnimacionesPlugin.java` | Puente entre Java y las pantallas. Tres descargas a la vez como mucho |
| `nativo/animaciones.ts` | Pide la animación y recuerda lo ya pedido |
| `componentes/Animacion.tsx` | La dibuja, con pausa y crédito |
| `componentes/useVisible.ts` | Avisa cuando algo entra en la pantalla |

## Condiciones de uso
- Gratis solo para uso personal y citando a AscendAPI. Si algún día vendes la app, necesitas su plan de pago.
- Sus animaciones y sus textos **no se suben a GitHub**: los descarga cada teléfono.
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
- Traducir las instrucciones de los ejercicios nuevos, que llegan en inglés.
- Un botón para borrar las animaciones guardadas. Todas juntas ocuparían unos 125 MB.

## 📚 Glosario de Aprendizaje
- **API**: la ventanilla de un servicio. Pides algo con un código y te responde.
- **GIF**: una imagen con varios dibujos que pasan rápido, como un folioscopio.
- **Caché**: guardar lo descargado para no pedirlo otra vez. Como dejar la sal en la mesa.
- **Carga perezosa**: descargar algo solo cuando se va a ver.
- **Licencia**: las reglas del dueño para usar su trabajo.
