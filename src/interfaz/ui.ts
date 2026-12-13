import type Phaser from 'phaser'

export const ui = document.querySelector<HTMLElement>('#ui')!
export const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T

export function pantalla(escena: Phaser.Scene, html: string, teclado: (e: KeyboardEvent) => void) {
  ui.dataset.escena = escena.scene.key
  ui.innerHTML = html
  window.addEventListener('keydown', teclado)
  escena.events.once('shutdown', () => {
    window.removeEventListener('keydown', teclado)
    ui.replaceChildren()
  })
}
export function panel(contenido: string) {
  const capa = document.createElement('section')
  capa.className = 'capa'
  capa.innerHTML = '<div class="panel marco">' + contenido + '</div>'
  ui.append(capa)
  return capa
}
