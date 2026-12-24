# Etapa 1: la base

## Qué hay ahora

Una app Android que se instala y se abre sin internet, con varias pantallas conectadas.
Todavía no guarda datos: donde no hay información se ve «–» o un mensaje, nunca un número inventado.

El calendario ya funciona de verdad: cambia de mes, respeta los años bisiestos y deja elegir un día.

## Cómo está organizado

| Carpeta o archivo | Qué hace |
|---|---|
| `app/src/dominio/fechas.ts` | Reglas de fechas. No sabe nada de pantallas, por eso se prueba sola |
| `app/src/tema/tema.css` | Colores (claros y oscuros), letra y animaciones. Cambias un color aquí y cambia en toda la app |
| `app/src/componentes/` | Piezas que se repiten: marco de pantalla, barra inferior, anillo, mensaje de vacío |
| `app/src/pantallas/` | Una pantalla por archivo |
| `app/src/nativo/botonAtras.ts` | Conecta el gesto Atrás de Android con la app |
| `app/src/App.tsx` | Dice qué pantalla corresponde a cada dirección |
| `app/android/` | Proyecto Android: icono, permisos y versión |
| `app/tests/` y `app/e2e/` | Pruebas de las reglas y pruebas tocando la app |

Orden recomendado para leer el código: `App.tsx` → `Inicio.tsx` → `Pantalla.tsx` → `fechas.ts`.

## Bibliotecas

| Biblioteca | Por qué |
|---|---|
| React y TypeScript | Construir pantallas con piezas; TypeScript avisa de errores antes de ejecutar |
| React Router | Cambiar de pantalla y que Atrás funcione |
| Tailwind | Estilos escritos junto a cada elemento |
| Lucide | Iconos con un mismo estilo |
| Outfit | La letra de la app, incluida dentro del APK |
| Capacitor | Convertir la web en APK |

Dexie y Zod se añadieron en la etapa 2. Recharts no hizo falta: la gráfica es un componente propio (etapa 6).

## Cómo probarla

En la PC, desde la carpeta `app`:

```powershell
npm run dev
```

Abre `http://localhost:5180`, pulsa F12 y elige la vista de teléfono.

```powershell
npm test
```

```powershell
npm run e2e
```

El primero comprueba las reglas; el segundo abre la app y la toca como lo harías tú.

En el teléfono, comprueba:

1. Se instala y aparece el icono de la app.
2. Los cinco botones de abajo abren su pantalla.
3. En Rutinas → Ejercicios, el gesto Atrás vuelve a Rutinas; otra vez, a Inicio; otra vez, sale.
4. La hora y la batería se leen bien y no tapan el título.
5. Se abre también en modo avión.

## Crear el APK

En Git Bash, desde `app`:

```bash
source ~/herramientas-android/entorno.sh
npm run build && npx cap sync android
cd android && ./gradlew assembleRelease
```

El resultado queda en `app/android/app/build/outputs/apk/release/app-release.apk`.
Para una versión nueva, sube antes `version` en `app/package.json`.

Para probar sin tocar la app que ya usas, compila `./gradlew assembleDebug`. Crea «Gimnasio prueba», que se instala al lado y tiene sus propios datos (`apk/debug/app-debug.apk`).

**Guarda una copia de `gimnasio-firma` en un lugar seguro y no la compartas.**
Android solo acepta actualizaciones con la misma firma. Si se pierde, habría que desinstalar, y eso borra los datos.

## Errores comunes

| Qué pasa | Por qué |
|---|---|
| El teléfono muestra la versión anterior | Faltó `npx cap sync android` antes de compilar |
| «App no instalada» | Otra firma, o una `version` menor que la instalada |
| `Unable to establish loopback connection` | Falta cargar `entorno.sh` en esa terminal |
| Una tarjeta aparece aplastada | Dentro de una columna flexible, los elementos se encogen si no llevan `shrink-0` |

## Posibles mejoras

- Copia de seguridad: se decide en la etapa 2, antes de guardar datos de verdad.
- Fotos propias en lugar del dibujo de la mancuerna.

## 📚 Glosario de Aprendizaje

**Componente.** Una pieza de Lego de la pantalla. `EstadoVacio` se escribe una vez y se usa en cuatro pantallas con distinto texto.

**Props.** Las instrucciones que le das a esa pieza. En `<Pantalla titulo="Perfil">`, `titulo` es una prop.

**Estado (`useState`).** La memoria de un componente. El calendario recuerda qué mes estás viendo; al cambiarlo, React vuelve a dibujarlo.

**Efecto (`useEffect`).** Algo que se hace fuera de la pantalla, como escuchar el botón Atrás. Devuelve una función de limpieza, igual que apagas la luz al salir de un cuarto.

**Función pura.** Una calculadora: con los mismos números da siempre lo mismo y no toca nada más. Por eso `fechas.ts` es fácil de probar.

**Ruta.** La dirección de una pantalla, como `/calendario`. Es el número de habitación en un hotel.

**Prueba automática.** Una lista de comprobación que la computadora repasa en segundos, para que arreglar una cosa no rompa otra.

**Firma del APK.** Tu sello personal. Android lo mira para saber que la actualización viene de la misma persona.
