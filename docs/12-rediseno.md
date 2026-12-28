# Etapa 12: diseño «Sendero», bienvenida y modo oscuro

## Resumen
Colores nuevos, tarjetas grandes, un animal que te acompaña y una bienvenida la primera vez. También hay modo oscuro y edad.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `pantallas/Bienvenida.tsx` | Tres láminas de introducción y cinco pasos de datos. Todo se puede saltar |
| `dominio/plantillas.ts` | Las primeras rutinas, según tus días y lo que buscas |
| `componentes/Animal.tsx` | Los cinco animales y cómo elegirlos |
| `componentes/Montes.tsx` | Las montañas de Inicio, del descanso y del final |
| `estado/tema.ts` | Claro, oscuro o automático |
| `tema/tema.css` | Los colores de cada modo y las animaciones |

- **Quién ve la bienvenida**: solo quien no tiene ningún dato. Si actualizas la app y ya entrenabas, entras directo. Se puede repetir desde Perfil.
- **La edad no se guarda**: se guarda la fecha de nacimiento y la edad se calcula. Así nunca se queda antigua.
- **Los ajustes nuevos tienen valor por defecto**: una copia de seguridad antigua se restaura sin problema.
- **Animaciones**: si en Android tienes activado «Quitar animaciones», la app no las usa.

## Dependencias
`@fontsource-variable/outfit` (la letra), en lugar de Onest.

## Cómo probarlo
1. En Perfil, pulsa «Ver la introducción».
2. En Perfil → Aspecto y color, cambia entre claro y oscuro.
3. En Perfil → Tu compañero, elige otro animal y vuelve a Inicio.

Pruebas automáticas: `tests/novedades.test.ts` y `e2e/bienvenida.spec.ts`.

## El logo
Es el lobo. `node scripts/logo.mjs` crea de una vez el icono, la versión de una tinta y el de los avisos. Para cambiarlo, edita los puntos en ese archivo, no los XML.

## El color lo eliges tú
En Perfil → Aspecto y color hay ocho colores y una barra para elegir cualquier otro. También puedes elegir si las tarjetas del modo oscuro son suaves o vivas.

1. `ElegirColor.tsx` guarda un número, el tono (de 0 a 359).
2. `estado/tema.ts` lo pone en la página como `--tono`.
3. `tema.css` calcula con él todos los colores. No hay una lista de colores para cada opción.

Los músculos siempre van en naranja, elijas lo que elijas: así ese color significa siempre lo mismo.

**Error común**: usar `hsl` para esto. Con `hsl`, un amarillo y un azul con la misma «luz» no se ven igual de claros, y algunos textos dejarían de leerse.

## 📚 Glosario de Aprendizaje
- **oklch**: una forma de escribir colores con claridad, intensidad y tono, pensada según cómo ve el ojo. Al cambiar solo el tono, el texto se sigue leyendo.
- **Variable CSS**: un nombre que guarda un valor, como `--tono`. Si cambia, cambia todo lo que la usa.
- **Variable de CSS**: un color con nombre, como `--acento`. Es una etiqueta: cambias el color una vez y cambia donde se use.
- **Valor por defecto**: el que se usa si nadie eligió otro.
- **Plantilla**: un modelo ya hecho que puedes cambiar.
