import type Phaser from 'phaser'
import type { Partida } from '../../juego/partida'
import { lugares } from '../../juego/suelo'
import atlas from './atlas.json'
import { impresora } from '../../motor/musica'
import { monitores } from './monitores'

export const inscripciones = {
  fila:'caso-02/sala.webp', leo:'caso-02/leo.webp', estudiantes:'caso-02/estudiantes.webp',
  kiosco:'caso-02/kiosco.webp', reacciones:'caso-02/reacciones.webp', testigo81:'caso-02/testigo.webp'
}

function recortar(scene:Phaser.Scene) {
  if (scene.anims.exists('leo-habla')) return
  for (const clave of ['leo','estudiantes','kiosco','reacciones'] as const) {
    const textura = scene.textures.get(clave)
    for (const f of atlas[`${clave}.webp`]) {
      const frame = textura.add(f.name,0,f.x,f.y,f.w,f.h)!
      frame.customPivot = true
      frame.pivotX = f.anchorX/f.w
      frame.pivotY = f.anchorY/f.h
    }
  }
  const animar = (accion:string, nombres:string[], fps:number, espera=0) =>
    scene.anims.create({key:'leo-'+accion,frames:nombres.map(frame=>({key:'leo',frame})),
      frameRate:fps,repeat:-1,repeatDelay:espera})
  animar('espera',['preocupado','parpadeo','preocupado'],9,3200)
  animar('habla',['hablando','preocupado','hablando','preocupado','parpadeo','preocupado'],6,220)
  scene.anims.create({key:'leo-susto',frameRate:7,
    frames:['parpadeo','hablando','hablando','preocupado','hablando','parpadeo'].map(frame=>({key:'leo',frame}))})
  scene.anims.create({key:'leo-celebra',frames:['preocupado','victoria','victoria'].map(frame=>({key:'leo',frame})),frameRate:5})
}

function animarEspera(scene:Phaser.Scene, fila:Phaser.GameObjects.Image[]) {
  const [musica,movil,gorra,reloj] = fila
  // Ritmos independientes, con los pies apoyados en los mismos puntos de colisión.
  scene.tweens.add({targets:musica,angle:3.5,duration:470,yoyo:true,repeat:-1,ease:'Sine.easeInOut'})
  const nota = scene.add.graphics({x:musica.x+18,y:musica.y-69}).setDepth(500)
  nota.fillStyle(0xffb4ff).fillRect(0,0,3,12).fillRect(-5,10,7,4).fillRect(3,0,5,4)
  scene.tweens.add({targets:nota,x:'+=8',y:'-=20',alpha:0,duration:1000,repeat:-1,repeatDelay:950})
  const pantalla = scene.add.rectangle(movil.x-14,movil.y-51,6,9,0x61ffed).setAngle(-22).setDepth(movil.y+1)
  scene.tweens.add({targets:pantalla,alpha:.05,duration:680,yoyo:true,repeat:-1,repeatDelay:1300})
  scene.tweens.add({targets:movil,scaleY:.185,duration:680,yoyo:true,repeat:-1,repeatDelay:1300})
  scene.tweens.add({targets:gorra,y:'-=4',duration:155,ease:'Quad.easeOut',yoyo:true,repeat:-1,repeatDelay:2700})
  const brillo = scene.add.graphics({x:reloj.x-16,y:reloj.y-49}).setDepth(reloj.y+1)
  brillo.fillStyle(0xffeb85).fillRect(-5,-1,11,3).fillRect(-1,-5,3,11)
  scene.tweens.add({targets:brillo,scale:{from:0,to:1},duration:260,yoyo:true,repeat:-1,repeatDelay:3240})
  scene.tweens.add({targets:reloj,angle:-5,duration:480,yoyo:true,repeat:-1,repeatDelay:2800})
  return () => {
    scene.tweens.killTweensOf([...fila,nota,pantalla,brillo])
    for (const icono of [nota,pantalla,brillo]) icono.destroy()
    fila.forEach((persona,i)=>persona.setPosition(...lugares[i]).setAngle(0).setScale(.19))
  }
}

