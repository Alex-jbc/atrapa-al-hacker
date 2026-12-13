import type Phaser from 'phaser'
import casos from '../casos.json'
import { transitable } from './suelo'

export type Expediente = Omit<typeof casos[number], 'rooms'> & {
  rooms: Record<string, Record<string,string>>
}

const clave = 'atrapa.progreso.v1'
const metricas = () => ({ ms:0, comandos:0, errores:0, ayudas:0, intentos:0 })
type Estadisticas = ReturnType<typeof metricas>
const historial = casos.map(() => [] as string[])
export const implementados = casos.length
export const victorias = new Map<number,Estadisticas>()
const partidas = new Map<number,Partida>()
export const pendiente = (id:number) => partidas.get(id)
export const disponible = (id:number) => id < implementados && (id === 0 || victorias.has(id-1))

export class Partida {
  readonly caso: Expediente
  x = 655
  y = 466
  fila = 0
  hablo = false
  testigo = false
  averia = false
  digital = false
  directorio = ''
  listado = false
  ocultos = false
  pistas = new Map<string,string>()
  seleccion = new Set<string>()
  hipotesis = -1
  comparacion = ['','','']
  desenlace = ''
  stats = metricas()
  private inicio?: number
  private pausa = false

  constructor(readonly casoId = 0) {
    if (casoId>0) { this.x=638; this.y=610 }
    const caso = casos[casoId]
    this.caso = { ...caso, rooms: Object.fromEntries(Object.entries(caso.rooms)) }
  }

  get historial() { return historial[this.casoId] }
  get total() { return Object.values(this.caso.rooms).reduce((n,r) => n+Object.keys(r).length,0) }
  get cantidad() { return this.caso.requiredEvidenceCount ?? 2 }

  private reloj(activo:boolean) {
    const ahora = performance.now()
    if (this.inicio !== undefined) this.stats.ms += ahora - this.inicio
    this.inicio = activo && !this.pausa && !document.hidden && !this.desenlace ? ahora : undefined
  }

  suspender(valor:boolean) {
    this.pausa = valor
    this.reloj(true)
    this.guardar()
  }

  iniciar(scene:Phaser.Scene) {
    if (this.desenlace) return
    this.digital = scene.scene.key === 'Digital'
    partidas.set(this.casoId,this)
    const visibilidad = () => { this.reloj(true); this.guardar() }
    visibilidad()
    document.addEventListener('visibilitychange',visibilidad)
    window.addEventListener('pagehide',visibilidad)
    scene.events.once('shutdown',() => {
      document.removeEventListener('visibilitychange',visibilidad)
      window.removeEventListener('pagehide',visibilidad)
      this.reloj(false)
      this.pausa = false
      this.guardar()
    })
  }

  resolver(mensaje:string) {
    this.reloj(false)
    this.desenlace = mensaje
    victorias.set(this.casoId,{...this.stats})
    partidas.delete(this.casoId)
    escribir()
  }

  guardar() {
    if (this.desenlace || partidas.get(this.casoId) !== this) return
    if (this.inicio !== undefined) this.reloj(true)
    escribir()
  }

  copia() {
    const {casoId,x,y,fila,hablo,testigo,digital,directorio,listado,ocultos,hipotesis,stats} = this
    return {casoId,x,y,fila,hablo,testigo,digital,directorio,listado,ocultos,hipotesis,stats,comparacion:this.comparacion,averia:this.averia,
      pistas:[...this.pistas.keys()], seleccion:[...this.seleccion]}
  }
}

let memoria = false
function aviso() {
  memoria = true
  const alerta = document.createElement('div')
  alerta.id = 'memoria'
  alerta.role = 'status'
  alerta.textContent = 'Guardado solo en memoria · El avance se pierde al recargar.'
  document.body.append(alerta)
}

