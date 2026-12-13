import type Phaser from 'phaser'
import { firma } from '../motor/intrusion'
import { pulsoNull } from '../motor/musica'
import { ui } from './ui'
import './portada.css'

// Una sola transformación mantiene el marcador y los pies unidos al auditorio.
// En vertical se reserva la zona inferior para los botones.
function encuadrar(fondo:HTMLElement,arte:HTMLElement) {
  const w=fondo.clientWidth,h=fondo.clientHeight
  const vertical=document.documentElement.classList.contains('compacta') &&
    !document.documentElement.classList.contains('apaisada')
  const escala=vertical ? Math.min(h*.57/720,w/580) : Math.max(w/1280,h/720)
  const x=(w-1280*escala)*(vertical ? .79 : .66)
  const y=vertical ? h*(h<640 ? .66 : .68)-720*escala :
    Math.min((h-720*escala)*.5,h-666*escala)
  arte.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) scale('+escala+')'
}

export function animarPortada(scene:Phaser.Scene) {
  const fondo=ui.querySelector<HTMLElement>('.portada')!
  fondo.innerHTML=`<div class="auditorio" data-pose="0">
    <div class="televisor"><div class="emision">
      <div class="mascara"><img alt="" draggable="false"></div><span>${firma}</span>
    </div></div>
    <div class="reflejo-tv"></div><div class="piloto"></div>
    <div class="sombra-auditor"></div><div class="auditor-menu"></div>
  </div>`
  const arte=fondo.querySelector<HTMLElement>('.auditorio')!
  const imagen=arte.querySelector('img')!
  const observar=new ResizeObserver(()=>encuadrar(fondo,arte))
  observar.observe(fondo)
  encuadrar(fondo,arte)
  const reducir=matchMedia('(prefers-reduced-motion: reduce)')
  let paso=0,proxima=26
  // A 8 Hz solo se cambia la celda al pasar a otra pose.
  const reloj=scene.time.addEvent({delay:125,loop:true,callback:()=>{
    if(document.hidden || reducir.matches || ui.querySelector('.capa'))return
    paso++
    if(paso===12)imagen.src='/assets/caso-03/null.webp'
    const t=paso-proxima
    const disponible=imagen.naturalWidth>0
    if(t===0 && disponible)pulsoNull()
    let pose=paso%28<17?0:1
    if(t>=0 && t<20)pose=t<2 || t>=18 ? 1 : t<5 || t>=15 || !disponible ? 2 : 3
    if(t===20)proxima=paso+96+Math.floor(Math.random()*73)
    const senal=!disponible || t<0 || t>14 ? '' :
      t<2 || t>12 ? 'ruido' : t===8 || t===9 ? 'guino' : 'null'
    if(arte.dataset.pose!==String(pose))arte.dataset.pose=String(pose)
    if(senal!==arte.dataset.senal)arte.dataset.senal=senal
  }})
  function limpiar() {
    observar.disconnect()
    reloj.remove()
    scene.events.off('shutdown',limpiar)
  }
  scene.events.once('shutdown',limpiar)
  return limpiar
}
