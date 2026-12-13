import type Phaser from 'phaser'
import type { Partida } from '../juego/partida'
import { pulsoNull } from './musica'
import { ui } from '../interfaz/ui'

// Las hojas web tienen celdas cuadradas. Cada textura se divide una sola vez.
export function dividir(scene:Phaser.Scene,clave:string,columnas:number,filas:number) {
  const atlas=scene.textures.get(clave)
  if(atlas.has('0')) return
  const lado=atlas.getSourceImage().width/columnas
  for(let i=0;i<columnas*filas;i++)atlas.add(i,0,(i%columnas)*lado,Math.floor(i/columnas)*lado,lado,lado)
}

export const firma='NØ'
export const rastro=[
  'Auditor · «¿NØ? Esa sesión consultó el marcador después de la final. ¿Qué buscaba?»',
  'Leo · «Otra vez NØ. Alguien consultó adónde mandamos la lista».'
]

export function interferencia(scene:Phaser.Scene,p:Partida) {
  if(p.desenlace || p.hablo || p.averia) return
  const [x,y,ancho,alto,demora]=[[709,125,274,128,660],[680,136,260,100,2420],[640,152,273,117,950]][p.casoId]
  // El corte es local a la pantalla. El resto de la sala queda estable y jugable.
  scene.time.delayedCall(demora,()=>{
    if(p.hablo) return
    pulsoNull()
    ui.classList.add('interferencia')
    const capa=scene.add.container(x,y).setDepth(20)
    const panel=scene.add.rectangle(0,0,ancho,alto,0x13092c,1).setStrokeStyle(3,0xff479e)
    const figura=scene.add.image(-ancho*.19,1,'null',0).setDisplaySize(alto,alto)
    const codigo=scene.add.text(ancho*.22,0,firma,{fontFamily:'"Jersey 10", monospace',fontSize:'62px',color:'#ff72c8'}).setOrigin(.5)
    const lineas=scene.add.graphics()
    capa.add([panel,figura,codigo,lineas])
    let n=0
    scene.time.addEvent({delay:90,repeat:15,callback:()=>{
      lineas.clear()
      figura.setFrame(n===6 || n===7?1:0)
      for(let j=0;j<5;j++) {
        const dx=(n*31+j*81)%(ancho-65)-ancho/2
        const dy=(n*53+j*9)%(alto-6)-alto/2
        lineas.fillStyle(j%2?0xff21a1:0x49ffe6,.56).fillRect(dx,dy,22+j*10,3)
      }
      capa.x=x+(n<3 || n>12 ? (n%2?6:-6) : 0)
      if(++n===16) {
        ui.classList.remove('interferencia')
        capa.destroy()
      }
    }})
  })
  scene.events.once('shutdown',()=>ui.classList.remove('interferencia'))
}

// NØ cruza el plano detrás de los controles. El texto queda en el historial visible.
export function visita(scene:Phaser.Scene,tercero:boolean) {
  const actor=scene.add.image(tercero?700:410,442,'null',tercero?2:1)
    .setDepth(3).setOrigin(.5,1).setDisplaySize(151,151).setAlpha(0)
  pulsoNull()
  scene.tweens.add({targets:actor,alpha:1,duration:240})
  scene.time.delayedCall(1360,()=>{
    let paso=0
    scene.time.addEvent({delay:110,repeat:8,callback:()=>actor.setFrame(3+(paso++%2))})
    scene.tweens.add({targets:actor,x:actor.x+325,duration:1020,ease:'Quad.easeIn',
      alpha:{value:0,delay:650,duration:370},onComplete:()=>actor.destroy()})
  })
}
