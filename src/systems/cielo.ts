import type Phaser from 'phaser'
import { actividad, banderines } from './campus'

function destello(g:Phaser.GameObjects.Graphics,x:number,y:number,color:number,a:number,r:number) {
  g.fillStyle(color,a*.18).fillRect(x-r,y-r,r*2,r*2)
  g.fillStyle(color,a).fillRect(x-r,y-1,r*2,2).fillRect(x-1,y-r,2,r*2)
  g.fillStyle(0xffffff,a).fillRect(x-1,y-1,2,2)
}

// Las trayectorias pasan por el cielo a ambos lados del texto de ayuda.
function fugaz(g:Phaser.GameObjects.Graphics,t:number,derecha:boolean) {
  const x = Math.round(derecha ? 1110-t*204 : 376-t*207)
  const y = Math.round((derecha ? 73 : 52)+t*95)
  const color = derecha ? 0x57faff : 0xe299ff
  const a = Math.min(1,5*t,4*(1-t))
  for (let j=1;j<=18;j++) {
    const intensidad = a*(1-j/19)
    const px = x+j*4, py = y-Math.round(j*1.85)
    g.fillStyle(color,intensidad*.26).fillRect(px-3,py-3,7,6)
    g.fillStyle(j<6 ? 0xe8ffff : color,intensidad).fillRect(px-3,py-1,5,j<9 ? 3 : 2)
    if (j%3===0) g.fillRect(px,py+4+j%7,2,2)
  }
  destello(g,x,y,color,a,6)
}

export function cielo(scene:Phaser.Scene,segundo:boolean,puertas:ReadonlyMap<string,Phaser.GameObjects.Sprite>) {
  if (segundo) actividad(scene,'red')
  else banderines(scene,'digital')
  const g = scene.add.graphics()
  let paso = 0
  // Compartir una capa para las tres puertas. Al entrar en una carpeta
  // se vacía el mapa y solo queda la estrella ocasional.
  scene.time.addEvent({delay:60,loop:true,callback:()=>{
    paso++
    g.clear()
    const instante = (paso+78)%102
    if (instante<18) fugaz(g,instante/18,paso%204<102)
    for (const puerta of puertas.values()) {
      const {x,y,displayHeight:h} = puerta
      for (let i=0;i<10;i++) {
        const ciclo = 43+(i*7)%17
        const t = ((paso+i*13+x)%ciclo)/ciclo
        const a = Math.min(1,6*t,6*(1-t))
        const lado = i%2 ? 1 : -1
        const distancia = h*.54+9+(i*11)%21+7*Math.sin(t*6+i)
        const px = Math.round(x+lado*distancia)
        const py = Math.round(y-13-t*(h-19))
        const color = i%3===0 || puerta.anims.isPlaying ? 0xffdf70 : 0x63fff5
        if (i%4===0) destello(g,px,py,color,a,4)
        else {
          g.fillStyle(color,.18*a).fillRect(px-2,py-2,7,7)
          g.fillStyle(color,a).fillRect(px,py,3,3)
          if (i%3===1) g.fillStyle(color,.5*a).fillRect(px,py+7,2,2)
        }
      }
    }
  }})
}
