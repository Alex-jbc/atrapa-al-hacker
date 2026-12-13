import type Phaser from 'phaser'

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
