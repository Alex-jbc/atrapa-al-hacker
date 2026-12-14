import type Phaser from 'phaser'
import type { Partida } from '../../juego/partida'
import { campana } from '../../motor/musica'
import { follaje } from '../../motor/ambiente'
import { dividir } from '../../motor/intrusion'
import { circuitos, instalarSenales } from './senales'
import { crearMara } from './mara'

export const archivo = {custodia:'caso-03/custodia.webp',osoHB:'caso-03/bear.webp',mara:'caso-03/mara.webp'}

function maquinaria(scene:Phaser.Scene,cerrado:boolean) {
  follaje(scene)
  const macetas=scene.add.graphics()
  for(const x of [147,1133]) {
    const y=592
    macetas.fillStyle(0x110a31).fillRect(x-35,y-7,70,56)
    macetas.fillStyle(0x956cea).fillRect(x-31,y-4,62,50)
    macetas.fillStyle(0x31205c).fillRect(x-25,y+2,54,41)
    macetas.fillStyle(0x4c318a).fillRect(x-23,y+5,42,31)
    macetas.fillStyle(0xb689ff).fillRect(x-30,y+6,3,32).fillRect(x-33,y+40,65,3)
    macetas.fillStyle(0x1a1334).fillRect(x-37,y-12,74,15).fillRect(x-15,y+19,29,10)
    macetas.fillStyle(0x61ffe5).fillRect(x-34,y-8,68,4).fillRect(x-11,y+22,22,4)
    macetas.fillStyle(0xede6ff).fillRect(x-34,y-9,59,2).fillRect(x-11,y+22,14,1)
    macetas.fillStyle(0x100927).fillRect(x-37,y+44,74,5)
  }
  // Las macetas del primer plano tienen la misma densidad que las de la feria.
  // Las dos capas comparten la hoja y el reloj del follaje.
  const hojas=[147,1133].flatMap((x,i)=>[
    scene.add.image(x,586,'brisa',i*7).setOrigin(.5,43/46).setScale(2.35).setFlipX(i===1),
    scene.add.image(x,586,'brisa',i*7+5).setOrigin(.5,43/46).setScale(2.5,1.45).setFlipX(i===0)
  ])
  // Un rotor compartido por las dos torres en primer plano.
  if(!scene.textures.exists('turbina')){
    const t=scene.textures.createCanvas('turbina',36,36)!
    const c=t.getContext()
    c.translate(18,18)
    for(let j=0;j<6;j++){
      c.fillStyle='#7456cd';c.fillRect(2,-3,11,5);c.fillRect(8,-6,6,4)
      c.fillStyle='#73efff';c.fillRect(7,-1,6,2)
      c.rotate(Math.PI/3)
    }
    c.resetTransform()
    t.refresh()
  }
  const ventiladores=[51,1229].map(x=>{
    scene.add.circle(x,613,37,0x0c092d).setStrokeStyle(4,0x9976ff)
    const aspas=scene.add.image(x,613,'turbina').setScale(2)
    scene.add.circle(x,613,8,0x151035).setStrokeStyle(3,0x48dfec)
    return aspas
  })
  let paso=0
  scene.time.addEvent({delay:145,loop:true,callback:()=>{
    paso++
    hojas.forEach((h,i)=>h.setFrame((paso+7*i)%24))
    ventiladores.forEach(v=>v.angle+=cerrado?7:17)
  }})
  // El color de la sala recupera el turquesa al resolver el informe.
  const emergencia=scene.add.rectangle(640,360,1280,720,0xff226e,1).setAlpha(0)
  if(!cerrado)scene.tweens.add({targets:emergencia,alpha:.105,delay:750,duration:720,
    repeat:-1,yoyo:true,repeatDelay:1450,ease:'Sine.easeInOut'})
  for(const x of [234,640,1044]){
    const luz=scene.add.rectangle(x,40,109,7,cerrado?0x49ffde:0xff3578).setAlpha(.15)
    const suelo=scene.add.rectangle(x,388,75,4,cerrado?0x49ffde:0xff3578).setAlpha(.07)
    scene.tweens.add({targets:luz,alpha:.9,duration:810,repeat:-1,yoyo:true,repeatDelay:350})
    scene.tweens.add({targets:suelo,y:422,alpha:.39,scaleX:.24,duration:1370,repeat:-1,yoyo:true})
  }
}

export function montarCustodia(scene:Phaser.Scene,p:Partida) {
  const cerrado=!!p.desenlace
  scene.add.image(640,360,'custodia')
  if(!scene.textures.exists('circuitos')) {
    const superficie=scene.textures.createCanvas('circuitos',640,360)!
    circuitos(superficie.getContext())
    superficie.refresh()
  }
  scene.add.image(640,360,'circuitos').setScale(2)
  maquinaria(scene,cerrado)
  const rotulo=(x:number,y:number,s:string,t:number,color='#64fff2')=>
    scene.add.text(x,y,s,{fontFamily:'"Jersey 10", monospace',fontSize:t+'px',color,
      stroke:'#130a2c',strokeThickness:3}).setOrigin(.5)
  rotulo(640,111,'CUSTODIA   /   V3',32)
  rotulo(640,151,cerrado?'T09 EN PAUSA':'2 ENVÍOS ACTIVOS',39,cerrado?'#68ffb4':'#ffce54')
  const estado=rotulo(640,191,cerrado?'T04   ·   EN CURSO':p.testigo?'HB   ·   PLACA LEÍDA':'HB   ·   ALERTA',27,
    cerrado || p.testigo?'#64fff2':'#ff8894')
  rotulo(230,313,'HONEY BEAR',30,'#ffcf67')
  rotulo(230,335,'HB   /   01',20)
  rotulo(1032,316,'MARA',34)
  const mara=crearMara(scene)
  dividir(scene,'osoHB',2,2)
  const oso=scene.add.image(230,277,'osoHB',cerrado?3:0).setOrigin(.5,.94).setDisplaySize(162,162)
  instalarSenales(scene,p)
  if(cerrado) {
    mara.play('mara-celebra')
    scene.tweens.add({targets:oso,y:266,duration:265,yoyo:true,repeat:1})
    return mara
  }
  const alarma=!p.hablo && !p.testigo
  if(alarma)scene.time.delayedCall(820,()=>{
    if(p.testigo || p.hablo) return
    campana(false)
    oso.setFrame(2)
    if(mara.anims.currentAnim?.key==='mara-espera')mara.play('mara-alarma').chain('mara-espera')
  })
  scene.time.addEvent({delay:2850,loop:true,callback:()=>{
    if(!p.testigo && alarma)oso.setFrame(2)
    scene.time.delayedCall(390,()=>oso.setFrame(1))
    scene.time.delayedCall(560,()=>oso.setFrame(0))
  }})
  const leerPlaca=()=>{
    estado.setText('HB   ·   PLACA LEÍDA').setColor('#64fff2')
    oso.setFrame(3)
    scene.tweens.add({targets:oso,y:254,duration:180,ease:'Quad.easeOut',yoyo:true})
    scene.time.delayedCall(1000,()=>oso.setFrame(0))
  }
  if(!p.testigo) {
    scene.events.once('placa',leerPlaca)
    scene.events.once('shutdown',()=>scene.events.off('placa',leerPlaca))
  }
  return mara
}
