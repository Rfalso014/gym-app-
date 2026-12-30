// Biblioteca incluida en la app. Vive en el código, no en la base de datos: así una versión nueva
// puede corregir un texto sin tocar tus datos. Los ejercicios que crees tú sí van a la base de datos.
import { ANIMACIONES, EXERCISEDB, VARIANTES } from './exercisedb'
import type { Ejercicio, Grupo } from './tipos'

type Ficha = [id: string, nombre: string, grupo: Grupo, secundarios: Grupo[], equipo: Ejercicio['equipo'], tipo: Ejercicio['tipo'], ...pasos: string[]]

const FICHAS: Ficha[] = [
  // Pecho
  ['press-banca', 'Press de banca', 'Pecho', ['Tríceps', 'Hombros'], 'Barra', 'peso', 'Túmbate con los pies firmes en el suelo y los ojos bajo la barra.', 'Junta los omóplatos y agarra la barra un poco más ancho que los hombros.', 'Baja la barra con control hasta la mitad del pecho.', 'Empuja hasta estirar los brazos sin despegar la espalda alta del banco.'],
  ['press-inclinado', 'Press inclinado', 'Pecho', ['Hombros', 'Tríceps'], 'Mancuernas', 'peso', 'Inclina el banco unos 30 grados.', 'Lleva las mancuernas a los lados del pecho, con las muñecas rectas.', 'Empuja hacia arriba hasta casi juntarlas.', 'Baja despacio hasta notar que el pecho se estira.'],
  ['aperturas-polea', 'Aperturas en polea', 'Pecho', ['Hombros'], 'Polea', 'peso', 'Coloca las poleas a la altura del pecho y da un paso al frente.', 'Mantén los codos un poco doblados todo el tiempo.', 'Junta las manos delante de ti como si abrazaras un árbol.', 'Vuelve despacio sin que las pesas choquen.'],
  ['flexiones', 'Flexiones', 'Pecho', ['Tríceps', 'Hombros', 'Abdomen'], 'Sin equipo', 'cuerpo', 'Apoya las manos algo más abiertas que los hombros.', 'Aprieta abdomen y glúteos: el cuerpo forma una línea recta.', 'Baja hasta que el pecho casi toque el suelo.', 'Empuja el suelo para subir. Si cuesta, apoya las rodillas.'],
  ['fondos', 'Fondos en paralelas', 'Pecho', ['Tríceps', 'Hombros'], 'Sin equipo', 'cuerpo', 'Sujétate con los brazos estirados y los hombros lejos de las orejas.', 'Inclina un poco el cuerpo hacia delante.', 'Baja hasta que los codos formen un ángulo recto.', 'Sube sin balancearte.'],
  // Espalda
  ['peso-muerto', 'Peso muerto', 'Espalda', ['Glúteos', 'Piernas', 'Antebrazos'], 'Barra', 'peso', 'Pon la barra sobre la mitad del pie, pegada a las piernas.', 'Agáchate llevando la cadera atrás, con la espalda recta.', 'Toma aire, tensa el abdomen y empuja el suelo con los pies.', 'Sube con la barra pegada al cuerpo y bájala por el mismo camino.'],
  ['remo-barra', 'Remo con barra', 'Espalda', ['Bíceps', 'Antebrazos'], 'Barra', 'peso', 'Inclina el tronco con la espalda recta y las rodillas algo dobladas.', 'Deja la barra colgar con los brazos estirados.', 'Tira de ella hacia el ombligo llevando los codos atrás.', 'Baja despacio sin mover el tronco.'],
  ['jalon-pecho', 'Jalón al pecho', 'Espalda', ['Bíceps'], 'Polea', 'peso', 'Ajusta el rodillo para que sujete los muslos.', 'Agarra la barra más ancho que los hombros.', 'Bájala hasta la parte alta del pecho llevando los codos al suelo.', 'Sube con control hasta estirar los brazos.'],
  ['dominadas', 'Dominadas', 'Espalda', ['Bíceps', 'Antebrazos'], 'Sin equipo', 'cuerpo', 'Cuélgate con los brazos estirados y las palmas al frente.', 'Baja los hombros antes de tirar.', 'Sube hasta pasar la barbilla sobre la barra.', 'Baja despacio hasta estirar los brazos.'],
  ['remo-mancuerna', 'Remo con mancuerna', 'Espalda', ['Bíceps'], 'Mancuernas', 'peso', 'Apoya una mano y una rodilla en el banco.', 'Mantén la espalda paralela al suelo.', 'Sube la mancuerna hacia la cadera.', 'Baja hasta estirar el brazo. Repite con el otro lado.'],
  // Hombros
  ['press-militar', 'Press militar', 'Hombros', ['Tríceps', 'Abdomen'], 'Barra', 'peso', 'De pie, sostén la barra sobre la parte alta del pecho.', 'Aprieta abdomen y glúteos para no arquear la espalda.', 'Empuja la barra por encima de la cabeza.', 'Bájala con control hasta el punto de partida.'],
  ['press-hombro', 'Press de hombro sentado', 'Hombros', ['Tríceps'], 'Mancuernas', 'peso', 'Siéntate con la espalda apoyada.', 'Sube las mancuernas a la altura de las orejas.', 'Empuja hacia arriba sin que choquen.', 'Baja despacio hasta la altura de las orejas.'],
  ['elevaciones-laterales', 'Elevaciones laterales', 'Hombros', [], 'Mancuernas', 'peso', 'De pie, con una mancuerna en cada mano a los lados.', 'Con los codos algo doblados, abre los brazos hacia los lados.', 'Para a la altura de los hombros.', 'Baja despacio, sin impulso.'],
  ['face-pull', 'Tirón a la cara', 'Hombros', ['Espalda'], 'Polea', 'peso', 'Pon la cuerda a la altura de los ojos.', 'Tira hacia la cara separando las manos.', 'Lleva los codos atrás y arriba.', 'Vuelve con control hasta estirar los brazos.'],
  // Bíceps
  ['curl-barra', 'Curl con barra', 'Bíceps', ['Antebrazos'], 'Barra', 'peso', 'De pie, agarra la barra con las palmas hacia arriba.', 'Pega los codos al cuerpo.', 'Sube la barra sin mover los codos.', 'Baja despacio hasta casi estirar los brazos.'],
  ['curl-mancuernas', 'Curl con mancuernas', 'Bíceps', ['Antebrazos'], 'Mancuernas', 'peso', 'De pie, con las palmas mirando al frente.', 'Sube las mancuernas sin balancear el cuerpo.', 'Aprieta un instante arriba.', 'Baja despacio.'],
  ['curl-martillo', 'Curl martillo', 'Bíceps', ['Antebrazos'], 'Mancuernas', 'peso', 'Sostén las mancuernas con las palmas mirándose.', 'Pega los codos al cuerpo.', 'Sube sin girar las muñecas.', 'Baja con control.'],
  ['curl-polea', 'Curl en polea', 'Bíceps', ['Antebrazos'], 'Polea', 'peso', 'Coloca la polea abajo y agarra la barra con las palmas arriba.', 'Da un paso atrás para tensar el cable.', 'Dobla los codos hasta acercar la barra a los hombros.', 'Vuelve despacio.'],
  // Tríceps
  ['extension-polea', 'Extensión de tríceps', 'Tríceps', [], 'Polea', 'peso', 'Agarra la barra o la cuerda con los codos pegados al cuerpo.', 'Empuja hacia abajo hasta estirar los brazos.', 'Aprieta un instante.', 'Sube hasta que los codos formen un ángulo recto.'],
  ['press-frances', 'Press francés', 'Tríceps', [], 'Barra', 'peso', 'Túmbate y sostén la barra con los brazos estirados sobre el pecho.', 'Dobla solo los codos para llevar la barra hacia la frente.', 'Mantén los codos apuntando al techo.', 'Estira los brazos para subir.'],
  ['press-cerrado', 'Press de banca cerrado', 'Tríceps', ['Pecho', 'Hombros'], 'Barra', 'peso', 'Túmbate y agarra la barra al ancho de los hombros.', 'Baja la barra a la parte baja del pecho con los codos pegados.', 'Empuja hasta estirar los brazos.'],
  ['fondos-banco', 'Fondos en banco', 'Tríceps', ['Pecho', 'Hombros'], 'Sin equipo', 'cuerpo', 'Apoya las manos en el borde del banco, detrás de ti.', 'Estira las piernas o dóblalas para hacerlo más fácil.', 'Baja doblando los codos hacia atrás.', 'Empuja hasta estirar los brazos.'],
  // Antebrazos
  ['curl-muneca', 'Curl de muñeca', 'Antebrazos', [], 'Mancuernas', 'peso', 'Siéntate y apoya los antebrazos en los muslos, palmas arriba.', 'Deja caer las manos hacia abajo.', 'Sube doblando solo las muñecas.', 'Baja despacio.'],
  ['curl-muneca-inverso', 'Curl de muñeca inverso', 'Antebrazos', [], 'Barra', 'peso', 'Apoya los antebrazos en los muslos, palmas abajo.', 'Sube los nudillos hacia ti.', 'Baja despacio sin soltar la barra.'],
  ['paseo-granjero', 'Paseo del granjero', 'Antebrazos', ['Hombros', 'Abdomen'], 'Mancuernas', 'tiempo', 'Sostén una mancuerna pesada en cada mano.', 'Ponte recto y baja los hombros.', 'Camina con pasos cortos sin inclinarte.', 'Apunta los segundos que aguantas.'],
  // Piernas
  ['sentadilla', 'Sentadilla', 'Piernas', ['Glúteos', 'Abdomen'], 'Barra', 'peso', 'Apoya la barra en la parte alta de la espalda.', 'Separa los pies al ancho de los hombros, con las puntas algo abiertas.', 'Baja como si te sentaras, con las rodillas siguiendo la dirección de los pies.', 'Empuja el suelo para subir, sin despegar los talones.'],
  ['prensa', 'Prensa de piernas', 'Piernas', ['Glúteos'], 'Máquina', 'peso', 'Apoya la espalda y la cadera por completo.', 'Coloca los pies en el centro de la plataforma.', 'Baja hasta que las rodillas formen un ángulo recto.', 'Empuja sin bloquear las rodillas.'],
  ['zancadas', 'Zancadas', 'Piernas', ['Glúteos'], 'Mancuernas', 'peso', 'Da un paso largo al frente.', 'Baja hasta que la rodilla de atrás casi toque el suelo.', 'Empuja con el pie de delante para volver.', 'Cuenta las repeticiones de cada pierna.'],
  ['extension-pierna', 'Extensión de pierna', 'Piernas', [], 'Máquina', 'peso', 'Ajusta el respaldo para que la rodilla coincida con el eje.', 'Estira las piernas sin levantar la cadera.', 'Aprieta un instante arriba.', 'Baja despacio.'],
  ['curl-pierna', 'Curl de pierna', 'Piernas', ['Pantorrillas'], 'Máquina', 'peso', 'Coloca el rodillo justo por encima del talón.', 'Dobla las rodillas llevando los talones hacia ti.', 'Vuelve despacio hasta casi estirar las piernas.'],
  ['peso-muerto-rumano', 'Peso muerto rumano', 'Piernas', ['Glúteos', 'Espalda'], 'Barra', 'peso', 'De pie, sostén la barra delante de los muslos.', 'Lleva la cadera atrás con las rodillas algo dobladas.', 'Baja la barra pegada a las piernas hasta notar tensión detrás del muslo.', 'Sube empujando la cadera al frente.'],
  // Glúteos
  ['hip-thrust', 'Empuje de cadera', 'Glúteos', ['Piernas'], 'Barra', 'peso', 'Apoya la espalda alta en un banco y la barra sobre la cadera.', 'Planta los pies al ancho de la cadera.', 'Sube la cadera hasta alinear hombros, cadera y rodillas.', 'Aprieta los glúteos y baja despacio.'],
  ['puente', 'Puente de glúteos', 'Glúteos', ['Piernas', 'Abdomen'], 'Sin equipo', 'cuerpo', 'Túmbate boca arriba con las rodillas dobladas.', 'Empuja con los talones y sube la cadera.', 'Aprieta los glúteos arriba.', 'Baja sin apoyar del todo.'],
  ['patada-polea', 'Patada en polea', 'Glúteos', ['Piernas'], 'Polea', 'peso', 'Sujeta la tobillera al cable de abajo.', 'Agárrate y mantén la espalda recta.', 'Lleva la pierna atrás sin arquear la espalda.', 'Vuelve despacio. Cuenta las repeticiones de cada pierna.'],
  ['swing', 'Balanceo con pesa rusa', 'Glúteos', ['Piernas', 'Espalda'], 'Pesa rusa', 'peso', 'Separa los pies y deja la pesa un paso delante.', 'Lleva la cadera atrás y balancea la pesa entre las piernas.', 'Extiende la cadera con fuerza: la pesa sube sola hasta el pecho.', 'Deja que baje y repite sin usar los brazos.'],
  // Pantorrillas
  ['talones-pie', 'Elevación de talones de pie', 'Pantorrillas', [], 'Máquina', 'peso', 'Apoya la parte delantera de los pies en el escalón.', 'Baja los talones hasta notar el estiramiento.', 'Sube todo lo que puedas.', 'Aguanta un segundo arriba.'],
  ['talones-sentado', 'Elevación de talones sentado', 'Pantorrillas', [], 'Máquina', 'peso', 'Siéntate con la almohadilla sobre los muslos.', 'Baja los talones despacio.', 'Sube lo más alto posible.'],
  ['talones-libre', 'Elevación de talones sin peso', 'Pantorrillas', [], 'Sin equipo', 'cuerpo', 'Ponte de pie junto a una pared.', 'Sube sobre las puntas de los pies.', 'Baja despacio. Hazlo con un pie si te resulta fácil.'],
  // Abdomen
  ['plancha', 'Plancha', 'Abdomen', ['Hombros', 'Glúteos'], 'Sin equipo', 'tiempo', 'Apoya los antebrazos con los codos bajo los hombros.', 'Forma una línea recta de la cabeza a los talones.', 'Aprieta abdomen y glúteos, y respira.', 'Para cuando la cadera empiece a caer.'],
  ['plancha-lateral', 'Plancha lateral', 'Abdomen', ['Hombros'], 'Sin equipo', 'tiempo', 'Apoya un antebrazo y el borde del pie.', 'Sube la cadera hasta alinear el cuerpo.', 'Aguanta y cambia de lado.'],
  ['crunch', 'Encogimientos', 'Abdomen', [], 'Sin equipo', 'cuerpo', 'Túmbate con las rodillas dobladas.', 'Despega los hombros del suelo sin tirar del cuello.', 'Suelta el aire al subir.', 'Baja despacio.'],
  ['elevacion-piernas', 'Elevación de piernas', 'Abdomen', [], 'Sin equipo', 'cuerpo', 'Túmbate con las manos bajo la cadera.', 'Sube las piernas juntas hasta la vertical.', 'Baja sin que la espalda se despegue del suelo.'],
  ['crunch-polea', 'Encogimiento en polea', 'Abdomen', [], 'Polea', 'peso', 'Arrodíllate frente a la polea alta con la cuerda junto a la cabeza.', 'Dobla el tronco llevando los codos hacia los muslos.', 'Vuelve despacio sin sentarte.'],
]