function escribir() {
  if (memoria) return
  try {
    localStorage.setItem(clave,JSON.stringify({version:1, victorias:[...victorias],
      desbloqueados:[0,...[...victorias.keys()].map(id=>id+1).filter(id=>id<implementados)],
      partidas:[...partidas.values()].map(p=>p.copia())}))
  } catch { aviso() }
}

function comprobar(ok:boolean): asserts ok {
  if (!ok) throw Error('Progreso inválido')
}
function validarStats(datos:Estadisticas) {
  const stats = metricas()
  for (const k of Object.keys(stats) as (keyof Estadisticas)[]) {
    const v = datos[k]
    comprobar(Number.isFinite(v) && v>=0 && (k==='ms' || Number.isSafeInteger(v)))
    stats[k] = v
  }
  comprobar(stats.errores<=stats.comandos)
  return stats
}

function recuperar(d:ReturnType<Partida['copia']>) {
  comprobar(Number.isInteger(d.casoId) && d.casoId>=0 && disponible(d.casoId))
  const p = new Partida(d.casoId)
  comprobar([d.hablo,d.testigo,d.digital,d.listado,d.ocultos].every(v=>typeof v==='boolean'))
  comprobar(Number.isInteger(d.fila) && d.fila>=0 && d.fila<4)
  comprobar(Number.isFinite(d.x) && Number.isFinite(d.y) && transitable(d.x,d.y,d.casoId))
  comprobar(typeof d.directorio==='string' && (!d.directorio || Object.hasOwn(p.caso.rooms,d.directorio)))
  comprobar(!d.digital || d.hablo)
  comprobar(Number.isInteger(d.hipotesis) && d.hipotesis>=-1 && d.hipotesis<p.caso.choices.length)
  comprobar(Array.isArray(d.pistas) && Array.isArray(d.seleccion) && d.seleccion.length<=p.cantidad)
  for (const ruta of d.pistas) {
    const [dir,nombre] = ruta.split('/')
    comprobar(ruta===dir+'/'+nombre && Object.hasOwn(p.caso.rooms,dir) && Object.hasOwn(p.caso.rooms[dir],nombre))
    p.pistas.set(ruta,p.caso.rooms[dir][nombre])
  }
  comprobar(d.seleccion.every(r=>p.pistas.has(r)))
  p.seleccion = new Set(d.seleccion)
  p.averia = d.averia===true || d.hablo || d.testigo
  if (d.comparacion!==undefined) {
    comprobar(Array.isArray(d.comparacion) && d.comparacion.length===3 &&
      d.comparacion.every(v=>typeof v==='string' && v.length<10))
    p.comparacion = d.comparacion
  }
  p.stats = validarStats(d.stats)
  const {x,y,fila,hablo,testigo,digital,directorio,listado,ocultos,hipotesis} = d
  return Object.assign(p,{x,y,fila,hablo,testigo,digital,directorio,listado,ocultos,hipotesis})
}

try {
  const actual = localStorage.getItem(clave)
  // La primera demo solo vivía en memoria. Admitir también instantáneas sin versión.
  const texto = actual ?? localStorage.getItem('atrapa.progreso')
  if (texto !== null) {
    const datos = JSON.parse(texto)
    comprobar(actual === null || datos.version===1)
    comprobar(Array.isArray(datos.victorias) && Array.isArray(datos.partidas))
    for (const entrada of datos.victorias) {
      const [id,stats] = typeof entrada==='number' && !actual ? [entrada,metricas()] : entrada
      comprobar(Number.isInteger(id) && id>=0 && id<implementados && !victorias.has(id))
      victorias.set(id,validarStats(stats))
    }
    // El acceso se deriva de las victorias verificadas, nunca de una tarjeta suelta.
    for (const id of victorias.keys()) comprobar(disponible(id))
    for (const d of datos.partidas) {
      const p = recuperar(actual ? d : {...new Partida(d.casoId).copia(),...d})
      comprobar(!partidas.has(p.casoId))
      partidas.set(p.casoId,p)
    }
    if (!actual) escribir()
  }
} catch {
  victorias.clear()
  partidas.clear()
  aviso()
}
