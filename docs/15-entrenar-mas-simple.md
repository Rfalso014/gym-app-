# 15 · Entrenar más simple, elegir mirando y tus avisos

## Entrenar cabe en una pantalla
| Zona | Qué hace |
|---|---|
| Arriba | «Ejercicio 1 de 4»: tócalo para ver todos y pasar a otro |
| Tira de series | Lo hecho, dónde estás y lo que falta. Toca una para abrirla |
| Serie abierta | Kilos y repeticiones, uno al lado del otro |
| ¿Cambiaste a mitad de la serie? | «Bajé el peso» y «Subí el peso» añaden la segunda parte con un toque |
| Cómo se hace, Récords, Nota | Se abren encima, sin salir del entrenamiento |
| Abajo | «Serie hecha», «Saltar serie» y «Saltar ejercicio» |

En el descanso puedes cambiar los kilos y las repeticiones de la serie que viene.

## Saltar
- **Serie:** no cuenta como pendiente ni se guarda. Tócala en la tira si cambias de idea.
- **Ejercicio, más tarde:** pasa al final de la lista.
- **Ejercicio, hoy no:** salta lo que queda. Lo que ya hiciste se guarda.

## Peso corporal
Los ejercicios sin equipo empiezan en «Peso corporal». «Con peso» añade los kilos de más.
En uno de pesas, como las zancadas, está en los tres puntos → «Hacerlo solo con el peso corporal». Las máquinas y poleas no lo ofrecen.

¿Por qué hace falta la marca `corporal`? En un ejercicio de pesas, 0 kilos significa «aún no lo he puesto». La marca dice «lo hice sin peso», y así sus repeticiones cuentan como récord.

## Elegir ejercicios
La lista los enseña de dos en dos. Tocar uno **solo lo abre**: movimiento, músculos y pasos. Abajo están «Volver» y «Elegir», uno al lado del otro. En una rutina puedes elegir varios seguidos y acabar con «Listo».

## Tonos y recordatorios
La alarma y los recordatorios tienen cada uno su tono:
- Un sonido de la app.
- **Un tono de tu teléfono**, de la lista de Android.
- **Un audio tuyo**, de menos de 20 MB. Necesita Android 10 o posterior. Se guarda una copia en la carpeta de alarmas o de notificaciones, porque quien lo hace sonar es Android. Al cambiar de tono, esa copia se borra. Con la app cerrada, la alarma se corta al minuto.

Si borras el tono del teléfono, suena el de la app: la alarma no se queda muda.

En Perfil → Recordatorios escribes un mensaje para cada rutina con días. «Probar este aviso» lo enseña al momento.

## Archivos
| Archivo | Qué hace |
|---|---|
| `componentes/TiraSeries.tsx`, `SerieAbierta.tsx` | Las series al entrenar |
| `componentes/PesoYReps.tsx` | Kilos, repeticiones y peso corporal, en toda la app |
| `componentes/HojasEntreno.tsx` | Paneles: lista, saltar y opciones |
| `componentes/ElegirEjercicio.tsx`, `ComoSeHace.tsx` | Ver y elegir |
| `componentes/ElegirTono.tsx`, `Recordatorios.tsx` | Tonos y mensajes |
| `dominio/recordatorios.ts` | Qué dice cada aviso |
| `nativo/tonos.ts` ↔ `Tonos.java`, `TonosPlugin.java` | El puente con Android |

## Cómo probarlo
1. Empieza una rutina, baja el peso a mitad de una serie y complétala.
2. Salta una serie y después el ejercicio.
3. Elige un tono en Perfil → Alarma del descanso, bloquea el teléfono y espera a que acabe un descanso.
4. En Perfil → Recordatorios escribe un mensaje y toca «Probar este aviso».

Pruebas automáticas: `tests/entrenos.test.ts`, `e2e/entrenamiento.spec.ts` y `e2e/telefono.spec.ts`.

## 📚 Glosario de Aprendizaje
- **Serie descendente (*drop set*):** bajar el peso y seguir sin descansar.
- **Canal de notificación:** el grupo al que pertenece un aviso en Android. El sonido es del canal y no se puede cambiar después, por eso cada tono crea el suyo.
- **URI:** la dirección de un archivo dentro de Android, como `content://…`. Solo vale en ese teléfono.
- **Plugin nativo:** código Java al que la app llama desde TypeScript para hacer algo que una web no puede.
- **Campo opcional:** un dato que puede faltar. `corporal` y `saltada` lo son, y por eso lo que ya tenías guardado sigue sirviendo sin migración.
- **Componente reutilizable:** `PesoYReps` se usa en cuatro sitios. Un arreglo ahí los arregla todos.
