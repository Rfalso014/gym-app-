# Etapa 13: alarma fuera de la app y widgets

## Resumen
El descanso se ve y suena aunque salgas de la app o apagues la pantalla. Y hay tres widgets para la pantalla de inicio.

## Cómo funciona
| Archivo (en `android/.../movil/`) | Qué hace |
|---|---|
| `AlarmaDescanso.java` | Programa la alarma y crea los dos avisos |
| `AlarmaReceptor.java` | Recibe la hora de fin y los botones «+15 s» y «Saltar» |
| `AlarmaActivity.java` | La pantalla que aparece con el teléfono bloqueado |
| `Widgets.java` | Dibuja los tres widgets |
| `ResumenWidgets.java` | Decide qué texto toca hoy |

En la app: `nativo/avisos.ts`, `nativo/widgets.ts` y `dominio/widgets.ts`.

- **Mientras descansas** hay un aviso con la cuenta atrás. Los números los mueve Android, no la app.
- **Al acabar**, si la app está a la vista suena ella. Si no, suena Android con tu sonido y el volumen de las alarmas, aunque el teléfono esté en silencio.
- **Con el teléfono bloqueado** solo se ve el ejercicio que toca. Para entrar en la app hay que desbloquear.
- **Los widgets no leen la base de datos**: la app les deja un resumen con toda la semana. Por eso cambian de día aunque no la abras. Android los repasa cada media hora.
- **Colores**: siguen el modo claro u oscuro del teléfono, no el que eliges en la app.

## Si cambias un sonido o un animal
```powershell
node scripts/sonidos.mjs
```
```powershell
node scripts/animales.mjs
```

## Cómo probarlo en el teléfono
1. Completa una serie y apaga la pantalla: al acabar debe encenderse y sonar.
2. Baja los avisos durante el descanso y pulsa «+15 s»: la app debe marcar lo mismo.
3. Cambia el sonido en Ajustes y repite el paso 1.
4. Ajustes → Widgets: toca uno para añadirlo.

Pruebas automáticas: `PasosYWidgetsTest.java` y `e2e/telefono.spec.ts`.

## Errores comunes
- **Suena pero no se enciende la pantalla**: en Android 14 o posterior ese permiso se puede quitar. Ajustes lo dice y lleva al sitio.
- **Cambiar el sonido de un canal de avisos**: Android no lo permite. Hay que crear otro canal y borrar el anterior.
- **Algunas marcas cierran las apps para ahorrar batería**: pon «Mi gimnasio» sin restricciones de batería.

## 📚 Glosario de Aprendizaje
- **Widget**: un trozo de la app en la pantalla de inicio. Es una foto que se renueva, no la app abierta.
- **Canal de avisos**: un grupo de avisos con su sonido. Es como un timbre distinto para cada puerta.
- **Receptor**: código que Android despierta cuando pasa algo, aunque la app esté cerrada.
