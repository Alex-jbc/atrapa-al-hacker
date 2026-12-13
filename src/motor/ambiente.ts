import type Phaser from 'phaser'
import { actividad, banderines } from './campus'

// Texturas pequeñas y compartidas por las dos salas. Los extremos de cada hoja
// oscilan más que el tallo, que queda sujeto a la maceta del fondo.
const pasos = 24
export function follaje(scene:Phaser.Scene) {
  if (scene.textures.exists('brisa')) return
  const textura = scene.textures.createCanvas('brisa',48*pasos,46)!
  const ctx = textura.getContext()
  for (let n=0;n<pasos;n++) {
    const fase = 2*Math.PI*n/pasos
    const hoja = (dx:number,dy:number,arco:number,desfase:number,clara:boolean)=>{
      const lado = Math.sign(dx)
      const luz = clara ? '#59ffbd' : '#12cfac'
      const sombra = clara ? '#087775' : '#075063'
      const dorso = clara ? '#0bc599' : '#09969c'
      const viento = Math.sin(fase+desfase)
      // Trazo exterior, nervadura y dos caras de la hoja.
      for (const borde of [true,false]) {
        for(let i=0;i<=48;i++) {
          const t=i/48
          const x=Math.round(48*n+24+dx*t+2.1*viento*t*t)
          const y=Math.round(43+dy*t-4*arco*t*(1-t)+1.6*Math.cos(fase+desfase)*t*t)
          const ancho = Math.round(Math.sin(Math.PI*t)*t*5.5)
          if (borde) {
            ctx.fillStyle='#130e30'
            ctx.fillRect(x-ancho-1,y-1,ancho*2+3,3)
          } else {
            ctx.fillStyle=sombra
            ctx.fillRect(x-ancho,y,ancho*2+1,1)
            ctx.fillStyle=dorso
            ctx.fillRect(lado>0 ? x-ancho : x,y,ancho+1,1)
            if (t>.52) {
              ctx.fillStyle=luz
              ctx.fillRect(x-lado*ancho,y,1,1)
            }
          }
        }
      }
    }
    hoja(-7,-34,5,0,true)
    hoja(10,-33,6,.7,true)
    hoja(-17,-19,10,1.6,false)
    hoja(17,-15,12,1.9,false)
    hoja(-4,-17,3,2.4,true)
    textura.add(n,0,n*48,0,48,46)
  }
  textura.refresh()
}

function iluminacion(scene:Phaser.Scene) {
  if (scene.textures.exists('haz-lampara')) return
  const luz = scene.textures.createCanvas('haz-lampara',112,94)!
  const ctx = luz.getContext()
  const tono = ctx.createLinearGradient(0,0,0,94)
  tono.addColorStop(0,'rgba(132,255,255,.9)')
  tono.addColorStop(.43,'rgba(39,232,240,.38)')
  tono.addColorStop(1,'rgba(25,208,254,0)')
  ctx.fillStyle=tono
  for(let i=0;i<47;i++){
    const radio = Math.round(18+i*.8)
    ctx.fillRect(56-radio,i*2,radio*2,2)
  }
  luz.refresh()
}

export function ambiente(scene:Phaser.Scene,segundo:boolean) {
  const fondo = segundo ? 'fila' : 'sala'
  actividad(scene,fondo)
  banderines(scene,fondo)
  follaje(scene)
  iluminacion(scene)
  const macetas = segundo ? [[357,244,1.22],[891,244,1.22],[365,633,1.94],[1193,634,2]] :
    [[426,214,1.33],[1233,257,1.55],[403,622,1.9],[839,631,1.92]]
  const plantas = macetas.map(([x,y,escala],i)=>
    scene.add.image(x,y,'brisa',i*5).setOrigin(.5,43/46).setScale(escala).setFlipX(i%2===0))
  let cuadro = 0
  scene.time.addEvent({delay:156,loop:true,callback:()=>{
    cuadro = (cuadro+1)%pasos
    plantas.forEach((planta,i)=>planta.setFrame((cuadro+5*i)%pasos))
  }})

  const lamparas = segundo ? [[66,161],[421,51],[955,51]] : [[79,157],[487,57],[933,57]]
  lamparas.forEach(([x,y],i)=>{
    const foco = scene.add.image(x,y,'haz-lampara').setOrigin(.5,0).setAlpha(.12)
    scene.tweens.add({targets:foco,angle:i%2 ? 4 : -5,alpha:.5,duration:1850+i*410,
      repeat:-1,yoyo:true,ease:'Sine.easeInOut'})
  })
  const reflejos = segundo ? [[623,287],[847,305],[1006,364]] : [[478,302],[628,365],[1004,368]]
  reflejos.forEach(([x,y],i)=>{
    const linea=scene.add.rectangle(x,y,28,3,0x97fffe).setAlpha(0)
    scene.tweens.add({targets:linea,y:y+22,alpha:.38,scaleX:.4,yoyo:true,repeat:-1,
      duration:930+i*215,delay:i*970,repeatDelay:1850+i*420,ease:'Sine.easeInOut'})
  })
}
