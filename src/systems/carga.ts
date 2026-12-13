import type Phaser from 'phaser'
import type { Partida } from './partida'
import { el, pantalla, ui } from './ui'

type Imagenes = Record<string,string>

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
