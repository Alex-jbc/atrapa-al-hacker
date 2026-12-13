import type Phaser from 'phaser'

// El retrato y el personaje de la sala usan el mismo reloj y las mismas texturas.
export function retrato(personaje: Phaser.GameObjects.Sprite, panel: HTMLElement, victoria = false) {
  const mara = personaje.texture.key==='mara'
  const cuadrado = mara || personaje.texture.key==='leo'
  panel.classList.add('con-lina')
  const canvas = document.createElement('canvas')
  canvas.width = 285
  canvas.height = 246
  canvas.setAttribute('aria-hidden','true')
  panel.querySelector('.panel')!.prepend(canvas)
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  const pintar = () => {
    const f = personaje.frame
    ctx.clearRect(0,0,285,246)
    ctx.drawImage(f.source.image as HTMLImageElement,f.cutX,f.cutY,f.cutWidth,f.cutHeight,cuadrado ? 19 : 0,0,cuadrado ? 246 : 285,246)
  }
  personaje.on('animationupdate',pintar)
  if (!cuadrado) personaje.setOrigin(.5,victoria ? .99 : .955)
  const nombre = mara ? 'mara-' : cuadrado ? 'leo-' : 'lina-'
  personaje.play(nombre+(victoria ? 'celebra' : 'habla'))
  pintar()
  return () => {
    personaje.off('animationupdate',pintar)
    personaje.play(nombre+'espera')
  }
}
