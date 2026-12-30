# Fotos de progreso

## Resumen
Guardas fotos de frente, de lado y de espalda. La app te enseña sola el antes y el después. Están en Perfil → Tus fotos y en Progreso → Cuerpo.

## Cómo funciona
- **Añadir:** «Hacer foto» abre la cámara; «Galería» elige una que ya tienes. Antes de guardar dices el lado y el día.
- **Antes y después:** compara la primera y la última del mismo lado. Un frente y un perfil no se comparan entre sí. Pasas el dedo por la foto para descubrir la otra.
- **Peso:** si anotaste tu peso como mucho 3 días antes o después de la foto, sale al lado. Si no, no sale nada: no se inventa.

| Archivo | Qué hace |
|---|---|
| `dominio/fotos.ts` | Las reglas: qué se compara, qué peso toca, cómo se agrupan |
| `componentes/FotosProgreso.tsx` | El comparador |
| `componentes/BotonFoto.tsx` | Abre la cámara o la galería y reduce la foto |
| `pantallas/Fotos.tsx` | La pantalla |

## Privacidad
Las fotos se quedan en la app: no van a la galería ni a internet. Al reducirlas se borran sus datos ocultos, como el lugar. La cámara deja su original en una carpeta de la app; `MainActivity.java` lo borra la próxima vez que se abre.

## Cómo probarlo
1. Haz una foto de frente y guárdala.
2. Ábrela y ponle un día del mes pasado.
3. Haz otra de frente: aparece «Antes y después».

Pruebas automáticas: `tests/fotos.test.ts` y `e2e/entrenamiento.spec.ts`.

## Errores comunes
- **«Hacer foto» abre la galería:** el teléfono no tiene app de cámara, o falta `<queries>` en `AndroidManifest.xml`.
- **No sale el antes y el después:** hacen falta dos fotos del mismo lado, de días distintos.

## 📚 Glosario de Aprendizaje
- **Intent:** un mensaje de Android para pedirle algo a otra app. Así usamos la cámara sin pedir permiso para ella.
- **`<queries>`:** la lista de apps que la nuestra necesita ver. Desde Android 11 hay que decirlo.
- **EXIF:** datos ocultos dentro de una foto, como la fecha o el lugar.
- **clip-path:** una regla de CSS que recorta lo que se ve de un elemento. El comparador recorta la foto de encima.
- **Función pura:** la que solo depende de lo que recibe. Las de `dominio/fotos.ts` lo son, y por eso se prueban tan fácil.
