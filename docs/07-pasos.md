# Etapa 7: pasos

## Resumen
El teléfono cuenta tus pasos aunque la app esté cerrada. También puedes escribirlos a mano.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `android/.../TelefonoPlugin.java` | Pide los pasos a Android |
| `android/.../Pasos.java`, `CuentaPasos.java` | Un segundo contador, directo del sensor |
| `nativo/telefono.ts` | El puente entre Java y TypeScript |
| `datos/pasos.ts` | Los guarda en la base de datos |
| `pantallas/Pasos.tsx` | La pantalla |

Los cuenta el sensor del teléfono. Google Play Services los guarda dentro del propio teléfono unos 10 días, sin cuenta de Google. La app los copia cada vez que la abres.

**Hay dos contadores.** Además del de Google, la app lee el sensor cada media hora y mientras la tienes abierta. Se usa el número más alto de los dos, nunca la suma.

- La app **siempre dice de dónde sale el número**: «Medidos por el teléfono» o «Escritos por ti».
- Si escribes un número, manda sobre el del teléfono ese día. Puedes volver al medido.
- Sin medición se ve «–», no 0.
- Solo cuenta **desde que lo activas** y si llevas el teléfono encima.
- Si pasas más de 9 días sin abrir la app, los más antiguos se pierden.

## Dependencias
`com.google.android.gms:play-services-fitness` y el permiso «Actividad física».

## Cómo probarlo
Solo se puede en el teléfono:
1. Pasos → «Activar contador» y acepta el permiso. Mientras esté apagado, la pantalla lo dice.
2. Camina unos minutos, espera otros pocos y vuelve a abrir la app.

## Errores comunes
- **No sube al momento**: Android entrega los pasos por grupos para ahorrar batería.
- **Dijiste que no al permiso**: actívalo en Ajustes de Android → Aplicaciones → Mi gimnasio → Permisos.

- **El contador se paró**: Android puede quitar el permiso a una app que usas poco. La pantalla Pasos lo dice y deja reactivarlo.
- **Pasos de otro día**: si el teléfono pasó mucho tiempo sin leer el sensor, la app no adivina a qué día pertenecen y no los suma.

## Mejoras posibles
Leer Health Connect para incluir los pasos de un reloj.

## 📚 Glosario de Aprendizaje
- **Sensor**: pieza que mide algo físico. El de pasos nota el movimiento al caminar.
- **Plugin**: pieza que da a la app una capacidad nueva. Como un adaptador de enchufe.
- **Código nativo**: el que habla directamente con Android (aquí, Java).
- **API**: la carta de un restaurante: qué puedes pedir y cómo, sin entrar en la cocina.
