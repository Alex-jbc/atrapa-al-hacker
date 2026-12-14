import type Phaser from 'phaser'
import { dividir } from '../motor/intrusion'

function lienzo(panel:HTMLElement) {
  panel.classList.add('con-lina')
  const canvas = document.createElement('canvas')
  canvas.width = 285
  canvas.height = 246
  canvas.setAttribute('aria-hidden','true')
  const caja = panel.querySelector('.panel')!
  caja.querySelector('canvas')?.remove()
  caja.prepend(canvas)
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  return (f:Phaser.Textures.Frame) => {
    const cuadrado = f.cutWidth===f.cutHeight
    ctx.clearRect(0,0,285,246)
    ctx.drawImage(f.source.image as HTMLImageElement,f.cutX,f.cutY,f.cutWidth,f.cutHeight,cuadrado ? 19 : 0,0,cuadrado ? 246 : 285,246)
  }
}

// El retrato y el personaje de la sala usan el mismo reloj y las mismas texturas.
export function retrato(personaje: Phaser.GameObjects.Sprite, panel: HTMLElement, victoria = false) {
  const dibujar = lienzo(panel)
  const pintar = () => dibujar(personaje.frame)
  const nombre = personaje.texture.key
  personaje.on('animationupdate',pintar)
  if (nombre==='lina') personaje.setOrigin(.5,victoria ? .99 : .955)
  personaje.play(nombre+(victoria ? '-celebra' : '-habla'))
  pintar()
  return () => {
    personaje.off('animationupdate',pintar)
    personaje.play(nombre+'-espera')
  }
}

// Los primeros planos no cambian el tamaño ni el pivote del sprite de la sala.
// Cada par indica la celda y los milisegundos que se mantiene en pantalla.
const gestos = {
  testigo: {hoja:'testigo81', columnas:2, poses:[[0,180],[1,125],[2,160],[0,90],[1,140],[0,310],[3,120],[2,120],[1,135],[0,180],[1,190],[0,460]]},
  leo: {hoja:'indicios', columnas:3, poses:[[0,180],[1,160],[0,115],[1,180],[0,310],[2,115],[0,90],[1,190],[0,140],[1,140],[0,500]]},
  mara: {hoja:'indicios', columnas:3, poses:[[3,150],[4,185],[3,90],[4,135],[3,165],[4,155],[3,320],[5,115],[3,145],[4,140],[3,440]]},
  oso: {hoja:'osoHB', columnas:2, poses:[[2,390],[1,115],[0,470],[3,1200],[0,810],[1,130],[0,1550]]}
}

export function primerPlano(scene:Phaser.Scene, panel:HTMLElement, quien:keyof typeof gestos) {
  const {hoja,columnas,poses}=gestos[quien]
  dividir(scene,hoja,columnas,2)
  const textura=scene.textures.get(hoja)
  const pintar=lienzo(panel)
  let reloj:Phaser.Time.TimerEvent
  let paso=0
  function avanzar() {
    const [celda,ms]=poses[paso]
    pintar(textura.get(celda))
    paso=(paso+1)%poses.length
    reloj=scene.time.delayedCall(ms,avanzar)
  }
  avanzar()
  return ()=>reloj.remove()
}
