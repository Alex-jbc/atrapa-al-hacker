import type Phaser from 'phaser'
import { el, ui } from './ui'

// Un dedo controla ambos ejes. El teclado y el mando comparten el mismo
// movimiento en la escena, incluidas las colisiones y el guardado al parar.
export function mando(escena:Phaser.Scene) {
  const eje={x:0,y:0}
  const pad=document.createElement('div')
  pad.id='mando'
  pad.className='tactil'
  pad.setAttribute('role','group')
  pad.setAttribute('aria-label','Desliza para mover al auditor')
  pad.innerHTML='<span>▲</span><span>▶</span><span>▼</span><span>◀</span><i></i>'
  ui.append(pad)
  const palanca=pad.querySelector('i')!
  let dedo:number|undefined
  function mover(e:PointerEvent) {
    if(e.pointerId!==dedo) return
    const rect=pad.getBoundingClientRect()
    const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
    const distancia=Math.hypot(x,y)
    const factor=Math.min(1,rect.width*.28/Math.max(1,distancia))
    palanca.style.transform='translate('+Math.round(x*factor)+'px,'+Math.round(y*factor)+'px)'
    eje.x=Math.abs(x)>Math.max(6,distancia*.38)?Math.sign(x):0
    eje.y=Math.abs(y)>Math.max(6,distancia*.38)?Math.sign(y):0
  }
  function parar() {
    dedo=undefined
    eje.x=eje.y=0
    palanca.style.transform=''
  }
  pad.onpointerdown=e=>{
    if(dedo!==undefined) return
    e.preventDefault()
    el<HTMLInputElement>('orden')?.blur()
    dedo=e.pointerId
    pad.setPointerCapture(dedo)
    mover(e)
  }
  pad.onpointermove=mover
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId===dedo) parar()
  }
  window.addEventListener('blur',parar)
  window.addEventListener('resize',parar)
  document.addEventListener('visibilitychange',parar)
  escena.events.once('shutdown',()=>{
    window.removeEventListener('blur',parar)
    window.removeEventListener('resize',parar)
    document.removeEventListener('visibilitychange',parar)
  })
  return eje
}
