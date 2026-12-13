import Phaser from 'phaser'
import { animarPortada } from '../interfaz/portada'
import { abrirGuia } from '../interfaz/guia'
import casos from '../casos.json'
import { ajustar, musica } from '../motor/musica'
import { el, panel, pantalla, ui } from '../interfaz/ui'
import { Partida, pendiente, disponible, implementados, victorias } from '../juego/partida'

export class Menu extends Phaser.Scene {
  private detenerPortada?: () => void
  constructor() { super('Menu') }

  create(datos: { casos?: boolean, abrir?:number }) {
    this.detenerPortada=undefined
    pantalla(this, '', e => {
      if (e.repeat) return
      if (e.key === 'Escape') {
        if (el('reanudar')) this.casos()
        else if (ui.querySelector('.capa')) this.inicio()
        else if (el('casos')) this.inicio()
      }
      if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key) || e.target instanceof HTMLInputElement) return
      const botones = [...ui.querySelectorAll<HTMLElement>('.capa button:not([hidden]), nav:not([inert]) button:not(:disabled)')]
      const i = botones.indexOf(document.activeElement as HTMLElement)
      const dir = ['ArrowDown','ArrowRight'].includes(e.key) ? 1 : -1
      if (botones.length) botones[(i + dir + botones.length) % botones.length].focus()
    })
    if (datos?.casos) {
      this.casos()
      if (datos.abrir !== undefined) this.abrir(datos.abrir)
    }
    else this.inicio()
  }

  private inicio() {
    this.detenerPortada?.()
    ui.innerHTML = `<div class="fondo portada" aria-hidden="true"></div>
      <h1>ATRAPA AL<span>HACKER</span></h1>
      <nav class="inicio"><button id="jugar">Jugar</button><button id="opciones">Opciones</button>
      <button id="creditos">Créditos</button></nav>
      <button id="manual" class="plano">&gt;_ Guía de comandos</button>
      <button id="musica" class="plano"></button>`
    this.detenerPortada=animarPortada(this)
    el('manual').onclick = () => abrirGuia(this,'inicio',() => el('jugar').focus())
    el('jugar').focus()
    el('jugar').onclick = () => this.casos()
    el('opciones').onclick = () => this.detalle(true)
    el('creditos').onclick = () => this.detalle(false)
    this.sonido()
    el('musica').onclick = () => this.silenciar()
  }

  private sonido() {
    el('musica').textContent = musica.silencio || !musica.volumen ? '♫  Música OFF' : '♫  Música ON'
    if (el('mute')) el('mute').textContent = musica.silencio ? 'Activar música' : 'Silenciar'
    if (el('nivel')) el('nivel').textContent = musica.volumen + '%'
  }

  private silenciar() {
    musica.silencio = !musica.silencio
    if (!musica.silencio && !musica.volumen) musica.volumen = 36
    ajustar()
    this.sonido()
  }

  private detalle(opciones: boolean) {
    ui.querySelector('nav')!.inert = true
    el('musica').inert = true
    el('manual').inert = true
    panel(opciones ? `<h2>Opciones</h2>
      <label>Volumen de música · <span id="nivel"></span>
      <input id="vol" type="range" min="0" max="100" value="${musica.volumen}"></label>
      <button id="mute"></button> <button id="volver">Volver</button>` :
      `<h2>Créditos</h2><p>Alexander Jorge Bastidas Ceron<br>Diseño y desarrollo del juego</p>
      <p>Hackatón de Código Facilito · Reto 4</p>
      <p>Arte asistido por IA · Música original con Web Audio<br>Jersey 10 · Phaser 3</p>
      <p class="cita">«Cada carpeta es una puerta, cada archivo es una pista y cada comando te acerca a la verdad»</p>
      <button id="volver">Volver</button>`)
    if (opciones) {
      this.sonido()
      const vol = el<HTMLInputElement>('vol')
      vol.oninput = () => {
        musica.volumen = vol.valueAsNumber
        musica.silencio = !musica.volumen
        ajustar()
        this.sonido()
      }
      el('mute').onclick = () => {
        this.silenciar()
        vol.value = String(musica.volumen)
      }
    }
    el('volver').onclick = () => this.inicio()
    el(opciones ? 'vol' : 'volver').focus()
  }

  private casos() {
    this.detenerPortada?.()
    this.detenerPortada=undefined
    let elegido = 0
    ui.innerHTML = `<div class="fondo difuso"></div><h2 class="titulo">Elige un caso</h2>
    <nav id="casos">${casos.map((c,i) => {
      const repeticion = victorias.has(i) && !!pendiente(i)
      const estado = i>=implementados ? 'Próximamente' : !disponible(i) ? 'Completa el caso 0'+i :
        repeticion ? 'Resuelto · Repetición en curso' : pendiente(i) ? 'En curso' : victorias.has(i) ? 'Resuelto' : 'Disponible'
      return `<button class="tarjeta" ${disponible(i) ? '' : 'disabled'} id="caso${i+1}">
        <img class="arte" alt="" draggable="false" src="/assets/covers/case-0${i+1}-cover.webp">
        ${disponible(i) ? '' : `<svg class="candado" viewBox="0 0 22 24" aria-hidden="true" shape-rendering="crispEdges">
          <path fill="#180b32" d="M6 0h10v2h2v2h2v6h2v12h-2v2H2v-2H0V10h2V4h2V2h2z"/>
          <path fill="#fff2ac" d="M6 2h10v2h2v7h-3V5H7v6H4V4h2z"/>
          <path fill="#eb8525" d="M2 10h18v12H2z"/><path fill="#ffca38" d="M2 10h18v10H2z"/>
          <path fill="#fff6a2" d="M2 10h18v2H2z"/><path fill="#281134" d="M9 13h4v4h-1v2h-2v-2H9z"/>
        </svg>`}
        <span class="numero${repeticion ? ' repeticion' : ''}">CASO 0${i+1} · ${estado}</span>${c.title}</button>`
    }).join('')}</nav>
    <div class="pie"><button id="volver" class="plano"><kbd>Esc</kbd> Volver</button>
    <span>${victorias.size===casos.length ? 'Feria completa · Los tres casos resueltos' : disponible(2) ? '03 · Custodia de archivos abierta' : 'Resuelve cada caso para abrir el siguiente.'}</span>
    <button class="plano" id="abrir"><kbd>Enter</kbd> Investigar</button></div>`
    el('volver').onclick = () => this.inicio()
    casos.forEach((_,i)=>{
      const tarjeta = el('caso'+(i+1))
      tarjeta.onfocus = () => elegido=i
      tarjeta.onclick = () => this.abrir(i)
    })
    el('abrir').onclick = () => this.abrir(elegido)
    el('caso1').focus()
  }

  private abrir(id:number) {
    if (!disponible(id)) return
    const guardada = pendiente(id)
    const comenzar = () => abrirGuia(this,'caso',() => this.scene.start('Sala',new Partida(id)),id)
    if (!guardada) return comenzar()
    ui.querySelector('nav')!.inert = true
    ui.querySelector<HTMLElement>('.pie')!.inert = true
    const dialogo = panel(`<h2>${guardada.caso.title}</h2>
      <p>${guardada.digital ? 'Terminal · /'+guardada.directorio : 'Sala'} · ${guardada.pistas.size} pistas guardadas</p>
      <button id="reanudar">Continuar</button> <button id="reiniciar">Reiniciar</button>
      <button id="cancelar">Volver</button>`)
    el('cancelar').onclick = () => this.casos()
    el('reanudar').onclick = () => this.scene.start('Sala',guardada)
    el('reanudar').focus()
    el('reiniciar').onclick = () => {
      dialogo.querySelector('p')!.textContent = '¿Borrar el avance de esta partida? Conservarás tus victorias y casos desbloqueados.'
      el('reanudar').hidden = true
      el('cancelar').focus()
      el('reiniciar').textContent = 'Sí, reiniciar'
      el('reiniciar').onclick = () => {
        this.casos()
        el('caso'+(id+1)).focus()
        comenzar()
      }
    }
  }
}
