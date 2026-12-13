import type Phaser from 'phaser'
import { dividir } from '../../motor/intrusion'

// Reposo, parpadeo, habla, lectura, alarma y saludo comparten la misma hoja.
export function crearMara(scene:Phaser.Scene) {
  dividir(scene,'mara',3,2)
  if(!scene.anims.exists('mara-espera')) {
    const animar=(nombre:string,poses:number[],fps:number,pausa=0,repetir=-1)=>
      scene.anims.create({key:'mara-'+nombre,frameRate:fps,repeat:repetir,repeatDelay:pausa,
        frames:poses.map(frame=>({key:'mara',frame}))})
    animar('espera',[0,1,0,0,3,3,3,3,3,3,3,1,0],7,1900)
    animar('habla',[2,0,2,2,0,1,0,2,0,0,2,0],7,350)
    animar('alarma',[3,4,4,4,4,4,4,3],6,0,0)
    animar('celebra',[5,5,5,0,5],5,2400)
  }
  return scene.add.sprite(1029,280,'mara',0).setOrigin(.5,.945).setDisplaySize(139,139).play('mara-espera')
}