// Las poses comparten el punto de apoyo del atlas. La colisión nunca sigue al salto.
function reaccionar(scene:Phaser.Scene, fila:Phaser.GameObjects.Image[], salto:boolean) {
  fila.forEach((persona,i)=>{
    const [x,y] = lugares[i]
    const espera = () => {
      persona.setTexture('reacciones','espera'+i).setPosition(x,y).setScale(.208).setAngle(0)
      // La primera duda mirando el papel, la segunda suspira, el tercero se impacienta
      // y el último inclina el cuerpo para leer el reloj.
      const gesto = [
        {angle:-4, duration:950, repeatDelay:2100},
        {scaleY:.198, duration:650, repeatDelay:1600},
        {angle:3, duration:240, repeatDelay:1200},
        {angle:-6, duration:530, repeatDelay:2500}
      ][i]
      scene.tweens.add({targets:persona,...gesto,yoyo:true,repeat:-1,ease:'Sine.easeInOut'})
    }
    if (!salto) { espera(); return }
    scene.time.delayedCall(85+i*146,()=>{
      persona.setTexture('reacciones','susto'+i).setScale(.205)
      const signos = scene.add.graphics({x:x-5,y:y-104}).setDepth(551)
      signos.fillStyle(0x190d36).fillRect(-5,-21,11,24)
      signos.fillStyle(0xffdb61).fillRect(-2,-19,5,12).fillRect(-2,-4,5,5)
      scene.tweens.add({targets:signos,y:y-136,alpha:{to:0,ease:'Cubic.easeIn'},duration:850,
        onComplete:()=>signos.destroy()})
      const duracion = [490,440,355,380][i]
      const altura = [23,18,13,15][i]
      scene.tweens.addCounter({from:0,to:1,duration:duracion,onUpdate:t=>{
        const arco = 4*t.progress*(1-t.progress)
        persona.setPosition(x+6*arco,y-altura*arco).setAngle(5*arco)
      },onComplete:()=>persona.setPosition(x,y).setAngle(0)})
      scene.time.delayedCall(1380+i*135,espera)
    })
  })
}

function papeleo(scene:Phaser.Scene,leo:Phaser.GameObjects.Sprite) {
  const pila = scene.add.graphics()
  for (const x of [1012,1121]) {
    for (let i=0;i<(x===1012 ? 5 : 2);i++) {
      pila.fillStyle(0x392350).fillRect(x+i%2*2,275-i*4,37,6)
      pila.fillStyle(0xffedcf).fillRect(x+2+i%2*2,275-i*4,33,4)
    }
  }
  const hoja = scene.add.graphics({x:1032,y:253})
  hoja.fillStyle(0x332457).fillRect(-16,-11,32,22)
  hoja.fillStyle(0xfff3db).fillRect(-14,-9,28,18)
  hoja.fillStyle(0x814ca7).fillRect(-9,-5,18,3).fillRect(-9,1,13,3)
  // El papel pasa por las manos, por debajo de las gafas de Leo.
  scene.tweens.add({targets:hoja,x:1138,y:264,angle:9,duration:1300,repeat:-1,repeatDelay:1900,
    ease:'Sine.easeInOut',onUpdate:t=>{ hoja.y=253+11*t.progress+6*Math.sin(Math.PI*t.progress) }})
  scene.tweens.add({targets:leo,angle:{from:-3,to:3},duration:1300,repeat:-1,yoyo:true,repeatDelay:300})
}

// Una sola ráfaga. Las curvas y los giros se calculan durante dos segundos.
function atasco(scene:Phaser.Scene) {
  const hojas = scene.add.graphics().setDepth(550)
  const tiempo = {ms:0}
  scene.tweens.add({targets:tiempo,ms:2400,duration:2400,onUpdate:()=>{
    hojas.clear()
    for(let i=0;i<12;i++) {
      const t = (tiempo.ms-i*82)/1400
      if (t<0 || t>=1) continue
      const x = 389+((i%2 ? 1 : -1)*(68+(i*29)%142))*t+8*Math.sin(t*10)
      const y = 315-(435+(i%4)*82)*t*(1-t)+105*t
      const alpha = Math.min(1,(1-t)*5)
      hojas.save().translateCanvas(Math.round(x),Math.round(y)).rotateCanvas(t*(i%2 ? 5 : -6))
      hojas.fillStyle(0x2a174b,alpha).fillRect(-11,-16,22,32)
      hojas.fillStyle(i%3 ? 0xfff0d5 : 0xffcf65,alpha).fillRect(-9,-14,18,28)
      hojas.fillStyle(0x6a4283,alpha).fillRect(-6,-9,12,3).fillRect(-6,-3,8,2).fillRect(-6,5,12,4)
      hojas.restore()
    }
  },onComplete:()=>hojas.destroy()})
}