const PREFIJO = 'edb-'

/** Primero los nuestros, con instrucciones en español; después los de ExerciseDB. */
export const CATALOGO: Ejercicio[] = [
  ...FICHAS.map(([id, nombre, grupo, secundarios, equipo, tipo, ...instrucciones]) => ({ id, nombre, grupo, secundarios, equipo, tipo, instrucciones })),
  ...EXERCISEDB.map(([codigo, nombre, grupo, secundarios, equipo, tipo]) => ({ id: PREFIJO + codigo, nombre, grupo, secundarios, equipo, tipo, instrucciones: [] })),
]

/** Código de la animación en ExerciseDB. Los ejercicios que creas tú no tienen. */
export const animacionDe = (id: string): string | undefined => (id.startsWith(PREFIJO) ? id.slice(PREFIJO.length) : ANIMACIONES[id])
export const esVariante = (id: string) => VARIANTES.has(id)

/** Quita tildes y mayúsculas: «Tríceps» y «triceps» se consideran iguales al buscar. */
export const normalizar = (t: string) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim()

const ORDEN = new Intl.Collator('es')
const basico = (e: Ejercicio) => (e.id.startsWith(PREFIJO) ? 1 : 0)

/** Los básicos y los tuyos salen primero: entre más de mil, son los que más se buscan. */
export function filtrar(lista: Ejercicio[], busqueda: string, grupo: Grupo | null, equipo: Ejercicio['equipo'] | null = null): Ejercicio[] {
  const palabras = normalizar(busqueda).split(/\s+/)
  return lista
    .filter((e) => (!grupo || e.grupo === grupo) && (!equipo || e.equipo === equipo) && palabras.every((p) => normalizar(e.nombre).includes(p)))
    .sort((a, b) => basico(a) - basico(b) || ORDEN.compare(a.nombre, b.nombre))
}

/** Búsqueda de YouTube para un ejercicio. Lo que va entre paréntesis es una nota nuestra y estorba al buscar. */
export const busquedaDeVideos = (nombre: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`cómo hacer ${nombre.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase()} técnica gimnasio`)}`
