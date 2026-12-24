# Etapa 8: objetivos, retos e insignias

## Resumen
La sección se llama «Metas». Hay seis tipos: peso corporal, una medida (cintura, brazo…), fuerza, kilos, días y pasos. Además, retos semanales, racha y once insignias. Todo sale de tus datos reales.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `dominio/logros.ts` | Calcula avances, retos e insignias |
| `pantallas/Objetivos.tsx` | La pantalla |

- **Racha**: semanas seguidas cumpliendo tus días por semana. Se cuentan semanas, no días, porque descansar también es entrenar. La semana actual suma cuando la cumples, pero no rompe la racha antes de acabar.
- **Retos**: se adaptan a ti. Uno es levantar más que la semana pasada.
- **Objetivos**: al cumplirse guardan la fecha y ya no se pierden, aunque después bajes.
- **Peso y medidas**: avanzan desde el valor que tenías al crear la meta, tanto si quieres subir como bajar. Si nunca lo has anotado, se pregunta al crearla.
- **Masa muscular**: la app no puede medirla. Usa el objetivo de peso junto con tus medidas.

Si cambias tus días por semana en Ajustes, la racha se vuelve a calcular con la nueva meta.

## Dependencias
Ninguna nueva.

## Cómo probarlo
1. Crea un objetivo de fuerza un poco por encima de tu marca.
2. Supéralo en un entrenamiento: debe aparecer «Logrado».

## Errores comunes
- **Guardar la racha como un número**: se queda mal al borrar un entrenamiento. Por eso se calcula.

## Mejoras posibles
Fecha límite. Aviso al conseguir una insignia.

## 📚 Glosario de Aprendizaje
- **Función pura**: con los mismos datos da siempre el mismo resultado y no toca nada más. Como una calculadora. Son las más fáciles de probar.
- **`switch`**: elige un camino según un valor. Como las vías de un tren.
- **Prueba unitaria**: comprueba una sola pieza. Como probar una bombilla antes de ponerla.
