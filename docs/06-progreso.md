# Etapa 6: progreso, medidas y fotos

## Resumen
Gráficas de fuerza y actividad, récords, peso, medidas y fotos con comparación de antes y después.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `dominio/progreso.ts` | Convierte tus datos en puntos para dibujar |
| `componentes/Grafica.tsx` | Dibuja líneas o barras |
| `pantallas/Progreso.tsx`, `Medidas.tsx`, `Fotos.tsx` | Las pantallas |

**Cambio respecto al plan:** no se usa Recharts. La gráfica que necesitamos cabe en un archivo pequeño y así la app pesa menos.

Dos reglas de honestidad:
- Un día sin medición **no se dibuja como 0**: se deja vacío.
- Las barras **siempre empiezan en 0**. Si empezaran en 90, pasar de 95 a 100 parecería el doble.

Las fotos solo están dentro de la app: no aparecen en la galería. Se borran si la desinstalas y se incluyen en la copia.

## Dependencias
Ninguna nueva.

## Cómo probarlo
1. Anota tu peso con dos fechas distintas y mira la línea.
2. Toca una columna: arriba sale su valor exacto.
3. Añade dos fotos, pulsa «Comparar» y desliza: una foto descubre la otra.

Pruebas automáticas: `tests/grafica.test.ts`.

## Errores comunes
- **Dividir entre 0** cuando todos los valores son iguales. La función `escala` lo evita.
- **No liberar las imágenes** (`revokeObjectURL`): la memoria se llena poco a poco.

## Mejoras posibles
Comparar dos ejercicios. Exportar a una hoja de cálculo.

## Desde la 1.4.0
- Las tarjetas Entrenos, Series y Kilos comparan con el periodo anterior y eligen lo que dibuja la gráfica.
- «Qué has trabajado» cuenta las series de los últimos 30 días por músculo principal (`seriesPorMusculo`). Los músculos que solo ayudan no se cuentan.

## 📚 Glosario de Aprendizaje
- **Agrupar**: juntar muchos datos en pocos montones (series por músculo) para poder compararlos.
- **SVG**: dibujo hecho con instrucciones («línea de aquí a allí»). Se ve nítido a cualquier tamaño.
- **Eje**: la línea con los números de referencia.
- **Escala**: la regla que convierte kilos en altura de pantalla. Como la de un mapa: 1 cm = 1 km.
- **Accesibilidad**: que la use cualquiera. Cada gráfica incluye sus datos en texto para quien no la ve.
