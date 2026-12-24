# Etapa 4: entrenamiento y descanso

## Resumen
La parte más importante. Anotas cada serie con un toque; el peso ya viene puesto de la última vez y el descanso empieza solo.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `dominio/entrenos.ts` | Reglas: mejor serie, récords, kilos, discos, rachas |
| `datos/entrenar.ts` | Todo lo que guarda durante un entrenamiento |
| `estado/descanso.ts` | El cronómetro del descanso |
| `estado/sonidos.ts` | Los cinco sonidos de la alarma |
| `pantallas/Entrenar.tsx` | La pantalla |
| `componentes/PantallaDescanso.tsx`, `Contador.tsx` | El descanso a pantalla completa y los botones − y + |

Recorrido: empezar → se crean las series con los pesos de la última vez → ajustas kilos o repeticiones → «Serie 1 hecha» → descanso → terminar. Al acabar un ejercicio, el descanso te lleva al siguiente.

**No se cuenta cuánto tardas en hacer el ejercicio.** Solo se mide el descanso.

**El cronómetro no cuenta segundos.** Guarda a qué hora termina y resta la hora actual. Android puede dormir la app; al volver, el tiempo sigue siendo exacto. La alarma la lleva Android (ver [13](13-alarma-y-widgets.md)), por eso suena con la pantalla apagada.

**Los récords no se guardan, se calculan.** Si corriges una serie antigua, el récord se corrige solo. Es tu serie más pesada de verdad, no una estimación. La primera vez que haces un ejercicio no cuenta como récord.

**Discos por lado:** en ejercicios con barra, (peso − barra) ÷ 2. El peso de tu barra se elige en Ajustes.

## Dependencias
`@capacitor/local-notifications`. Los sonidos son archivos de `public/sonidos`, creados con `node scripts/sonidos.mjs`.

## Cómo probarlo en el teléfono
1. Completa una serie y acepta el permiso de avisos.
2. Apaga la pantalla: al acabar el descanso debe sonar.
3. Cambia de pantalla: la franja verde muestra lo que queda.
4. Cierra la app a mitad del entrenamiento y ábrela: sigue donde estaba.
5. Repite la rutina otro día: debe mostrar lo que hiciste.

Pruebas automáticas: `tests/entrenos.test.ts` y `e2e/entrenamiento.spec.ts`.

## Errores comunes
- **El aviso no suena**: revisa en Android que «Mi gimnasio» tenga los avisos activados y que no estés en No molestar.
- **Contar con `setInterval` y restar 1**: se atrasa cuando el teléfono duerme.

## Mejoras posibles
Marcar series de calentamiento. Cambiar el volumen de la alarma desde la app.

## 📚 Glosario de Aprendizaje
- **Volumen**: peso × repeticiones, sumado. 3 series de 10 con 20 kg son 600 kg.
- **`setInterval`**: repite algo cada cierto tiempo. Es una alarma que suena una y otra vez.
- **`localStorage`**: una nota pequeña que sobrevive al cerrar la app.
- **Notificación local**: aviso que crea el propio teléfono, sin internet.
- **Dato derivado**: el que se calcula a partir de otros. Como tu edad: no se guarda, sale de la fecha de nacimiento.
