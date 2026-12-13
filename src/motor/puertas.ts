import type Phaser from 'phaser'

// La terminal y el desenlace comparten la hoja, incluso al reanudar en la sala.
export const posesPuerta=['cerrada','desbloqueada','entreabierta','abierta'] as const
export function prepararPuertas(scene:Phaser.Scene) {
  const textura=scene.textures.get('puerta')
  if(textura.has('abierta'))return
  for(const [i,nombre] of posesPuerta.entries())textura.add(nombre,0,i%2 ? 652 : 39,i<2 ? 18 : 629,560,530)
  scene.anims.create({key:'abrir-puerta',frameRate:7,
    frames:posesPuerta.map(frame=>({key:'puerta',frame}))})
}
