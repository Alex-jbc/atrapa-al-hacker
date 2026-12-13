import type Phaser from 'phaser'
import { Partida, victorias } from '../../juego/partida'
import { el, panel, ui } from '../../interfaz/ui'
import { posesPuerta, prepararPuertas } from '../../motor/puertas'
import { campana, pulsoNull } from '../../motor/musica'
import './captura.css'

const ventanas=[...posesPuerta].reverse()
const mensajes=[
  'T09 en pausa · El programa sigue su camino.',
  'NØ intenta salir por la última puerta.',
  'La firma de T09 coincide con la sesión de NULL.',
  'Sesión aislada · Padrón protegido.'
]

// El veredicto y las estadísticas ya están guardados cuando arranca la secuencia.
// Un único reloj de escena controla la carrera, el cierre y la jaula.
export function captura(scene:Phaser.Scene,final:()=>void) {
  prepararPuertas(scene)
  ui.insertAdjacentHTML('beforeend','<section id="secuencia"><button id="omitir">Omitir</button><p role="status" id="relato"></p></section>')
  el('omitir').focus({preventScroll:true})
  const capa=scene.add.container(0,0).setDepth(2000).setVisible(false)
  const fondo=scene.add.image(640,360,'red').setDisplaySize(1280,720)
  const puerta=scene.add.image(982,445,'puerta','abierta').setOrigin(.5,1).setDisplaySize(339,321)
  const salida=scene.add.text(982,228,'SALIDA',{fontFamily:'"Jersey 10"',fontSize:'38px',color:'#fff2bd'}).setOrigin(.5)
  const auditor=scene.add.image(190,451,'auditor',9).setScale(.64)
  const actor=scene.add.image(434,466,'null',2).setOrigin(.5,1).setDisplaySize(216,216)
  const rayos=scene.add.graphics()
  const titulo=scene.add.text(640,60,'NØ   /   NULL',{fontFamily:'"Jersey 10"',fontSize:'56px',
    color:'#ff7cda',stroke:'#0c0a26',strokeThickness:7}).setOrigin(.5)
  capa.add([fondo,puerta,salida,auditor,actor,rayos,titulo])
  let terminado=false
  const cerrar=()=>{
    if(terminado)return
    terminado=true
    reloj.remove()
    capa.destroy(true)
    el('secuencia').remove()
    final()
  }
  const fase=(i:number)=>{
    el('relato').textContent=mensajes[i]
    el('secuencia').dataset.fase=String(i)
    if(i===0)campana(true)
    if(i===1)pulsoNull()
    if(i===3)pulsoNull(true)
  }
  fase(0)
  let n=0
  const reloj=scene.time.addEvent({delay:50,loop:true,callback:()=>{
    n++
    if(n===160) {cerrar();return}
    if(n<30) return
    if(n===30){capa.setVisible(true);fase(1)}
    if(n>=43 && n<76) {
      const t=(n-43)/32
      actor.setFrame(3+Math.floor(n/3)%2).setPosition(434+278*t,466-Math.abs(Math.sin(t*6*Math.PI))*11)
    }
    if(n>=43 && n<59) {
      auditor.setFrame(8+Math.floor((n-43)/2)%4).setX(190+(n-43)*9)
    }
    if(n>=59 && n<=68)auditor.setTexture('apertura',Math.floor((n-59)/3)).setScale(.64*254/537)
    if(n>=70 && n<=79)puerta.setFrame(ventanas[Math.floor((n-70)/3)])
    if(n===76){actor.setFrame(5);salida.setText('CERRADA').setColor('#68ffdb');fase(2)}
    if(n===120){titulo.setText('¡HACKER ATRAPADO!').setColor('#75ffdc');fase(3)}
    rayos.clear()
    if(n>=67 && n<106) {
      const x=377+Math.min(1,(n-67)/9)*186
      const alpha=Math.min(1,(106-n)/14)
      rayos.lineStyle(10,0x36effc,alpha*.32).lineBetween(377,424,x,424)
      rayos.lineStyle(4,0x50ffdf,alpha).lineBetween(377,424,x,424)
      rayos.fillStyle(0xf7fff9,alpha).fillRect(x-4,420,10,10)
    }
    if(n<76) {
      // Fragmentos de señal a la espalda de NULL.
      for(let i=0;i<13;i++) {
        const avance=(n*7+i*31)%110
        rayos.fillStyle(i%3 ? 0xff45c7 : 0x51faff,1-avance/110)
          .fillRect(actor.x-43-avance,310+i*11,8+i%4*4,4)
      }
      return
    }
    const h=Math.min(1,(n-76)/34)
    const color=n>=120 ? 0x64ffea : 0xffdc4b
    const y=463-258*h
    rayos.lineStyle(4,color,.84).strokeEllipse(712,463,296,60)
    rayos.lineStyle(5,color).strokeEllipse(712,y,296,60)
    for(let i=-3;i<=3;i++){
      const x=712+i*44
      const dy=Math.sqrt(1-(i*44/148)**2)*30
      rayos.lineStyle(12,color,.17).lineBetween(x,463+dy,x,y+dy)
      rayos.lineStyle(3,color,.78).lineBetween(x,463+dy,x,y+dy)
      rayos.fillStyle(0xffffff).fillRect(x-3,y+dy-3,6,6)
    }
    for(let i=0;i<20;i++){
      const t=(n*4+i*17)%100
      rayos.fillStyle(color,1-t/100).fillRect(553+i*17,465-t*h*3,4,7)
    }
  }})
  el('omitir').onclick=cerrar
}

