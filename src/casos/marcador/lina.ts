import type Phaser from 'phaser'

const charla = [0,1,2,1,0,1,0,2,1,0,0,3,0,1,0,2,1,0,0,0]

export function crearLina(scene: Phaser.Scene) {
  if (!scene.anims.exists('lina-habla')) {
    for (const [key,origen,salto] of [['lina',120,741],['medalla',116,768]] as const) {
      const textura = scene.textures.get(key)
      for (let i=0;i<4;i++) {
        // Los centros de las dos columnas varían entre las hojas.
        textura.add(i,0,origen+(i%2)*salto,i<2 ? 0 : 512,570,492)
      }
    }
    scene.anims.create({key:'lina-habla',frameRate:8,repeat:-1,
      frames:charla.map(frame => ({key:'lina',frame}))})
    scene.anims.create({key:'lina-espera',frameRate:10,repeat:-1,repeatDelay:3650,
      frames:[0,3,0].map(frame => ({key:'lina',frame}))})
    scene.anims.create({key:'lina-celebra',frameRate:5,
      frames:[0,0,1,2,3,3,3,2,3].map(frame => ({key:'medalla',frame}))})
  }
  return scene.add.sprite(1104,280,'lina',0).setOrigin(.5,.955).setScale(.15).play('lina-espera')
}
