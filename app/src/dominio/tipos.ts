// La forma de cada dato que guarda la app. Zod hace dos trabajos con una sola definición:
// comprueba los datos al restaurar una copia y crea los tipos de TypeScript.
import { z } from 'zod'

// Zod puede generar código sobre la marcha para ir más rápido. La política de seguridad de la app lo prohíbe, así que se apaga.
z.config({ jitless: true })

export const GRUPOS = ['Pecho', 'Espalda', 'Hombros', 'Bíceps', 'Tríceps', 'Antebrazos', 'Piernas', 'Glúteos', 'Pantorrillas', 'Abdomen', 'Cardio'] as const
export const EQUIPOS = ['Barra', 'Mancuernas', 'Polea', 'Máquina', 'Banda', 'Pesa rusa', 'Balón', 'Otro', 'Sin equipo'] as const

const id = z.string().min(1).max(80)
const texto = z.string().max(2000)
const fecha = z.number().int().nonnegative() // milisegundos desde 1970, como Date.now()
/** Día sin hora: «2026-12-23» */
const dia = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const kilos = z.number().min(0).max(1000)
/** Un ejercicio de pesas hecho sin peso, solo con tu cuerpo. Sin esta marca, 0 kilos significa «aún no lo he puesto». */
const corporal = z.boolean().optional()

export const esquemaEjercicio = z.object({
  id,
  nombre: z.string().trim().min(2).max(60),
  grupo: z.enum(GRUPOS),
  secundarios: z.array(z.enum(GRUPOS)),
  equipo: z.enum(EQUIPOS),
  /** peso: kilos y repeticiones · cuerpo: repeticiones (kilos si añades lastre) · tiempo: segundos */
  tipo: z.enum(['peso', 'cuerpo', 'tiempo']),
  instrucciones: z.array(texto),
  video: z.string().max(500).optional(),
})
export type Ejercicio = z.infer<typeof esquemaEjercicio>
export type Grupo = (typeof GRUPOS)[number]

export const esquemaEjercicioDeRutina = z.object({
  ejercicioId: id,
  series: z.number().int().min(1).max(20),
  reps: z.number().int().min(1).max(3600), // segundos si el ejercicio es de tiempo
  peso: kilos,
  corporal,
  descanso: z.number().int().min(0).max(900),
})
export type EjercicioDeRutina = z.infer<typeof esquemaEjercicioDeRutina>

export const esquemaRutina = z.object({
  id,
  nombre: z.string().trim().min(1).max(60),
  dias: z.array(z.number().int().min(0).max(6)), // lunes = 0
  ejercicios: z.array(esquemaEjercicioDeRutina),
  /** Lo que dice el recordatorio los días de esta rutina. Vacío = el mensaje normal */
  aviso: z.string().max(200).optional(),
})
export type Rutina = z.infer<typeof esquemaRutina>

export const esquemaSesion = z.object({
  id,
  rutinaId: id.optional(),
  nombre: z.string().max(60),
  inicio: fecha,
  /** Sin fin = entrenamiento en curso */
  fin: fecha.optional(),
  ejercicios: z.array(z.object({ ejercicioId: id, descanso: z.number().int().min(0).max(900), nota: texto })),
})
export type Sesion = z.infer<typeof esquemaSesion>

export const esquemaSerie = z.object({
  id,
  sesionId: id,
  ejercicioId: id,
  numero: z.number().int().min(1),
  peso: kilos,
  reps: z.number().int().min(0).max(3600),
  /** Si cambiaste de peso a mitad de la serie: lo que hiciste después, en orden */
  cambios: z.array(z.object({ peso: kilos, reps: z.number().int().min(0).max(3600) })).max(5).optional(),
  /** Peso que traía al empezar. Las series que traían el mismo cambian juntas. */
  plan: kilos.optional(),
  objetivo: z.number().int().min(0).max(3600), // se copia de la rutina: cambiarla no altera el historial
  hecha: z.boolean(),
  corporal,
  /** Decidiste no hacerla. No cuenta como pendiente y no se guarda al terminar. */
  saltada: z.boolean().optional(),
  fecha,
})
export type Serie = z.infer<typeof esquemaSerie>
export type Parte = Pick<Serie, 'peso' | 'reps' | 'corporal'>

/** Lo más que levantaste una sola vez (1RM). Va aparte de las series: es una prueba, no el entreno de cada día. */
export const esquemaMaximo = z.object({ id, ejercicioId: id, peso: z.number().positive().max(1000), fecha })
export type Maximo = z.infer<typeof esquemaMaximo>

export const CAMPOS_MEDIDA = [
  ['pecho', 'Pecho'], ['cintura', 'Cintura'], ['cadera', 'Cadera'], ['brazo', 'Brazo'], ['muslo', 'Muslo'], ['pantorrilla', 'Pantorrilla'],
] as const
const cm = z.number().min(10).max(300).optional()
export const esquemaMedida = z.object({
  id, fecha, peso: z.number().min(20).max(400).optional(), altura: z.number().min(80).max(250).optional(),
  pecho: cm, cintura: cm, cadera: cm, brazo: cm, muslo: cm, pantorrilla: cm,
})
export type Medida = z.infer<typeof esquemaMedida>
export type CampoMedida = (typeof CAMPOS_MEDIDA)[number][0]

