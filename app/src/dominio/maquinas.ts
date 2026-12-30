// La guía de máquinas: qué se ajusta en cada una y qué ejercicios se hacen en ella.
// Cada marca cambia un poco, así que los textos son generales a propósito.
import { CATALOGO } from './catalogo'
import { claveDe } from './explicaciones/indice'
import type { Ejercicio, Grupo } from './tipos'

/** Un número del dibujo: dónde va y qué hay que hacer ahí. */
export type Ajuste = { x: number; y: number; titulo: string; texto: string }
export type Maquina = { id: string; nombre: string; ajustes: Ajuste[]; cuidado: string; si: RegExp }

const a = (x: number, y: number, titulo: string, texto: string): Ajuste => ({ x, y, titulo, texto })
const PASADOR = 'Mételo entero en el peso que quieras. Empieza con poco.'
const pasador = (x: number, y = 147) => a(x, y, 'Pasador del peso', PASADOR)

/** El orden importa: cada ejercicio va a la primera máquina que coincide. La clave es la de explicaciones/indice.ts. */
export const MAQUINAS: Maquina[] = [
  { id: 'multipower', nombre: 'Multipower', si: /multipower/, cuidado: 'Pon siempre los topes. Si no puedes subir, gira las muñecas y engancha la barra donde estés.', ajustes: [
    a(110, 66, 'Altura de la barra', 'Colócala donde empieza el ejercicio: hombros para la sentadilla, pecho para el press.'), a(48, 58, 'Discos y cierres', 'Pon el mismo peso en cada lado y ciérralo. La barra también pesa: pregunta cuánto en tu gimnasio.'), a(84, 140, 'Topes', 'Ponlos un poco por debajo del punto más bajo del ejercicio.'), a(136, 100, 'Ganchos', 'Gira la barra para soltarla. Al terminar, gírala al revés hasta que enganche.')] },
  { id: 'prensa', nombre: 'Prensa de piernas', si: /prensa.*#maquina/, cuidado: 'No bloquees las rodillas de golpe y pon los seguros antes de levantarte.', ajustes: [
    a(38, 104, 'Respaldo', 'Inclínalo para que la cadera no se despegue del asiento cuando bajes.'), a(146, 26, 'Discos', 'El mismo peso en cada lado. Haz la primera serie sin discos.'), a(204, 100, 'Plataforma', 'Pies al ancho de los hombros, apoyados enteros.'), a(104, 140, 'Seguros', 'Empuja, ábrelos y baja. Ciérralos al terminar.')] },
  { id: 'hack', nombre: 'Máquina hack', si: /hack.*#maquina|sentadilla tumbado en maquina/, cuidado: 'Cierra los seguros antes de salir y no despegues la espalda.', ajustes: [
    a(84, 78, 'Respaldo', 'Pega toda la espalda y la cadera.'), a(92, 20, 'Hombreras', 'Mete los hombros justo debajo, sin encogerlos.'), a(30, 156, 'Plataforma', 'Pies algo adelantados: los talones no se levantan al bajar.'), a(124, 150, 'Seguros', 'Suéltalos de pie y vuelve a ponerlos al terminar.')] },
  { id: 'polea-alta', nombre: 'Polea alta', si: /^jalon(?!.*(cruzadas|brazos rectos|#biceps)).*#(polea|maquina)/, cuidado: 'No sueltes la barra de golpe: acompáñala hasta arriba.', ajustes: [
    a(212, 128, 'Pasador del peso', PASADOR), a(40, 143, 'Asiento', 'Los pies deben apoyar planos en el suelo.'), a(124, 104, 'Rodillo', 'Que toque los muslos: evita que te levantes.'), a(18, 62, 'Barra', 'Levántate para cogerla y siéntate con ella en las manos.')] },
  { id: 'remo-polea', nombre: 'Remo en polea baja', si: /^remo(?!.*(de pie|inclinado|rodillas)).*(sentado|kayak|giro|bajo).*#polea/, cuidado: 'Para soltar el agarre, dobla las rodillas y adelántate con la espalda recta.', ajustes: [
    pasador(212), a(44, 140, 'Asiento', 'Siéntate a una distancia en la que llegues al agarre con los brazos estirados.'), a(156, 112, 'Apoyo de los pies', 'Pies firmes y rodillas un poco dobladas, nunca bloqueadas.'), a(104, 124, 'Agarre', 'Cógelo con las piernas dobladas y después siéntate recto.')] },
  { id: 'asistida', nombre: 'Dominadas y fondos con ayuda', si: /asistid.*#maquina/, cuidado: 'Baja por los escalones: si saltas de la plataforma, sube de golpe.', ajustes: [
    a(18, 100, 'Peso de ayuda', 'Aquí funciona al revés: más peso significa que cuesta menos.'), a(150, 134, 'Plataforma', 'Apoya las rodillas en el centro, una después de la otra.'), a(134, 22, 'Asas de arriba', 'Para las dominadas.'), a(176, 92, 'Barras de abajo', 'Para los fondos.')] },
  { id: 'extension-pierna', nombre: 'Extensión de pierna', si: /extension de pierna #maquina/, cuidado: 'Sube sin dar patadas y baja despacio.', ajustes: [
    pasador(54, 168), a(48, 62, 'Respaldo', 'Muévelo hasta que las rodillas queden justo en el borde del asiento.'), a(168, 116, 'Eje de giro', 'La rodilla debe quedar a su misma altura.'), a(202, 156, 'Rodillo', 'Sobre los tobillos, no sobre los pies.')] },
  { id: 'curl-pierna', nombre: 'Curl de pierna', si: /curl (femoral|de pierna).*#maquina/, cuidado: 'No levantes la cadera para ayudarte. Hay máquinas sentadas, tumbadas y de pie: se ajustan igual.', ajustes: [
    pasador(54, 168), a(144, 116, 'Banco', 'Las rodillas quedan justo fuera del borde.'), a(176, 152, 'Eje de giro', 'La rodilla debe quedar a su misma altura.'), a(204, 88, 'Rodillo', 'Justo por encima del talón.')] },
  { id: 'aductores', nombre: 'Aductores y abductores', si: /ab?duccion.*en maquina/, cuidado: 'Ciérrala o ábrela despacio antes de levantarte.', ajustes: [
    a(148, 60, 'Respaldo', 'Pega la espalda y la cadera.'), a(24, 128, 'Almohadillas', 'Por dentro de las rodillas para juntar; por fuera para separar.'), a(144, 170, 'Palanca de apertura', 'Elige hasta dónde se abre. Empieza con poca apertura.')] },
  { id: 'contractor', nombre: 'Contractor de pecho', si: /^apertura.*en maquina/, cuidado: 'No abras tanto los brazos que te tire el hombro.', ajustes: [
    a(24, 34, 'Brazos', 'Elige desde dónde empiezan. Para el hombro posterior, siéntate al revés y muévelos hacia atrás.'), a(62, 142, 'Asiento', 'Las asas deben quedar a la altura del pecho.'), a(198, 92, 'Asas', 'Agárralas con los codos un poco doblados.')] },
  { id: 'press-pecho', nombre: 'Press de pecho', si: /^press.*pecho.*en maquina/, cuidado: 'No dejes que las pesas choquen al volver.', ajustes: [
    pasador(54, 168), a(158, 154, 'Asiento', 'Súbelo o bájalo hasta que las asas queden a la mitad del pecho.'), a(108, 62, 'Respaldo', 'Pega toda la espalda.'), a(196, 64, 'Asas', 'Si hay un pedal, úsalo para acercarlas al empezar.')] },
  { id: 'press-hombro', nombre: 'Press de hombro', si: /^press (de hombro|militar).*en maquina/, cuidado: 'No bajes tanto que los hombros se te vayan hacia delante.', ajustes: [
    pasador(54, 168), a(150, 162, 'Asiento', 'Las asas deben quedar a la altura de los hombros.'), a(106, 88, 'Respaldo', 'Pega la espalda, sin arquearla.'), a(186, 42, 'Asas', 'Agárralas con las muñecas rectas.')] },
  { id: 'elevacion-lateral', nombre: 'Elevación lateral', si: /elevacion lateral en maquina/, cuidado: 'Usa poco peso: empuja con los codos, no con las manos.', ajustes: [
    a(144, 172, 'Asiento', 'Los hombros deben quedar a la altura del eje.'), a(36, 40, 'Eje de giro', 'Mira que coincida con tu hombro.'), a(184, 104, 'Almohadillas', 'Apoya en ellas la parte de fuera de los brazos.')] },
  { id: 'remo-t', nombre: 'Remo en T', si: /^remo (en t|inclinado).*en maquina/, cuidado: 'Deja la barra en su apoyo antes de soltarla.', ajustes: [
    a(182, 128, 'Discos', 'Usa discos pequeños: dan más recorrido.'), a(84, 172, 'Plataforma', 'Pies firmes, al ancho de los hombros.'), a(92, 58, 'Apoyo del pecho', 'Si lo tiene, ajústalo para que quede en la parte alta del pecho.'), a(90, 142, 'Asas', 'Elige el agarre y mantén las muñecas rectas.')] },
  { id: 'remo-maquina', nombre: 'Remo en máquina', si: /^remo.*en maquina/, cuidado: 'No despegues el pecho del apoyo para tirar.', ajustes: [
    pasador(212), a(30, 166, 'Asiento', 'Las asas deben quedar a la altura de la parte baja del pecho.'), a(124, 80, 'Apoyo del pecho', 'Acércalo o aléjalo hasta llegar a las asas con los brazos estirados.'), a(70, 94, 'Asas', 'Abiertas trabajan la espalda alta; cerradas, los lados.')] },
  { id: 'curl-maquina', nombre: 'Curl de bíceps', si: /^curl.*(biceps|predicador).*en maquina/, cuidado: 'No estires los brazos de golpe abajo.', ajustes: [
    pasador(54, 168), a(70, 126, 'Asiento', 'Las axilas deben quedar justo encima del apoyo.'), a(124, 86, 'Apoyo de los brazos', 'Pega toda la parte de atrás del brazo.'), a(174, 142, 'Eje de giro', 'El codo debe quedar a su misma altura.')] },
  { id: 'triceps-maquina', nombre: 'Tríceps y fondos', si: /(extension de triceps|fondos).*en maquina/, cuidado: 'No subas los hombros hacia las orejas al empujar.', ajustes: [
    pasador(54, 168), a(150, 162, 'Asiento', 'Ajústalo para empezar con los codos doblados en ángulo recto.'), a(106, 90, 'Respaldo', 'Pega la espalda. Si hay cinturón, úsalo con mucho peso.'), a(192, 90, 'Asas', 'Mantén los codos cerca del cuerpo.')] },
  { id: 'abdominal', nombre: 'Abdominales en máquina', si: /encogimiento.*en maquina #maquina #abdomen/, cuidado: 'Usa el abdomen, no los brazos: si tiras con las manos, baja el peso.', ajustes: [
    pasador(54, 168), a(74, 166, 'Asiento', 'El apoyo debe quedar en la parte alta del pecho.'), a(150, 76, 'Apoyo del pecho', 'Abrázalo o sujeta las asas sin tirar.'), a(178, 158, 'Rodillo de los pies', 'Mete los pies detrás, sin hacer fuerza con ellos.')] },
  { id: 'gemelos', nombre: 'Máquina de pantorrillas', si: /(talon|pantorrilla).*#maquina/, cuidado: 'Suelta el seguro solo cuando tengas bien puestos los pies.', ajustes: [
    a(186, 78, 'Discos o peso', 'Empieza con poco: el recorrido completo cuesta más.'), a(94, 84, 'Almohadilla', 'Sentado, sobre los muslos. De pie, sobre los hombros.'), a(92, 174, 'Apoyo de los pies', 'Solo la parte delantera del pie; el talón queda libre.'), a(138, 142, 'Seguro', 'Quítalo al empezar y ponlo antes de salir.')] },
  { id: 'espalda-baja', nombre: 'Extensión de espalda', si: /extension de espalda en maquina/, cuidado: 'Ve despacio y no te eches demasiado atrás.', ajustes: [
    pasador(212), a(28, 46, 'Rodillo', 'En la parte alta de la espalda, bajo los hombros.'), a(48, 142, 'Eje de giro', 'La cadera debe quedar a su misma altura.'), a(142, 138, 'Apoyo de los pies', 'Rodillas un poco dobladas.')] },
  { id: 'banco-hiper', nombre: 'Banco de hiperextensiones', si: /^hiperextension( en banco)? #/, cuidado: 'Sube solo hasta quedar recto, sin arquear la espalda.', ajustes: [
    a(156, 82, 'Almohadilla', 'Justo por debajo de la cadera: tienes que poder doblarte.'), a(92, 110, 'Altura', 'Cámbiala con este pasador.'), a(48, 134, 'Rodillos', 'Mete los talones debajo antes de inclinarte.')] },
  { id: 'cinta', nombre: 'Cinta de correr', si: /en cinta/, cuidado: 'Nunca te bajes en marcha. Si te cansas, pulsa parar.', ajustes: [
    a(140, 134, 'Pinza de seguridad', 'Engánchala a la ropa: si te caes, la cinta se para.'), a(188, 34, 'Pantalla', 'Empieza despacio. Sube antes la velocidad que la inclinación.'), a(112, 90, 'Barras', 'Para subir y bajar. Al correr, suéltalas.'), a(60, 150, 'Laterales', 'Pon ahí los pies antes de arrancar.')] },
  { id: 'eliptica', nombre: 'Elíptica', si: /eliptica/, cuidado: 'Espera a que se pare del todo antes de bajarte.', ajustes: [
    a(42, 146, 'Pedales', 'Sube primero al que está más abajo y apoya todo el pie.'), a(104, 36, 'Asas', 'Las que se mueven trabajan también los brazos.'), a(178, 60, 'Pantalla', 'Sube la resistencia, no solo la velocidad.')] },
  { id: 'bicicleta', nombre: 'Bicicleta estática', si: /bicicleta estatica/, cuidado: 'Si te molestan las rodillas, sube un poco el asiento.', ajustes: [
    a(60, 112, 'Altura del asiento', 'De pie a su lado, debe llegar a tu cadera.'), a(40, 66, 'Asiento', 'Abajo del todo, la rodilla queda un poco doblada.'), a(126, 44, 'Manillar', 'A la altura del asiento o algo más alto.'), a(120, 184, 'Pedales', 'Ajusta las correas sobre la parte ancha del pie.')] },
  { id: 'escaleras', nombre: 'Máquina de escaleras', si: /escaleras en maquina/, cuidado: 'Baja el nivel y para antes de bajarte.', ajustes: [
    a(204, 34, 'Pantalla', 'Empieza en el nivel más bajo.'), a(84, 92, 'Barandillas', 'Solo para el equilibrio: no cuelgues tu peso.'), a(64, 130, 'Escalones', 'Apoya casi todo el pie.')] },
  { id: 'esqui', nombre: 'Máquina de esquí', si: /maquina de esqui/, cuidado: 'Dobla la cadera, no la espalda.', ajustes: [
    a(152, 24, 'Resistencia', 'Empieza en un número medio. Más alto no es mejor.'), a(142, 84, 'Pantalla', 'Elige tiempo o distancia.'), a(62, 112, 'Asas', 'Cógelas con los brazos arriba y los codos algo doblados.')] },
  { id: 'poleas', nombre: 'Poleas regulables', si: /#polea/, cuidado: 'Comprueba que el carro ha encajado antes de tirar.', ajustes: [
    a(54, 28, 'Altura de la polea', 'Saca el pasador del carro, muévelo y suéltalo hasta que encaje.'), a(204, 104, 'Pasador del peso', PASADOR), a(110, 104, 'Agarre', 'Asa, cuerda, barra o tobillera: se cambia con el mosquetón.')] },
]

const guardadas = new Map<string, Maquina | undefined>()

/** La máquina de un ejercicio de la app, si se hace en alguna de la guía. */
export function maquinaDe(e: Ejercicio): Maquina | undefined {
  if (!guardadas.has(e.id)) guardadas.set(e.id, MAQUINAS.find((m) => m.si.test(claveDe(e))))
  return guardadas.get(e.id)
}

/** Los ejercicios de una máquina, con los básicos primero. */
export const ejerciciosDe = (m: Maquina): Ejercicio[] => CATALOGO.filter((e) => maquinaDe(e) === m)
export const gruposDe = (ejercicios: Ejercicio[]): Grupo[] => [...new Set(ejercicios.map((e) => e.grupo))]
