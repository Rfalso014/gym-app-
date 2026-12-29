# Recordatorios y widget con tu compañero (1.9.0)

Tu compañero enseña el músculo que toca. Hasta la 1.9.0 era un animal; ahora es una persona que cambias a tu gusto: ver [17-personaliza-tu-companero.md](17-personaliza-tu-companero.md).

## Dónde sale
- **Recordatorio:** al abrirlo se ve tu compañero moviéndose. Tiene los botones «Empezar» y «En 1 hora».
- **Widget «Rutina de hoy»:** tu compañero, lo que toca y el botón «Empezar». Si lo haces alto, también tu semana.
- **Widget «Tu compañero»:** el pequeño, con el nombre del músculo.
- **En la app:** Inicio (tócalo y se mueve), Perfil, la bienvenida y el final del entrenamiento.

Los días de descanso duerme.

## Cómo decide el músculo
Suma las series de cada grupo muscular en las rutinas del día y se queda con el que más tiene. Si empatan, gana el primero. Lo hace `musculoPrincipal` en `dominio/entrenos.ts`.

## Lo que Android permite
- La imagen del recordatorio se mueve **desde Android 12**, y solo con el aviso abierto. En Android 11 y anteriores se ve quieta.
- Los widgets no admiten animaciones: enseñan una imagen quieta.
- El texto del recordatorio ocupa una línea, porque el resto del sitio es para tu compañero.

## «Empezar» y «En 1 hora»
«Empezar» abre directamente la rutina de hoy. Si hay dos rutinas ese día, o ya entrenaste, abre Inicio para que elijas tú.
«En 1 hora» repite el aviso más tarde. Si para entonces ya entrenaste, no molesta.

## Un solo dibujo, tres usos
`dominio/figura.ts` guarda los dibujos como SVG y `tema/figura.css` los mueve. La app los usa tal cual. Android no entiende ese formato en avisos ni widgets, así que el teléfono los convierte en imágenes: ver [17-personaliza-tu-companero.md](17-personaliza-tu-companero.md). No necesita internet.

## Archivos
| Archivo | Qué hace |
|---|---|
| `dominio/figura.ts`, `tema/figura.css` | Los dibujos y cómo se mueven |
| `componentes/Figura.tsx` | Los enseña en la app |
| `dominio/recordatorios.ts` | Qué dice cada aviso y qué músculo enseña |
| `nativo/avisos.ts` ↔ `RecordatoriosPlugin.java` | El puente con Android |
| `Recordatorios.java`, `RecordatorioReceptor.java` | Ponen la alarma, muestran el aviso y atienden sus botones |
| `Retratos.java` | Guarda y encuentra la imagen de cada músculo |
| `Widgets.java`, `ResumenWidgets.java` | Los widgets |

## Cómo probarlo
1. En Perfil → Recordatorios toca «Probar este aviso», baja la barra de avisos y ábrelo.
2. Pon la hora dos minutos más tarde, en un día con rutina, y cierra la app.
3. En Perfil → Widgets añade «Tu compañero» y «Rutina de hoy».
4. Cambia a tu compañero y comprueba que cambian los widgets.

Pruebas automáticas: `tests/entrenos.test.ts`, `e2e/telefono.spec.ts`, `RecordatoriosTest.java` y `PasosYWidgetsTest.java`.

## 📚 Glosario de Aprendizaje
- **SVG:** un dibujo descrito con números y formas, no con puntos de color. Se ve nítido a cualquier tamaño.
- **WebP animado:** un archivo con varias imágenes que se pasan seguidas, como un GIF pero más ligero.
- **Fotograma:** cada una de esas imágenes. Aquí hay 10 por segundo.
- **AlarmManager:** el despertador de Android. Llama a la app a una hora aunque esté cerrada.
- **BroadcastReceiver:** la pieza que recibe esa llamada. Trabaja un instante y se apaga.
- **RemoteViews:** las instrucciones con las que otra app (tu pantalla de inicio) dibuja un widget nuestro. Solo admite piezas sencillas.
- **Fuente única:** guardar algo en un solo sitio y sacar de ahí todo lo demás, para que no haya dos versiones distintas.
