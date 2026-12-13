import Phaser from 'phaser'
import '@fontsource/jersey-10/latin-400.css'
import './estilo.css'
import { iniciarAudio } from './motor/musica'
import { Menu } from './scenes/Menu'
import { Digital } from './scenes/Digital'
import { Sala } from './scenes/Sala'

import { configurarVista } from './interfaz/pantalla'
import './interfaz/adaptable.css'

configurarVista()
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