export const esquemaPasos = z.object({
  dia,
  sensor: z.number().int().min(0).optional(),
  /** Lo que escribes tú. Si existe, manda sobre el sensor. */
  manual: z.number().int().min(0).max(200000).optional(),
})
export type Pasos = z.infer<typeof esquemaPasos>

export const TIPOS_OBJETIVO = ['fuerza', 'peso', 'medida', 'volumen', 'frecuencia', 'pasos'] as const
export const esquemaObjetivo = z.object({
  id,
  tipo: z.enum(TIPOS_OBJETIVO),
  ejercicioId: id.optional(), // solo en «fuerza»
  medida: z.enum(CAMPOS_MEDIDA.map(([c]) => c)).optional(), // solo en «medida»
  inicio: z.number().min(0),
  meta: z.number().positive(),
  creado: fecha,
  logrado: fecha.optional(),
})
export type Objetivo = z.infer<typeof esquemaObjetivo>

// Lo que se puede cambiar de tu compañero. El color de cada nombre está en dominio/companero.ts.
export const FIGURAS = ['Hombre', 'Mujer'] as const
export const PIELES = ['Muy clara', 'Clara', 'Trigueña', 'Morena', 'Oscura', 'Muy oscura'] as const
export const PEINADOS = ['Corto', 'Puntas', 'Tupé', 'Rizado', 'Afro', 'Cresta', 'Rapado', 'Calvo', 'Melena', 'Media melena', 'Coleta', 'Dos coletas', 'Moños'] as const
export const PELOS = ['Negro', 'Castaño', 'Rubio', 'Pelirrojo', 'Blanco', 'Azul', 'Morado', 'Rosa', 'Turquesa'] as const
export const BARBAS = ['Nada', 'Bigote', 'Perilla', 'Corta', 'Larga'] as const
export const OJOS = ['Cuadrados', 'Redondos', 'Grandes', 'Rayita'] as const
export const CEJAS = ['Nada', 'Rectas', 'Gruesas', 'Decididas'] as const
export const BOCAS = ['Seria', 'Sonrisa', 'Dientes', 'De lado'] as const
export const NARICES = ['Nada', 'Cuadrada', 'Larga'] as const
export const MARCAS = ['Nada', 'Mejillas', 'Pecas', 'Tirita', 'Cicatriz'] as const
/** La cara que pone al apretar */
export const GESTOS = ['Esfuerzo', 'Tranquilo'] as const
export const CARAS = ['Nada', 'Gafas de sol', 'Gafas', 'Antifaz', 'Máscara'] as const
export const CABEZAS = ['Nada', 'Cinta', 'Gorra', 'Gorro', 'Capucha', 'Auriculares', 'Corona'] as const
export const CUELLOS = ['Nada', 'Cadena', 'Medalla'] as const
export const ROPA_ARRIBA = ['Sin camiseta', 'Tirantes', 'Camiseta', 'Sudadera'] as const
export const DIBUJOS = ['Liso', 'Franja', 'Estrella', 'Rayo', 'Corazón', 'Número'] as const
export const ROPA_ABAJO = ['Corto', 'Largo', 'Falda'] as const
export const TINTES = ['Verde', 'Turquesa', 'Azul', 'Morado', 'Rosa', 'Rojo', 'Naranja', 'Amarillo', 'Negro', 'Blanco'] as const
/** Tu complexión: qué le pasa a tu compañero si dejas de entrenar (dominio/cuerpo.ts) */
export const COMPLEXIONES = ['Delgada', 'Media', 'Ancha'] as const
export type Complexion = (typeof COMPLEXIONES)[number]

