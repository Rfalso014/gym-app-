# Mi gimnasio

App Android para registrar entrenamientos: rutinas, series, descansos, progreso, medidas y pasos. Los datos se quedan en el teléfono.

## Instalar

Descarga [MiGimnasio.apk](https://github.com/Rfalso014/gym-app-/raw/main/MiGimnasio.apk) en el teléfono y ábrelo. Solo hace falta la primera vez: después la app se actualiza sola desde aquí.

## Desarrollo

```bash
cd app
npm install
npm run dev
```

`npm test` comprueba las reglas y `npm run e2e` prueba la app como si la tocaras.

Para publicar una versión: `./publicar.sh 1.2.0 "Qué hay de nuevo"`.

La explicación de cada parte está en [docs](docs).

## Créditos

Animaciones y datos de ejercicios: [ExerciseDB, de AscendAPI](https://ascendapi.com). Su versión gratis es solo para uso personal. Las animaciones no están en este repositorio: las descarga cada teléfono.