function duracion(ms:number) {
  const segundos=Math.floor(ms/1000)
  return [Math.floor(segundos/60),segundos%60].map(v=>String(v).padStart(2,'0')).join(':')
}

export function cierre(scene:Phaser.Scene,p:Partida) {
  const totales=[...victorias.values()].reduce((s,v)=>({
    ms:s.ms+v.ms, intentos:s.intentos+v.intentos, comandos:s.comandos+v.comandos,
    ayudas:s.ayudas+v.ayudas, errores:s.errores+v.errores
  }),{ms:0,intentos:0,comandos:0,ayudas:0,errores:0})
  const fin=panel(`<h2>¡Hacker atrapado!</h2>
    <div class="insignias" aria-label="Insignias de los tres casos">
      <span>★ Acta verificada</span><span>★ Fila en orden</span><span>★ Padrón protegido</span>
    </div>
    <div class="grupo">
      <img src="/assets/caso-03/fiesta.webp" alt="Lina, Leo, el auditor y Mara celebran con Honey Bear">
      <div><strong>Auditor de élite</strong><p id="desenlace"></p>
      <div class="firma-final">NØ · NULL · Sesión aislada</div></div>
    </div>
    <div id="resumen">
      <div>Feria completada · Última victoria de cada caso</div>
      <div class="metricas">
        <span>Tiempo activo <b>${duracion(totales.ms)}</b></span>
        <span>Comandos <b>${totales.comandos}</b></span><span>Intentos <b>${totales.intentos}</b></span>
        <span>Ayudas <b>${totales.ayudas}</b></span><span>Errores de consola <b>${totales.errores}</b></span>
        <span>Casos <b>${victorias.size}/3</b></span>
      </div>
      <div class="balance">Caso 03 · ${duracion(p.stats.ms)} · Pistas ${p.pistas.size}/${p.total} · Comandos ${p.stats.comandos} · Errores ${p.stats.errores} · Ayudas ${p.stats.ayudas} · Intentos ${p.stats.intentos} ${p.stats.intentos===1?'· ★ A la primera':''}</div>
    </div>
    <div id="accionesFin"><button id="salir">Menú principal</button>
      <button id="elegir">Elegir caso</button> <button id="repetir">Repetir</button>
      <button id="rever">Ver captura</button></div>`)
  fin.classList.add('victoria')
  el('desenlace').textContent=p.desenlace
  el('salir').onclick=()=>scene.scene.start('Menu',{casos:false})
  el('elegir').onclick=()=>scene.scene.start('Menu',{casos:true})
  el('repetir').onclick=()=>scene.scene.restart(new Partida(p.casoId))
  el('rever').onclick=()=>{fin.remove();captura(scene,()=>cierre(scene,p))}
  el('salir').focus({preventScroll:true})
}
