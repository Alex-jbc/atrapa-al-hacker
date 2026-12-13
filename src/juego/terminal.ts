import type { Partida } from './partida'

export type Resultado = { texto: string, destino?: string, archivo?: string, error?: boolean }
const ayuda = 'ls · listar    ls -a · incluir ocultos    cd carpeta · entrar    cd .. · subir    cd · raíz\ncat archivo · leer    grep texto archivo · filtrar'
const error = (texto: string) => ({ texto: texto + '  Prueba ls o help.', error: true })

// Solo claves propias del árbol del caso. Nunca se interpretan rutas del equipo.
export function ejecutar(p: Partida, comando: string): Resultado {
  const [orden,...args] = comando.trim().split(/\s+/)
  const salas = p.caso.rooms
  const actual = p.directorio
  const arg = args[0]
  if (orden === 'help' && !args.length) return {texto:ayuda+(p.casoId ? '    grep -c texto archivo · contar líneas' : '')}
  if (orden === 'ls' && (!args.length || args.length === 1 && arg === '-a')) {
    p.listado = true
    p.ocultos = arg === '-a'
    const nombres = actual ? Object.keys(salas[actual]).filter(n => p.ocultos || !n.startsWith('.')) :
      Object.keys(salas).map(n => n + '/')
    return { texto: nombres.join('    ') || 'Nada visible en esta carpeta.' }
  }
  if (orden === 'cd' && args.length <= 1) {
    const nombre = !arg || arg === '..' || arg === '/' ? '' : arg.replace(/\/$/, '')
    const destino = p.casoId===1 && nombre==='kiosko' ? 'kiosco' : nombre
    if (destino && (actual || !Object.hasOwn(salas,destino))) {
      return error('Carpeta inexistente.' + (actual ? ' Regresa con cd ..' : ''))
    }
    return destino === actual ? {texto:'Ya estás en /.'} : {texto:destino ? 'Entrando en /' + destino : 'Regresando a la raíz…', destino}
  }
  const contar = p.casoId>0 && orden==='grep' && arg==='-c' && args.length===3
  if (contar || (orden === 'cat' && args.length === 1) || (orden === 'grep' && args.length === 2)) {
    const nombre = args[args.length-1]
    const partes = nombre.split('/')
    const dir = partes.length === 2 && !actual ? partes[0] : actual
    const archivo = partes.length === 2 && !actual ? partes[1] : nombre
    if (!Object.hasOwn(salas,dir) || !Object.hasOwn(salas[dir],archivo)) return error('Archivo inexistente.')
    const contenido = salas[dir][archivo]
    const patron = contar ? args[1] : arg
    const lineas = contenido.split('\n')
    const indices = lineas.flatMap((linea,i)=>
      orden==='cat' || linea.toLowerCase().includes(patron.toLowerCase()) ? [i] : [])
    const texto = indices.map(i=>lineas[i]).join('\n')
    if (!texto) return {texto:contar ? '0 líneas coincidentes.' : 'Sin coincidencias. Prueba cat ' + nombre}
    const ruta = dir + '/' + archivo
    const nueva = !p.pistas.has(ruta)
    const resumen = indices.length+(indices.length===1 ? ' línea coincidente.' : ' líneas coincidentes.')
    p.registrar(ruta,contenido,contar ? [] : indices,contar ? patron+' · '+resumen : undefined)
    return {texto:contar ? resumen : texto,
      archivo:nueva ? ruta : undefined}
  }
  return error('Comando o argumentos desconocidos.')
}
