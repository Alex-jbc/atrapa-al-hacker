import type { Partida } from './partida'

export class Historial {
  private posicion?: number
  private borrador = ''

  constructor(private ordenes:string[]) {}

  soltar() { this.posicion = undefined }

  registrar(texto:string) {
    this.soltar()
    if (this.ordenes.at(-1)!==texto) this.ordenes.push(texto)
    if (this.ordenes.length>50) this.ordenes.shift()
  }

  navegar(campo:HTMLInputElement, paso:number) {
    if (this.posicion===undefined) {
      if (paso>0 || !this.ordenes.length) return
      this.borrador = campo.value
      this.posicion = this.ordenes.length
    }
    this.posicion = Math.max(0,this.posicion+paso)
    campo.value = this.ordenes[this.posicion] ?? this.borrador
    if (this.posicion===this.ordenes.length) this.soltar()
  }
}

export function completar(p:Partida,campo:HTMLInputElement,mostrar:(opciones:string)=>void) {
  const cursor = campo.selectionStart ?? 0
  if (!cursor || campo.selectionEnd!==cursor) return false
  const antes = campo.value.slice(0,cursor)
  const partes = antes.trimStart().split(/\s+/)
  const prefijo = partes.pop()
  if (!prefijo) return false
  const [orden] = partes
  const salas = p.caso.rooms
  let opciones:string[] = []
  if (!orden) opciones = ['ls','cd','cat','grep','help']
  else if (p.casoId>0 && orden==='grep' && partes.length===1 && prefijo==='-') opciones=['-c']
  else if (orden==='ls' && partes.length===1) opciones = ['-a']
  else if (orden==='cd' && partes.length===1) opciones = p.directorio ? ['..'] : Object.keys(salas)
  else if ((orden==='cat' && partes.length===1) || (orden==='grep' && partes.length===(p.casoId>0 && partes[1]==='-c' ? 3 : 2))) {
    if (p.directorio) {
      opciones = Object.keys(salas[p.directorio]).filter(n=>p.ocultos || !n.startsWith('.'))
    } else {
      opciones = Object.keys(salas).flatMap(d=>Object.keys(salas[d])
        .filter(n=>!n.startsWith('.')).map(n=>d+'/'+n))
    }
  } else return false
  const candidatas = opciones.filter(n=>n.startsWith(prefijo))
  if (!candidatas.length) return false
  let comun = candidatas[0]
  while (!candidatas.every(n=>n.startsWith(comun))) comun=comun.slice(0,-1)
  const resto = campo.value.slice(cursor).match(/^\S*/)?.[0] ?? ''
  campo.setRangeText(comun,cursor-prefijo.length,cursor+resto.length,'end')
  if (candidatas.length>1) mostrar(candidatas.join('    '))
  return true
}
