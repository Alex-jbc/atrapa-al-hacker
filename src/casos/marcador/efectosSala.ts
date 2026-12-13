import type Phaser from 'phaser'

export function reflejos(scene: Phaser.Scene) {
  // Centro y ancho interior de tres monitores sobre el escritorio.
  for (const [x,y,ancho,espera] of [[573,212,43,3100],[642,214,46,4300],[810,216,43,5600]]) {
    const brillo = scene.add.rectangle(x,y,ancho,3,0x92fff1).setAlpha(0)
    scene.tweens.add({
      targets:brillo, alpha:{from:0,to:.26}, y:y+11, duration:750, yoyo:true,
      delay:espera-2700, repeatDelay:espera, repeat:-1
    })
  }
}

export function abrirPortatil(scene: Phaser.Scene, sprite: Phaser.GameObjects.Sprite, entrar: () => void) {
  sprite.stop().setTexture('apertura',0).setScale(.46*254/537)
  // Los cuatro intervalos comparten reloj para no acumular retrasos entre cuadros.
  scene.time.delayedCall(110, () => sprite.setFrame(1))
  scene.time.delayedCall(250, () => sprite.setFrame(2))
  scene.time.delayedCall(390, () => {
    sprite.setFrame(3)
    const x = sprite.x+24, y = sprite.y-41
    for (let i=0; i<12; i++) {
      const bit = scene.add.rectangle(x + (i%3)*3,y,4+i%3,4+i%3,0x60ffea)
      scene.tweens.add({targets:bit, x:x-14+i*5, y:y-26-(i*17)%38, alpha:{to:0,ease:'Quad.easeIn'},
        duration:205, ease:'Quad.easeOut'})
    }
  })
  scene.time.delayedCall(610,entrar)
}

export function celebrar(scene: Phaser.Scene) {
  const destello = scene.add.rectangle(710,122,286,143,0xe1fff2,1).setAlpha(0)
  scene.tweens.add({targets:destello,alpha:.28,duration:320,yoyo:true,onComplete:()=>destello.destroy()})
  const luz = scene.add.graphics()
  luz.lineStyle(3,0x5bffcf,.85).strokeRect(566,49,287,146)
  luz.lineStyle(8,0x5bffcf,.21).strokeRect(566,49,287,146)
  luz.fillStyle(0x64ffae,.2).fillPoints([
    {x:732,y:111},{x:825,y:111},{x:818,y:168},{x:808,y:179},{x:705,y:179}
  ],true)
  scene.tweens.add({targets:luz,alpha:.38,yoyo:true,repeat:2,duration:640})
  for (const [x,y] of [[1042,201],[1094,191],[1142,218],[1045,242]]) {
    const estrella = scene.add.graphics({x,y})
    estrella.fillStyle(0xffea72).fillRect(-2,-8,4,16).fillRect(-7,-2,14,4)
    scene.tweens.add({targets:estrella,alpha:0,scale:.3,delay:y*2,duration:490,yoyo:true,repeat:2})
  }
}
