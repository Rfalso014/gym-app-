# Etapa 13: alarma fuera de la app y widgets

## Resumen
El descanso se ve y suena aunque salgas de la app o apagues la pantalla. Y hay tres widgets para la pantalla de inicio.

## Cómo funciona
| Archivo (en `android/.../movil/`) | Qué hace |
|---|---|
| `AlarmaDescanso.java` | Programa la alarma y crea los dos avisos |
| `CuentaServicio.java` | Baja la barra del descanso cada segundo, también con el teléfono bloqueado |
| `AlarmaReceptor.java` | Recibe la hora de fin y los botones «+15 s» y «Saltar» |
| `AlarmaActivity.java` | La pantalla que aparece con el teléfono bloqueado |
| `Widgets.java` | Dibuja los tres widgets |
| `ResumenWidgets.java` | Decide qué texto toca hoy |

En la app: `nativo/avisos.ts`, `nativo/widgets.ts` y `dominio/widgets.ts`.

- **Mientras descansas** hay un aviso con la cuenta atrás y una barra que baja. Se ve con el teléfono bloqueado.
- **La barra la mueve un servicio** que solo vive durante el descanso. Con la pantalla apagada casi no trabaja; al encenderla se pone al día. Si Android no lo deja arrancar, queda el aviso con los números.
- **En Android 16** el aviso usa el formato de «actualización en directo»: puede salir destacado y con el tiempo arriba, junto a la hora.
- **Al acabar**, si la app está a la vista suena ella. Si no, suena Android con tu sonido y el volumen de las alarmas, aunque el teléfono esté en silencio.
- **Con el teléfono bloqueado** solo se ve el ejercicio que toca. Para entrar en la app hay que desbloquear.
- **Los widgets no leen la base de datos**: la app les deja un resumen con toda la semana. Por eso cambian de día aunque no la abras. Android los repasa cada media hora.
- **Colores**: siguen el modo claro u oscuro del teléfono, no el que eliges en la app.

## Si cambias un sonido o a tu compañero de fábrica
```powershell
node scripts/sonidos.mjs
```
```powershell
node --import ./scripts/ts.mjs scripts/figura.mjs
```

## Cómo probarlo en el teléfono
1. Completa una serie y bloquea el teléfono. Enciende la pantalla: debe verse la barra bajando. Al acabar debe encenderse y sonar.
2. Baja los avisos durante el descanso y pulsa «+15 s»: la app debe marcar lo mismo.
3. Cambia el sonido en Ajustes y repite el paso 1.
4. Perfil → Widgets: toca uno para añadirlo.

Pruebas automáticas: `PasosYWidgetsTest.java` y `e2e/telefono.spec.ts`.

## Errores comunes
- **La barra no se ve con el teléfono bloqueado**: revisa en los ajustes de Android que la pantalla de bloqueo muestre los avisos, y que «Cuenta atrás del descanso» no esté silenciada.
- **Reutilizar un canal silencioso**: Android recuerda la importancia con la que se creó. Por eso la 1.4.0 usa un canal nuevo y borra el de la 1.3.0.
- **Suena pero no se enciende la pantalla**: en Android 14 o posterior ese permiso se puede quitar. Ajustes lo dice y lleva al sitio.
- **Cambiar el sonido de un canal de avisos**: Android no lo permite. Hay que crear otro canal y borrar el anterior.
- **Algunas marcas cierran las apps para ahorrar batería**: pon «Mi gimnasio» sin restricciones de batería.

## 📚 Glosario de Aprendizaje
- **Widget**: un trozo de la app en la pantalla de inicio. Es una foto que se renueva, no la app abierta.
- **Canal de avisos**: un grupo de avisos con su sonido. Es como un timbre distinto para cada puerta.
- **Servicio en primer plano**: código que sigue trabajando al salir de la app, a cambio de mostrar siempre un aviso. Como un repartidor con chaleco: puede entrar, pero se le ve.
- **Receptor**: código que Android despierta cuando pasa algo, aunque la app esté cerrada.

> Desde la 1.8.0 hay cambios en esta parte: saltar series, peso corporal, tonos propios y mensajes de los recordatorios. Están en [15 · Entrenar más simple](15-entrenar-mas-simple.md).

> Desde la 1.9.0 los recordatorios y los widgets llevan a tu compañero: [16 · Recordatorios y widget](16-recordatorios-y-widget.md).
