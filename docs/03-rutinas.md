# Etapa 3: rutinas

## Resumen
Creas rutinas con nombre, días y ejercicios. Cada ejercicio lleva series, repeticiones, kilos y descanso.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `pantallas/Rutinas.tsx` | La lista. El botón ▶ empieza directamente |
| `pantallas/RutinaVista.tsx` | Consultar una rutina |
| `pantallas/RutinaEditor.tsx` | Crearla o cambiarla |

Desde la ficha de un ejercicio, «Añadir a una rutina» lo suma a la que elijas. En la bienvenida, la app puede crear tus primeras rutinas (ver [12](12-rediseno.md)).

El editor trabaja con un **borrador**. Hasta que pulsas Guardar, la rutina original sigue igual.

**Cambio respecto al plan:** los ejercicios van dentro de la rutina, no en otra tabla. Siempre se leen juntos y así el código es más simple.

El tiempo («unos 45 min») es un cálculo: 40 segundos por serie más los descansos. Por eso pone «unos».

## Dependencias
Las de la etapa 2.

## Cómo probarlo
1. Crea una rutina con dos ejercicios y cambia su orden.
2. Edítala, cambia algo y sal sin guardar: no debe cambiar.
3. Bórrala: el historial se conserva.

## Errores comunes
- **Usar la posición (0, 1, 2) como `key`** en una lista que se reordena: React mezcla los campos. Aquí se usa el id del ejercicio.
- **Modificar una lista del estado con `push`**: React no se entera. Se crea una nueva: `[...lista, nuevo]`.

## Mejoras posibles
Duplicar una rutina. Superseries. Ordenar arrastrando.

## Desde la 1.4.0
- Cada tarjeta dibuja los músculos que trabaja la rutina (`CuerpoTrabajado` y `useFuerza`), marca la de hoy y dice cuándo la hiciste por última vez.
- En el editor los ejercicios van plegados: tocas uno y se abren sus cuatro números.
- La rutina enseña lo que levantaste la última vez, que es el peso que traerá el entrenamiento.

## 📚 Glosario de Aprendizaje
- **Componente plegable**: enseña un resumen y guarda el detalle hasta que lo tocas. Ayuda a ver la lista completa de un vistazo.
- **Estado (`useState`)**: lo que un componente recuerda. Si cambia, la pantalla se vuelve a dibujar.
- **Componente**: una pieza de pantalla. Como un bloque de Lego: se hace una vez y se usa muchas.
- **`key`**: el nombre único de cada fila, para que React sepa cuál es cuál. Como el número de asiento.
- **Inmutable**: no se cambia el original, se hace una copia con el cambio. Como corregir una fotocopia.
