# Etapa 10: actualizaciones desde GitHub

## Resumen
La app mira si hay una versión nueva en GitHub, la descarga y la instala encima. Tus datos se conservan.

## Cómo funciona
| Archivo | Qué hace |
|---|---|
| `version.json` | Dice cuál es la última versión |
| `MiGimnasio.apk` | La app que se descarga |
| `publicar.sh` | Prueba, compila y sube las dos cosas juntas |
| `Version.java` | Lee `version.json` y compara números |
| `Descarga.java` | Descarga el APK y cuenta el avance |
| `Instalador.java` | Comprueba el APK y se lo entrega a Android |
| `nativo/actualizaciones.ts`, `componentes/Actualizacion.tsx` | El aviso y el botón |

Recorrido: abres la app → pregunta a GitHub, como mucho una vez por hora → si hay versión nueva, sale una tarjeta en Inicio → pulsas «Descargar e instalar» → Android la instala y cierra la app → un aviso te deja abrirla.

**La primera vez** Android te pide permitir que la app instale. Después, desde Android 12, normalmente ya no pregunta. Android decide: a veces puede mostrar su ventana de confirmación.

**Durante un entrenamiento no se puede actualizar**, porque la app se cierra.

## Seguridad
- Android solo acepta una versión con **la misma firma**. Aunque alguien cambiara el archivo de GitHub, no podría instalarse encima.
- Las direcciones están escritas dentro de la app: lo que se descarga no puede cambiarlas.
- No se envía ningún dato tuyo.
- El repositorio es público: no subas copias de seguridad ni contraseñas. Si lo haces privado, el teléfono no podrá descargar.

## Publicar una versión
En Git Bash, desde la carpeta del proyecto:

```bash
./publicar.sh 1.2.0 "Qué hay de nuevo"
```

El número debe subir siempre. GitHub puede tardar unos 5 minutos en entregar el archivo nuevo.

## Cómo probarlo
1. Instala la versión actual a mano, por última vez.
2. Publica otra con un número mayor.
3. Pasados 5 minutos: Perfil → Versión → «Buscar actualizaciones».

Pruebas automáticas: `e2e/actualizacion.spec.ts` y `ActualizadorTest.java`.

## Errores comunes
- **La app «Gimnasio prueba» no busca versiones**: es otra app para Android, con otro identificador. Se actualiza instalando su APK a mano.
- **Perder la carpeta `gimnasio-firma`**: no se podrá volver a actualizar. Guarda una copia fuera de esta PC.
- **Cambiar el nombre del repositorio**: las apps ya instaladas buscan en la dirección antigua.

## Mejoras posibles
Avisar de versiones nuevas con la app cerrada.

## 📚 Glosario de Aprendizaje
- **Repositorio**: la carpeta del proyecto con su historial. Es un álbum con una foto de cada cambio.
- **Commit**: una de esas fotos, con una nota de lo que cambió.
- **Push**: enviar tus commits a GitHub.
- **Versión 1.2.3**: el primer número es un cambio grande; el segundo, algo nuevo; el tercero, una corrección.
- **Hilo**: un trabajador dentro de la app. Uno dibuja la pantalla y otro descarga, así nada se congela.
