// Los animales forzudos. De aquí salen los que ves en la app y, con scripts/animales.mjs, las imágenes de Android.
// Son dibujos SVG escritos como texto: el punto (0,0) es el suelo, entre los pies, y arriba es negativo.
// Las clases (g-brazo, m-si…) las mueve tema/animales.css.
import type { AnimalElegido, Grupo } from './tipos'

/** Lo que hace el animal: enseñar un músculo, posar o dormir (los días de descanso). */
export type Pose = Grupo | 'Normal' | 'Descanso'

type Bicho = {
  piel: string
  /** El color de los abdominales */
  claro: string
  mano: string
  pie?: string
  /** Cuánto baja la boca */
  boca: number
  pico?: boolean
  plumas?: boolean
  /** La cabeza sin cara: es lo que se ve de espaldas */
  base: string
  frente?: string
  hocico: string
  cejas?: string
  cola: (deFrente: boolean) => string
}

// Trazos que se repiten: T = borde gordo, L = línea suelta, S = sombra
const T='stroke="#15120f" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"'
const L='fill="none" stroke="#15120f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"'
const S='fill="#15120f" opacity=".13"'
const ATRAS: Pose[] = ['Espalda', 'Tríceps', 'Glúteos'] // se da la vuelta
const PIERNA: Pose[] = ['Piernas', 'Pantorrillas'] // levanta la barra
/** Músculos que se marcan un poco al trabajar otro. */
const AYUDAN: Partial<Record<Pose, Grupo[]>> = { Pecho: ['Hombros'] }
/** Dibuja una mitad y su reflejo. */
const espejo=(h: string)=>h+'<g transform="scale(-1 1)">'+h+'</g>'