export function montarFila(scene:Phaser.Scene, p:Partida) {
  const resuelto = !!p.desenlace
  recortar(scene)
  const leo = scene.add.sprite(1080,276,'leo','preocupado').setScale(.131).play('leo-espera')
  const kiosco = scene.add.sprite(406,376,'kiosco','espera').setScale(.30).setDepth(376)
  const texto = (x:number,y:number,s:string,tam:number,color:string) => scene.add.text(x,y,s,{
    fontFamily:'"Jersey 10", monospace',fontSize:tam+'px',color,stroke:'#0d0923',strokeThickness:4
  }).setOrigin(.5)
  scene.add.rectangle(406,215,54,29,0x160c36).setStrokeStyle(3,0xffd361)
  texto(406,214,'K2',30,'#ffe26c')
  const control = monitores(scene)
  const titulo = texto(680,113,'TURNOS EMITIDOS',30,'#57ffe0')
  const numeros = texto(680,156,'81 · 82 · 83',54,'#ffdb73')
  const sombras = lugares.map(([x,y])=>scene.add.ellipse(x,y-3,48,11,0x120423,.48))
  const fila = ['auriculares','movil','gorra','reloj'].map((nombre,i)=>{
    const [x,y] = lugares[i]
    return scene.add.image(x,y,'estudiantes',nombre).setScale(.19).setDepth(y)
  })
  if (!resuelto) {
    const pararEspera = p.averia ? undefined : animarEspera(scene,fila)
    const desorden = () => {
      kiosco.setFrame('papel')
      titulo.setText('TURNOS EMITIDOS').setColor('#ffb1b8')
      numeros.setText('81 · 82 · 83')
      papeleo(scene,leo)
    }
    if (p.averia) {
      desorden()
      control.setFrame(2)
      reaccionar(scene,fila,false)
    }
    else {
      titulo.setText('PUESTO K2 · EN LÍNEA')
      numeros.setText('Turno 80')
      scene.time.delayedCall(1400,()=>{
        impresora()
        kiosco.setFrame('impresion')
        numeros.setText('Turno 81')
      })
      scene.time.delayedCall(2400,()=>{
        p.averia = true
        p.guardar()
        if (leo.anims.currentAnim?.key==='leo-espera') {
          leo.once('animationcomplete-leo-susto',()=>leo.play('leo-espera'))
          leo.play('leo-susto')
        }
        desorden()
        control.setFrame(1)
        numeros.setText('81 · 82')
        pararEspera?.()
        reaccionar(scene,fila,true)
        atasco(scene)
        impresora()
      })
      scene.time.delayedCall(2920,()=>{
        control.setFrame(2)
        numeros.setText('81 · 82 · 83')
        impresora()
      })
    }
  } else {
    control.setFrame(2)
    kiosco.setFrame('papel')
    fila.forEach((persona,i)=>scene.tweens.add({
      targets:persona,y:'-=7',duration:125,delay:95+i*120,yoyo:true,ease:'Quad.easeOut'
    }))
    scene.time.delayedCall(420,()=>{
      kiosco.setFrame('confirmado')
      control.setFrame(3)
      titulo.setText('Atendiendo 81').setFontSize(40)
      numeros.setText('Siguiente 84').setFontSize(38)
      // La estudiante sale por la parte posterior de la fila. Las demás avanzan una plaza.
      const primera=[fila[0],sombras[0]]
      scene.tweens.add({targets:primera,y:318,duration:300,onComplete:()=>{
        scene.tweens.add({targets:primera,x:1015,y:385,duration:1030,ease:'Sine.easeInOut'})
        fila.slice(1).forEach((persona,i)=>{
          const [x,y] = lugares[i]
          scene.tweens.add({targets:[persona,sombras[i+1]],x,y,duration:510,delay:i*125,ease:'Sine.easeOut'})
        })
      }})
    })
  }
  return leo
}
