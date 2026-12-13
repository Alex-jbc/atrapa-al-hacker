import { ui } from './ui'

export function compacta() {
  return document.documentElement.classList.contains('compacta')
}

// Phaser conserva las coordenadas de los pies y las colisiones en 1280 × 720.
// La interfaz compacta ocupa el área segura y escala solo el mundo y sus marcas.
export function configurarVista() {
  const raiz=document.documentElement
  const juego=document.querySelector<HTMLElement>('#juego')!
  const visual=window.visualViewport
  const tactil=matchMedia('(pointer: coarse)')
  function ajustar() {
    const ancho=visual?.width ?? innerWidth
    const alto=visual?.height ?? innerHeight
    if (visual && visual.scale>1.01) return
    const movil=tactil.matches || ancho<1000 || alto<560 || ancho<alto
    raiz.classList.toggle('compacta',movil)
    raiz.style.setProperty('--escala',String(Math.min(ancho/1280,alto/720)))
    raiz.style.setProperty('--alto',alto+'px')
    raiz.style.setProperty('--inicio',(visual?.offsetTop ?? 0)+'px')
    if (!movil) return
    const w=juego.clientWidth,h=juego.clientHeight
    const horizontal=w>h*1.28
    raiz.classList.toggle('apaisada',horizontal)
    const digital=ui.dataset.escena==='Digital'
    const lateral=digital && horizontal && w>=620
    raiz.classList.toggle('lateral',lateral)
    const area=lateral ? w*.52 : w
    const arriba=digital ? 54 : horizontal ? 0 : 76
    const disponible=h-arriba-(digital ? lateral ? 0 : Math.min(227,h*.45) : horizontal ? 0 : Math.min(184,h*.33))
    const escala=Math.min(area/1280,Math.max(0,disponible)/(digital ? 500 : 720))
    const y=arriba+(disponible-escala*(digital?500:720))*(digital ? .25 : .5)
    juego.style.setProperty('--mapa',String(escala))
    juego.style.setProperty('--x',Math.round((area-1280*escala)/2)+'px')
    juego.style.setProperty('--y',Math.round(y)+'px')
    juego.style.setProperty('--consola-y',Math.round(y+escala*496)+'px')
  }
  const cambios=new MutationObserver(ajustar)
  cambios.observe(ui,{attributes:true,attributeFilter:['data-escena']})
  visual?.addEventListener('resize',ajustar)
  visual?.addEventListener('scroll',ajustar)
  window.addEventListener('resize',ajustar)
  tactil.addEventListener('change',ajustar)
  ajustar()
}