const nariz=(y: number,k='#15120f',w=8)=>'<ellipse cx="0" cy="'+y+'" rx="'+w+'" ry="'+w*.68+'" fill="'+k+'" stroke="#15120f" stroke-width="3"/>'
const P=(d: string,k: string,w=7)=>'<path d="'+d+'" fill="'+k+'" stroke="#15120f" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
const C=(x: number,y: number,rx: number,ry: number,k: string,w=7,g=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+k+'" stroke="#15120f" stroke-width="'+w+'" transform="rotate('+g+' '+x+' '+y+')"/>'
const CASCO='M-50-122C-62-142-58-160-51-174L-45-200Q-41-209-32-203L-14-187Q0-191 14-187L32-203Q41-209 45-200L51-174C58-160 62-142 50-122C38-102-38-102-50-122Z'
const PELOS='<path d="M-62-150l-17-5M-62-139l-18 2M62-150l17-5M62-139l18 2" '+L+'/>'
const colaDe=(d: string,k: string,g=6,punta='')=>'<path d="'+d+'" fill="none" stroke="#15120f" stroke-width="'+(g+12)+'" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="'+k+'" stroke-width="'+g+'" stroke-linecap="round"/>'+punta
const LARGA=(deFrente: boolean)=>deFrente?'M44-14C74-10 92-14 92-34S112-52 116-42':'M0-14C10 6 34 4 40-12S62-30 68-18'
const BICHOS: Record<AnimalElegido, Bicho> = {
 Lobo:{claro:'#eef3f6',piel:'#a9bdcc',mano:'#e9eef1',boca:7,base:P('M-50-122L-68-130L-57-141L-66-153L-53-161L-50-206Q-46-216-38-207L-16-187Q0-191 16-187L38-207Q46-216 50-206L53-161L66-153L57-141L68-130L50-122C36-102-36-102-50-122Z','#7490a5')+espejo('<path d="M-43-196l2 24 13-9z" fill="#3c5163"/>')+'<path d="M0-186v15M-12-184l3 10M12-184l-3 10" '+L+'/>',
  hocico:'<path d="M-52-126C-48-158-20-162-8-146L0-158L8-146C20-162 48-158 52-126C36-106-36-106-52-126Z" fill="#fff"/>'+nariz(-142)+'<ellipse cx="-25" cy="-168" rx="6" ry="3.500" fill="#fff" transform="rotate(-18 -25 -168)"/><ellipse cx="25" cy="-168" rx="6" ry="3.500" fill="#fff" transform="rotate(18 25 -168)"/><path d="M8-131l3 8 4-9z" fill="#fff" stroke="#15120f" stroke-width="2.500" stroke-linejoin="round"/>',
  cola:d=>colaDe(LARGA(d),'#7490a5',17,d?'<circle cx="115" cy="-43" r="7" fill="#fff"/>':'<circle cx="67" cy="-20" r="7" fill="#fff"/>')},
 Oso:{claro:'#f3dcc2',piel:'#cfa67f',mano:'#93633f',boca:8,base:espejo(C(-41,-184,17,17,'#93633f')+'<circle cx="-41" cy="-183" r="8" fill="#e8bd98"/>')+C(0,-147,57,43,'#93633f')+'<path d="M-12-188q4 10 0 15M2-190q3 11-2 17M14-187q0 9-5 13" '+L+'/>',
  hocico:C(0,-132,25,18,'#efd0b2',4)+nariz(-142,'#15120f',9),
  cola:d=>d?'':C(0,-10,13,12,'#93633f')},
 'León':{claro:'#fff3d6',piel:'#f9d88f',mano:'#f8d998',boca:6,base:((a: [number, number][])=>a.map(([x,y])=>C(x,y,19,19,'#b8661f')).join('')+a.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="17" fill="#b8661f"/>').join('')+'<circle cx="0" cy="-149" r="50" fill="#b8661f"/><circle cx="0" cy="-149" r="50" fill="#e08a2e"/>'+a.map(([x,y])=>'<path d="M'+(x*.98).toFixed(1)+' '+(-149+(y+149)*.98).toFixed(1)+'L'+(x*1.2).toFixed(1)+' '+(-149+(y+149)*1.2).toFixed(1)+'" stroke="#7d3f0f" stroke-width="4" stroke-linecap="round"/>').join(''))(Array.from({length:12},(_,i): [number, number]=>[Math.round(50*Math.cos(i*Math.PI/6)),Math.round(-149+46*Math.sin(i*Math.PI/6))])),
  frente:espejo(C(-33,-183,12,12,'#f8d998',5))+C(0,-146,43,38,'#f8d998',5),
  hocico:'<path d="M-6-184l6 10 6-10" '+L+'/>'+C(-10,-134,12,9,'#fff',0)+C(10,-134,12,9,'#fff',0)+nariz(-143,'#8a3d1c'),
  cola:d=>colaDe(LARGA(d),'#f8d998',6,d?C(118,-46,11,13,'#b8661f',5,-20):C(72,-20,11,13,'#b8661f',5,30))},
 Toro:{claro:'#e3d0ca',piel:'#a78e89',mano:'#3d2b2a',boca:29,base:espejo(P('M-34-170C-66-168-84-184-80-212C-68-198-54-194-28-192Z','#fff4dc')+'<path d="M-80-212C-83-200-79-190-72-183L-66-198C-71-201-76-206-80-212Z" fill="#8a7768"/>'+C(-62,-158,19,10,'#6f5350',6,18))+P('M-42-184Q0-200 42-184C54-166 48-138 42-120C34-98-34-98-42-120C-48-138-54-166-42-184Z','#6f5350')+P('M-20-188C-18-204-6-202-2-196C4-206 18-204 20-188C12-170 6-178 0-168C-6-178-14-170-20-188Z','#3d2b2a',5),
  hocico:C(0,-122,35,19,'#f0b9a6',5)+'<ellipse cx="-13" cy="-129" rx="4" ry="5"/><ellipse cx="13" cy="-129" rx="4" ry="5"/><path d="M-9-124C-14-108 14-108 9-124" fill="none" stroke="#15120f" stroke-width="8.500" stroke-linecap="round"/><path d="M-9-124C-14-108 14-108 9-124" fill="none" stroke="#ffc23d" stroke-width="4" stroke-linecap="round"/>',
  cola:d=>colaDe(LARGA(d),'#a78e89',5,d?C(118,-46,9,13,'#3d2b2a',5,-20):C(72,-20,9,13,'#3d2b2a',5,30))},
 'Águila':{claro:'#efe0cd',piel:'#b59a80',mano:'#ffc23d',pie:'#ffc23d',boca:0,pico:true,base:P('M-46-122C-60-146-52-184-16-193L-12-210L0-197L13-209L17-193C52-184 60-146 46-122L36-106L23-117L11-102L0-114L-11-102L-23-117L-36-106Z','#fff'),
  hocico:'',plumas:true,frente:'<path d="M-30-180q5 5 11 4M30-180q-5 5-11 4M-6-186q6 5 12 0" '+L+' style="stroke:#a9b4b8"/>',cejas:'<path d="M-39-168l24 7M39-168l-24 7" '+L+' style="stroke-width:6"/>',
  cola:d=>d?'':P('M-20-22L-32 14L-14 8L0 18L14 8L32 14L20-22Z','#fff',6)},
 Gato:{claro:'#fff',piel:'#fff',mano:'#fff',boca:0,base:PELOS+P(CASCO,'#fff')+'<path d="M0-188v17M-13-186v11M13-186v11" '+L+' style="stroke-width:6"/>',hocico:'',cola:d=>colaDe(LARGA(d),'#fff')}}
const PICO=P('M-11-134Q0-108 11-134Z','#e8503a',5).replace('<path','<path class="g-boca"')+P('M-19-147Q0-161 19-147Q17-130 0-116Q-17-130-19-147Z','#ffc23d',5)
const BOCA='<path d="M-6-137c2 13 10 13 12 0z" fill="#e8503a" stroke="#15120f" stroke-width="4" stroke-linejoin="round" class="g-boca"/><path d="M-15-141q7 8 15 0q8 8 15 0" '+L+'/>'
const COLORETES='<ellipse cx="-38" cy="-135" rx="7" ry="4.5" fill="#ff8b72" opacity=".7"/><ellipse cx="38" cy="-135" rx="7" ry="4.5" fill="#ff8b72" opacity=".7"/>'
function cabeza(B: Bicho, modo: 'cara' | 'atras' | 'dormido'): string {
 const boca=B.pico?PICO:'<g transform="translate(0 '+B.boca+')">'+BOCA+'</g>'
 const ojos=modo==='dormido'?'<path d="M-31-150q7 6 14 0M17-150q7 6 14 0" '+L+'/>'
  :'<g class="g-normal"><g class="g-ojo"><ellipse cx="-24" cy="-151" rx="6.6" ry="8"/><ellipse cx="24" cy="-151" rx="6.6" ry="8"/><circle cx="-21.500" cy="-154" r="2.6" fill="#fff"/><circle cx="26.500" cy="-154" r="2.6" fill="#fff"/><circle cx="-26" cy="-147.500" r="1.300" fill="#fff"/><circle cx="22" cy="-147.500" r="1.300" fill="#fff"/></g></g><path class="g-fuerza" d="M-32-157l11 7-11 7M32-157l-11 7 11 7" '+L+' style="stroke-width:5.5"/>'
 return B.base+(modo==='atras'?'':(B.frente||'')+B.hocico+(modo==='dormido'?(B.pico?PICO:'<path transform="translate(0 '+B.boca+')" d="M-15-141q7 8 15 0q8 8 15 0" '+L+'/>'):boca)+COLORETES+ojos+(modo==='cara'?(B.cejas||''):''))}
function cuerpo(B: Bicho, si: Pose): string {
 const ay = AYUDAN[si] ?? []
 const c=(g: Grupo)=>g===si?'class="m-si" fill="'+B.piel+'"':ay.includes(g)?'class="m-ay" fill="'+B.piel+'"':'fill="'+B.piel+'"'
 const elipse=(g: Grupo,x: number,y: number,rx: number,ry: number,giro=0)=>'<g transform="rotate('+giro+' '+x+' '+y+')"><ellipse '+c(g)+' cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" '+T+'/><ellipse cx="'+(x-rx*.28)+'" cy="'+(y-ry*.42)+'" rx="'+rx*.42+'" ry="'+ry*.2+'" fill="#fff" opacity=".42"/></g>'
 const puno='<g><circle cx="-150" cy="-164" r="17" fill="'+B.mano+'" '+T+'/><path d="M-158-172q5 4 3 11M-149-175q5 4 3 11" '+L+'/><circle cx="-135" cy="-158" r="7.5" fill="'+B.mano+'" stroke="#15120f" stroke-width="5.5"/></g>'
 const pluma=(x: number,y: number)=>B.plumas?'<path d="M'+x+' '+y+'q6 8 12 0q6 8 12 0" '+L+' style="stroke-width:3.500"/>':''
 const MUNE='<path d="M-169-149q17-9 34 2l-3 12q-15-9-33-2z" fill="#00794a" stroke="#15120f" stroke-width="5" stroke-linejoin="round"/>'
 const brazo=(atras: boolean)=>'<g class="g-brazo"><g class="g-ante">'+puno+elipse('Antebrazos',-157,-126,22,31,-6)+pluma(-169,-122)+MUNE+'<path d="M-172-120q2 16 12 22a22 31 0 0 1-17-24z" '+S+'/></g>'
  +(atras?elipse('Bíceps',-126,-98,29,20)+elipse('Tríceps',-126,-84,33,22,4)+'<path d="M-146-80q18 12 38 2" '+L+'/>'
        :elipse('Tríceps',-126,-78,27,17)+elipse('Bíceps',-127,-97,32,24,-4)+'<path d="M-146-112q14-8 28-3" '+L+'/>')+'</g>'
 const hombro=elipse('Hombros',-92,-94,27,25)+pluma(-103,-90)+'<path d="M-108-104q8-8 18-6" '+L+'/>'
 const testa=(atras: boolean)=>'<g class="g-cabeza">'+cabeza(B,atras?'atras':'cara')+'</g>'
 const TORSO='M-30-122C-62-120-86-110-90-90C-92-66-66-48-54-22L-50 2Q0 10 50 2L54-22C66-48 92-66 90-90C86-110 62-120 30-122Z'
 const pie=espejo('<path d="M-44-6v17q0 9 11 9h9q11 0 11-9v-13z" fill="'+(B.pie||B.mano)+'" '+T+'/>')
 const abd=espejo([-60,-43,-26].map((y,i)=>'<rect '+c('Abdomen').replace(/fill="[^"]*"/,'fill="'+B.claro+'"')+' style="--piel:'+B.claro+'" x="'+(-22+i*1.5)+'" y="'+y+'" width="'+(20-i*1.5)+'" height="14" rx="6" stroke="#15120f" stroke-width="4"/>').join('')+'<path d="M-52-44l12 7M-47-31l11 6" '+L+'/>')
 const torso='<path d="'+TORSO+'" fill="'+B.piel+'" '+T+'/><path d="M-90-90c-2 24 24 42 36 68l4 22 12 2c-2-34-32-52-52-92z" '+S+'/>'
 const cola=(deFrente: boolean)=>'<g class="g-cola">'+B.cola(deFrente)+'</g>'
 const frente='<g>'+cola(true)+pie+espejo(brazo(false))+torso+abd+espejo('<path '+c('Pecho')+' d="M-2-96C-18-108-60-108-70-92C-74-68-40-58-2-68Z" stroke="#15120f" stroke-width="5" stroke-linejoin="round"/><path d="M-56-78q10 9 24 8" '+L+'/>')+espejo(hombro)+(si==='Cardio'?'<path class="g-corazon" d="M0-52C-26-70-34-80-34-92a17 17 0 0 1 34-7 17 17 0 0 1 34 7c0 12-8 22-34 40z" fill="#ff5a26" '+T+'/>':'')+testa(false)+'</g>'
 const espalda='<g>'+pie+espejo(brazo(true))+torso+espejo('<path '+c('Espalda')+' d="M-2-112C-40-114-78-104-82-88C-80-66-56-44-3-18Z" stroke="#15120f" stroke-width="5" stroke-linejoin="round"/><path d="M-62-90q14 2 24 14M-54-70q12 2 20 11" '+L+'/>')+(si==='Glúteos'?'<g class="g-culete">'+espejo(elipse('Glúteos',-23,-8,26,23))+'<path d="M-32-20q-7 5-6 13M32-20q7 5 6 13" '+L+'/></g>':'')+cola(false)+espejo(hombro)+testa(true)+'</g>'
 if(PIERNA.includes(si)){
  const disco=espejo(([[-128,60,'#d9421b'],[-141,44,'#2f6f8f']] as const).map(([x,h,k])=>'<rect x="'+(x-6)+'" y="'+(-108-h/2)+'" width="12" height="'+h+'" rx="4" fill="'+k+'" stroke="#15120f" stroke-width="5"/>').join(''))
  const pata=espejo('<path d="M-84 12q-14 0-14-10t14-10h30v20z" fill="'+(B.pie||B.mano)+'" '+T+'/>'+elipse('Pantorrillas',-62,-20,20,28,4)+'<path d="M-72-30q-3 12 3 22" '+L+'/>'+'<g class="g-muslo">'+elipse('Piernas',-43,-60,36,37,24)+'<path d="M-62-76q-9 14-3 30M-26-62q3 14-5 24" '+L+'/></g>')
  return '<g style="--piel:'+B.piel+'" class="g-todo '+(si==='Piernas'?'g-sentadilla':'g-puntas')+'">'+pata+'<g class="g-arriba"><rect x="-158" y="-111" width="316" height="6" rx="3" fill="#53635a" stroke="#15120f" stroke-width="4"/>'+disco
   +'<g transform="translate(0 -62) scale(.62)"><path d="'+TORSO+'" fill="'+B.piel+'" '+T+' style="stroke-width:10"/>'+abd+espejo('<path fill="'+B.piel+'" d="M-2-96C-18-108-60-108-70-92C-74-68-40-58-2-68Z" '+T+'/>')+'</g>'
   +espejo('<ellipse cx="-74" cy="-112" rx="24" ry="15" fill="'+B.piel+'" '+T+' transform="rotate(-14 -74 -112)"/><circle cx="-98" cy="-108" r="13" fill="'+B.mano+'" '+T+'/>')
   +'<g transform="translate(0 -36) scale(.78)">'+testa(false)+'</g></g></g>'}
 return ATRAS.includes(si)?'<g style="--piel:'+B.piel+'" class="g-todo gira"><g class="m-frente">'+frente+'</g><g class="m-atras">'+espalda+'</g></g>':'<g style="--piel:'+B.piel+'" class="g-todo '+(si==='Cardio'?'g-corre':'')+'">'+frente+'</g>'}
function dormido(B: Bicho): string {return '<g>'+colaDe('M98 0C126 0 124-30 104-28',B.piel,8)+P('M-96 6C-104-46-40-72 24-62C84-54 104-28 98 6Z',B.piel)+'<path d="M34-34q22 2 26 20" '+L+'/><g transform="translate(-42 104)">'+cabeza(B,'dormido')+'</g><g fill="none" stroke="#3f9a68" stroke-linecap="round" stroke-linejoin="round"><path d="M58-114h18L58-92h18" stroke-width="6"/><path d="M88-132h12L88-118h12" stroke-width="4.500"/></g></g>'}

/** El animal entero, con el músculo de la pose marcado. Va dentro de un <svg viewBox={vista(pose)}>. */
export const animalEntero = (cual: AnimalElegido, pose: Pose) => (pose === 'Descanso' ? dormido(BICHOS[cual]) : cuerpo(BICHOS[cual], pose))
export const vistaDe = (pose: Pose) => (pose === 'Descanso' ? '-136 -160 280 194' : '-200 -226 400 256')

/** Solo la cabeza, para los sitios pequeños. */
export const animalCara = (cual: AnimalElegido) => cabeza(BICHOS[cual], 'cara')
export const VISTA_CARA = '-90 -226 180 150'

/** La escena del recordatorio, de 400 × 200: el animal, los rayos del fondo y las gotas de sudor. */
export function escena(cual: AnimalElegido, pose: Pose): string {
 const rayos=Array.from({length:16},(_,i)=>'<path d="M200 110l-17-270h34z" fill="#fff" opacity=".4" transform="rotate('+i*22.5+' 200 110)"/>').join('')
 return '<rect width="400" height="200" fill="#bfe3cd"/><g>'+rayos+'</g><path d="M0 178c60-14 124-12 186-6s134 6 214-8v36H0z" fill="#00592f"/>'
 +'<g class="g-golpe" stroke="#e8662c" stroke-width="6" stroke-linecap="round" fill="none"><path d="M28 48l-14-9M22 74H6M372 48l14-9M378 74h16M54 26l-7-14M346 26l7-14"/></g>'
 +'<g transform="translate(200 183) scale(.8)">'+animalEntero(cual, pose)+'</g><path class="g-gota" style="--x:-16px" d="M140 36c6 8 7 15 0 15s-6-7 0-15z" fill="#4fa7cf"/><path class="g-gota" style="--x:16px" d="M260 36c6 8 7 15 0 15s-6-7 0-15z" fill="#4fa7cf"/>'}
