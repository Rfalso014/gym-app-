# 19 · Explicaciones y guía de máquinas

## Qué hace
- La ficha de cada ejercicio tiene pestañas: **Pasos**, **Errores** y, si se hace en una máquina, **Máquina**. Es la misma que sale en «Cómo se hace» al entrenar.
- En Ejercicios hay una **Guía de máquinas**: 27 máquinas con dibujo, ajustes numerados, un aviso y los ejercicios que puedes hacer en cada una.
- Todo está en español y funciona sin internet.

## La idea: familias, no 1.285 textos
«Press de banca», «press de banca abierto» y «press de banca en polea» son el mismo movimiento. Por eso cada texto es de una **familia**, y lo que cambia en cada versión se saca del nombre:

1. `claveDe` convierte el ejercicio en una frase sencilla: `press inclinado a un brazo en polea #polea #pecho`.
2. `familiaDe` busca la **primera** familia que coincide. Por eso lo concreto va antes que lo general.
3. `VERSIONES` añade lo que dice el nombre: «a un brazo», «supino», «banco inclinado»…

Los 43 básicos conservan sus propios pasos; de la familia solo toman la respiración, los errores y dónde se nota.

## Archivos
| Archivo | Para qué |
|---|---|
| `dominio/explicaciones/indice.ts` | Une las familias y busca la de cada ejercicio |
| `dominio/explicaciones/empujar.ts`, `tirar.ts`, `piernas.ts`, `resto.ts` | Los textos |
| `dominio/maquinas.ts` | Los ajustes de cada máquina y qué ejercicios le tocan |
| `dominio/dibujosMaquinas.ts` | Los dibujos, en SVG |
| `componentes/Explicacion.tsx` | Las pestañas |
| `componentes/GuiaMaquina.tsx` | El dibujo con números y su explicación |
| `pantallas/Maquinas.tsx`, `MaquinaVista.tsx` | La lista y cada máquina |

## Límites
- Los textos son generales y no los ha revisado un entrenador. La app lo dice en la pestaña Errores.
- Cada marca de máquina cambia un poco.
- Diez ejercicios de máquina poco comunes no tienen guía: en ellos no sale la pestaña Máquina.
- Tus ejercicios muestran solo los pasos que escribiste: adivinar por el nombre podría dar un consejo equivocado.

## Cómo añadir una explicación
Escribe una fila en el archivo que toque: `[/nombre/, antes, 'paso.|paso.', respira, 'error.|error.', dónde se nota]`. Ponla **antes** de cualquier otra que también coincida. `tests/explicaciones.test.ts` avisa si un ejercicio se queda sin texto.

## 📚 Glosario de Aprendizaje
- **Expresión regular**: un patrón para buscar texto. `/remo.*polea/` significa «remo, lo que sea y después polea».
- **Datos separados del código**: los textos están en listas y una sola pantalla los pinta. Para cambiar una frase no tocas la pantalla.
- **SVG**: un dibujo hecho con instrucciones (línea, círculo…). Pesa poco y nunca se ve borroso.
- **Prueba parametrizada**: la misma prueba con muchos ejemplos, como `it.each`.
