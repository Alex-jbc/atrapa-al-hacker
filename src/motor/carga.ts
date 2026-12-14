import type Phaser from 'phaser'
import type { Partida } from '../juego/partida'
import { el, pantalla, ui } from '../interfaz/ui'

type Imagenes = Record<string,string>

// El menú y cada caso usan una sola instancia de Phaser. Al comenzar otro
// expediente soltamos sus hojas exclusivas y los clips que apuntan a ellas.
const exclusivos = [
  {imagenes:['sala','lina','medalla','digital'],animaciones:['lina-habla','lina-espera','lina-celebra']},
  {imagenes:['fila','leo','estudiantes','kiosco','reacciones','testigo81','colaK2'],animaciones:['leo-habla','leo-espera','leo-susto','leo-celebra']},
  {imagenes:['custodia','circuitos','osoHB','abeja','mara','fiesta','turbina'],animaciones:['mara-espera','mara-habla','mara-celebra','mara-alarma']}
]
export function prepararCaso(scene:Phaser.Scene,id:number) {
  const soltar = (nombre:string)=>{
    if (scene.textures.exists(nombre)) scene.textures.remove(nombre)
  }
  exclusivos.forEach((recursos,i)=>{
    if (i===id) return
    for(const clave of recursos.animaciones) if(scene.anims.exists(clave)) scene.anims.remove(clave)
    recursos.imagenes.forEach(soltar)
  })
  if (id===0) {
    soltar('red')
    soltar('indicios')
  }
}

export function cargar(escena: Phaser.Scene, imagenes: Imagenes) {
  for (const [id,ruta] of Object.entries(imagenes)) {
    if (!escena.textures.exists(id)) escena.load.image(id,'assets/' + ruta)
  }
  if (!listas(escena,imagenes)) {
    ui.innerHTML = '<div class="capa"><h2>Cargando escenario…</h2></div>'
  }
}

function listas(escena: Phaser.Scene, imagenes: Imagenes) {
  return Object.keys(imagenes).every(id => escena.textures.exists(id))
}

// No entrar en una escena parcialmente cargada si la conexión se pierde.
export function listo(escena: Phaser.Scene, imagenes: Imagenes, partida: Partida) {
  if (listas(escena,imagenes)) return true
  pantalla(escena,`<div class="capa"><div class="marco panel">
    <p>No se pudo cargar el escenario. Tu investigación sigue guardada en esta partida.</p>
    <button id="recargar">Reintentar</button></div></div>`,() => {})
  el('recargar').onclick = () => escena.scene.restart(partida)
  el('recargar').focus()
  return false
}
