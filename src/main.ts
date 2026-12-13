import Phaser from 'phaser'
import '@fontsource/jersey-10/latin-400.css'
import './estilo.css'
import { iniciarAudio } from './systems/musica'
import { Menu } from './scenes/Menu'
import { Digital } from './scenes/Digital'
import { Sala } from './scenes/Sala'

function ajustarPantalla() {
  document.documentElement.style.setProperty('--escala', String(Math.min(innerWidth / 1280, innerHeight / 720)))
}
ajustarPantalla()
window.addEventListener('resize', ajustarPantalla)
window.addEventListener('keydown', iniciarAudio)
window.addEventListener('pointerdown', iniciarAudio)

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'juego',
  width: 1280,
  height: 720,
  pixelArt: true,
  fps: { limit: 32 },
  backgroundColor: '#100c22',
  audio: { noAudio: true },
  scene: [Menu, Sala, Digital]
})
