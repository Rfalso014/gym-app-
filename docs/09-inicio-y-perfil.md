# Etapa 9: inicio, perfil y ajustes

## Resumen
Inicio junta lo importante del día. Perfil guarda tu foto, nombre, edad y compañero. Ajustes tiene el aspecto, la alarma, los recordatorios y la copia de seguridad.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `pantallas/Inicio.tsx` | Rutina de hoy, semana, último récord, pasos, peso y tus metas |
| `pantallas/Perfil.tsx` | Tus datos y los accesos |
| `pantallas/AjustesVista.tsx` | Aspecto, alarma, entrenamiento, recordatorios y copia |
| `componentes/Mensajes.tsx` | Avisos cortos y preguntas de confirmación |
| `componentes/Hoja.tsx` | El panel que sube desde abajo |
| `App.tsx` | Todas las rutas |

Los ajustes se guardan al cambiarlos; no hay botón Guardar. Si llevas dos semanas sin copia, Inicio te lo recuerda.

## Seguridad
- La app no envía tus datos a ningún servidor. Solo salen si compartes la copia.
- Las fotos se guardan sin la ubicación.
- Android no hace copia automática (`allowBackup="false"`): decides tú.
- La copia no está cifrada.
- **Guarda la carpeta `gimnasio-firma`**: sin ella no se puede actualizar la app instalada.

## Cómo probarlo
1. Pon tu nombre y tu foto: aparecen en Inicio.
2. Cambia los días por semana: cambia el «0 de 3 días» de Inicio.
3. Con un panel abierto, haz el gesto Atrás: debe cerrarse el panel, no la pantalla.

## Errores comunes
- **Dos clases de fondo en el mismo botón** (`bg-white bg-acento`): no gana la última escrita. Nos pasó con el botón de pausa, que salió blanco sobre blanco. Ahora una prueba lo vigila.
- **Doble toque**: podía guardar dos veces. El botón común ignora el segundo.

## Mejoras posibles
Copia automática a Drive.

## 📚 Glosario de Aprendizaje
- **Ruta**: la dirección de una pantalla, como `/perfil`.
- **Hook**: función de React que empieza por `use` y da algo a un componente: memoria, datos…
- **CSP**: lista de sitios de los que la app puede cargar cosas. Aquí, solo de ella misma.
- **APK**: el archivo con el que se instala una app en Android.
- **Firma**: el sello de quien hizo el APK. Android solo acepta actualizaciones con el mismo sello.