export const esquemaCompanero = z.object({
  nombre: z.string().max(20).default(''),
  figura: z.enum(FIGURAS).default('Hombre'),
  piel: z.enum(PIELES).default('Clara'),
  peinado: z.enum(PEINADOS).default('Puntas'),
  pelo: z.enum(PELOS).default('Castaño'),
  barba: z.enum(BARBAS).default('Nada'),
  ojos: z.enum(OJOS).default('Cuadrados'),
  pestanas: z.boolean().default(false),
  cejas: z.enum(CEJAS).default('Nada'),
  nariz: z.enum(NARICES).default('Nada'),
  boca: z.enum(BOCAS).default('Seria'),
  marca: z.enum(MARCAS).default('Nada'),
  gesto: z.enum(GESTOS).default('Esfuerzo'),
  cara: z.enum(CARAS).default('Nada'),
  cabeza: z.enum(CABEZAS).default('Nada'),
  cuello: z.enum(CUELLOS).default('Nada'),
  /** Sin camiseta, la mujer lleva un top deportivo */
  arriba: z.enum(ROPA_ARRIBA).default('Tirantes'),
  dibujo: z.enum(DIBUJOS).default('Rayo'),
  abajo: z.enum(ROPA_ABAJO).default('Corto'),
  colorArriba: z.enum(TINTES).default('Azul'),
  colorDibujo: z.enum(TINTES).default('Amarillo'),
  colorAbajo: z.enum(TINTES).default('Negro'),
  colorCalcetines: z.enum(TINTES).default('Blanco'),
  colorZapatillas: z.enum(TINTES).default('Rojo'),
  /** Muñequeras, guantes, gorros, auriculares, máscara y capa */
  colorExtras: z.enum(TINTES).default('Rojo'),
  munequeras: z.boolean().default(true),
  guantes: z.boolean().default(false),
  cinturon: z.boolean().default(false),
  capa: z.boolean().default(false),
})
export type Companero = z.infer<typeof esquemaCompanero>
export const COMPANERO_INICIAL: Companero = esquemaCompanero.parse({})
/** Cada sonido es un archivo de public/sonidos con el mismo nombre en minúsculas. */
export const SONIDOS = ['Campana', 'Silbato', 'Digital', 'Gong', 'Suave'] as const
export type Sonido = (typeof SONIDOS)[number]
/** Un tono de tu teléfono, o un audio tuyo. Solo existe en este teléfono: no sirve en otro. */
const esquemaTono = z.object({ uri: z.string().startsWith('content://').max(1000), nombre: z.string().max(120), origen: z.enum(['telefono', 'audio']) })
export type Tono = z.infer<typeof esquemaTono>
/** «Normal» = como suenan los demás avisos de tu teléfono */
export const SONIDOS_AVISO = ['Normal', ...SONIDOS] as const
export type SonidoAviso = (typeof SONIDOS_AVISO)[number]

// Los ajustes añadidos después de la primera versión llevan `default`: así una copia antigua se puede restaurar.
export const esquemaAjustes = z.object({
  id: z.literal('ajustes'),
  nombre: z.string().max(40),
  nacimiento: dia.optional(),
  proposito: z.string().max(200),
  metaSemanal: z.number().int().min(1).max(7),
  metaPasos: z.number().int().min(500).max(100000),
  barra: z.number().min(0).max(50),
  descanso: z.number().int().min(10).max(900),
  sonido: z.boolean(),
  vibracion: z.boolean(),
  pantallaEncendida: z.boolean(),
  recordatorios: z.boolean(),
  horaRecordatorio: z.string().regex(/^\d{2}:\d{2}$/),
  sensorPasos: z.boolean(),
  ultimaCopia: fecha.optional(),
  tema: z.enum(['sistema', 'claro', 'oscuro']).default('sistema'),
  /** Color de la app: de 0 a 359, una vuelta por todos los colores */
  tono: z.number().int().min(0).max(359).default(158),
  tarjetas: z.enum(['suaves', 'vivas']).default('suaves'),
  /** Cómo es la persona que te acompaña */
  companero: esquemaCompanero.default(COMPANERO_INICIAL),
  /** Sin valor: aún no se ha preguntado */
  complexion: z.enum(COMPLEXIONES).optional(),
  /** Si pasas meses sin entrenar, tu compañero pierde forma */
  pierdeForma: z.boolean().default(true),
  /** El día que lo volviste a encender: lo de antes no cuenta */
  formaDesde: dia.optional(),
  sonidoAlarma: z.enum(SONIDOS).default('Campana'),
  /** Si hay tono, manda sobre el sonido */
  tonoAlarma: esquemaTono.optional(),
  sonidoRecordatorio: z.enum(SONIDOS_AVISO).default('Normal'),
  tonoRecordatorio: esquemaTono.optional(),
  /** Ya se vio la bienvenida */
  bienvenida: z.boolean().default(false),
})
export type Ajustes = z.infer<typeof esquemaAjustes>

export const AJUSTES_INICIALES: Ajustes = {
  id: 'ajustes', nombre: '', proposito: '', metaSemanal: 3, metaPasos: 8000, barra: 20, descanso: 90, sonido: true, vibracion: true,
  pantallaEncendida: true, recordatorios: false, horaRecordatorio: '18:00', sensorPasos: false,
  tema: 'sistema', tono: 158, tarjetas: 'suaves', companero: COMPANERO_INICIAL, pierdeForma: true, sonidoAlarma: 'Campana', sonidoRecordatorio: 'Normal', bienvenida: false,
}

/** Imagen guardada: «progreso», «perfil» o la foto que pones a un ejercicio. */
export type Foto = { id: string; tipo: 'progreso' | 'perfil' | 'ejercicio'; fecha: number; ejercicioId?: string; nota?: string; /** Desde dónde está hecha una de progreso */ angulo?: Angulo; imagen: Blob }
export const ANGULOS = ['Frente', 'Lado', 'Espalda'] as const
export type Angulo = (typeof ANGULOS)[number]
