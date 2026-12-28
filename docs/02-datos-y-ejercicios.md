# Etapa 2: datos, ejercicios y copia de seguridad

## Resumen
La app guarda sus datos en el teléfono. Trae 43 ejercicios básicos con instrucciones en español y 1.242 más de ExerciseDB (ver [11](11-animaciones.md)), y puedes crear los tuyos.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `dominio/tipos.ts` | La forma de cada dato. De aquí salen los tipos y las comprobaciones |
| `dominio/catalogo.ts` | Los ejercicios incluidos y el buscador |
| `datos/bd.ts` | Las tablas de la base de datos |
| `datos/usar.ts` | Lleva los datos a las pantallas y las actualiza solas |
| `datos/imagenes.ts` | Reduce las fotos y les quita la ubicación |
| `datos/copia.ts` | Crea y restaura la copia |
| `componentes/MapaMuscular.tsx` | El dibujo del cuerpo |

**¿Por qué los ejercicios incluidos no están en la base de datos?** Porque así una versión nueva puede corregirlos sin tocar tus datos.

**¿Por qué sigue el mapa de músculos?** Es nuestro, no pesa y funciona sin conexión. Se ve mientras la animación no está descargada. También puedes poner tu propia foto, y un enlace de video en los ejercicios que crees.

**La copia** es un archivo JSON con todo. No tiene contraseña: guárdalo en un sitio privado. Al restaurar se comprueba primero; si está dañado, no se cambia nada.

## Dependencias
`dexie`, `dexie-react-hooks`, `zod`, `@capacitor/filesystem`, `@capacitor/share`.

## Cómo probarlo
1. Busca «triceps» sin tilde: debe salir.
2. Crea un ejercicio con foto y búscalo.
3. En Perfil → Copia de seguridad, guarda una copia, cambia algo y restáurala.

Pruebas automáticas: `tests/datos.test.ts`.

## Errores comunes
- **Cambiar `version(1)` en `bd.ts`.** Para añadir índices se crea `version(2)`; si modificas la primera, la app instalada falla.
- **Desinstalar la app.** Borra los datos. Para actualizar, instala el APK encima.

## Mejoras posibles
Copia con contraseña. Editar los ejercicios incluidos.

## 📚 Glosario de Aprendizaje
- **IndexedDB**: base de datos que ya viene en el navegador. Es un archivador dentro del teléfono.
- **Dexie**: una forma más cómoda de usar IndexedDB. El archivador es el mismo; Dexie es quien te busca la carpeta.
- **Índice**: lista ordenada para encontrar rápido. Como el índice de un libro: evita leer todas las páginas.
- **Transacción**: varios cambios que se hacen todos o ninguno. Como pagar y recibir el producto: si falla una parte, se cancela todo.
- **Validar**: comprobar que un dato tiene sentido antes de usarlo. Es el portero que mira la entrada.
- **Blob**: un archivo (aquí, una foto) guardado como dato.
- **JSON**: texto con una estructura que entienden los programas. Ejemplo: `{ "peso": 80 }`.
