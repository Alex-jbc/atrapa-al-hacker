import type Phaser from 'phaser'

// Un solo gráfico durante el salto. El punto de partida son los pies actuales.
export function retorno(scene: Phaser.Scene, avatar: Phaser.GameObjects.Sprite, xPuerta:number,
  mostrarRaiz:()=>void, terminar:()=>void) {
  const haz = scene.add.graphics().setDepth(4)
  const origen = {x:avatar.x,y:avatar.y}
  const llegada = {x:xPuerta,y:447}
  const avance = {t:0}
  let cambio = false
  avatar.stop().setDepth(2)
  scene.tweens.add({targets:avance,t:1,duration:850,onUpdate:()=>{
    const vuelta = avance.t>=.5
    if (vuelta && !cambio) {
      cambio = true
      mostrarRaiz()
      avatar.setPosition(llegada.x,llegada.y)
    }
    const t = (vuelta ? 1-avance.t : avance.t)*2
    const {x,y} = vuelta ? llegada : origen
    const energia = Math.min(1,t*3)
    const ancho = Math.round(34*energia+2)
    const base = Math.round(y*(1-Math.max(0,(t-.56)/.44)**2))
    const alto = Math.round(Math.min(base,(y+40)*t*1.9))
    avatar.setAlpha(1-energia)
    haz.clear()
    if (!alto) return
    const color = vuelta ? 0xffcb45 : 0x57ffdc
    haz.fillStyle(color,.22).fillEllipse(x,y,118*energia,18)
    haz.fillStyle(color,.26).fillRect(x-ancho,base-alto,ancho*2,alto)
    haz.fillStyle(color,.95).fillRect(x-ancho/2,base-alto,ancho,alto)
    haz.fillStyle(0xf9ffff).fillRect(x-5,base-alto,10,alto)
    for (let i=0;i<10;i++) {
      const dy = (i*41+Math.floor(t*410))%420
      if (dy<base) haz.fillStyle(i%3 ? color : 0xffffff).fillRect(x+(i%2 ? 1 : -1)*(25+i*3),base-dy,4,9)
    }
  },onComplete:()=>{
    haz.destroy()
    if (!cambio) mostrarRaiz()
    avatar.setPosition(llegada.x,llegada.y).setAlpha(1)
    terminar()
  }})
}
