import type Phaser from 'phaser'
import { el, panel, ui } from './ui'
import './guia.css'

const iniciales = [
  ['ls','Lista puertas y archivos.'],
  ['cd carpeta','Entra en una carpeta.','cd '],
  ['cat archivo','Lee un archivo completo.','cat '],
  ['grep texto archivo','Filtra las líneas que contienen el texto.','grep '],
  ['cd ..','Sube un nivel. Con cd vuelves a la raíz.'],
  ['ls -a','Incluye elementos ocultos.'],
  ['help','Resume los comandos.']
]

type Lugar = 'inicio' | 'caso' | 'terminal'

export function abrirGuia(escena: Phaser.Scene, lugar: Lugar, continuar: (ejemplo?: string) => void, id=0) {
  const ejemplos = iniciales.slice()
  if (id>0) ejemplos.splice(4,0,['grep -c texto archivo','Cuenta las líneas que coinciden.','grep -c '])
  const terminal = lugar === 'terminal'
  const inicio = lugar === 'caso'
  const foco = document.activeElement as HTMLElement | null
  const fondo = Array.from(ui.children) as HTMLElement[]
  fondo.forEach(n => n.inert = true)
  const capa = panel(`
    <header><h2>Guía del auditor</h2><span>FERIA UNIVERSITARIA &nbsp; / &nbsp; 0${id+1}</span></header>
    <div class="manual">
      <section><div class="tactil ayuda-movil">Desliza el mando para caminar. Toca la acción al acercarte. En la terminal, toca el campo de texto y usa ↵ para ejecutar. Abre Libreta para enviar el informe.</div>
        <h3>En la sala</h3>
        <div><kbd>W A S D</kbd> Camina hasta ${['Lina','Leo','Mara'][id]}.</div>
        <div><kbd>E</kbd> ${id===2 ? 'Habla con Mara y lee la placa.' : id ? 'Habla con Leo o la estudiante.' : 'Habla con ella.'}</div>
        <div><kbd>T</kbd> Abre el portátil junto al ${id===2 ? 'panel V3' : id ? 'puesto K2' : 'marcador'}.</div>
        <h3>En la investigación</h3>
        <div><kbd>Esc</kbd> Deja de escribir.</div>
        <div><kbd>F</kbd> Consulta la libreta.</div>
        <div><kbd>T</kbd> Vuelve a la sala.</div>
        <p>${id===2 ? 'Contrasta los registros y el inventario. Justifica tu decisión con tres pruebas.' : id ? 'Compara horarios, identifica la operación y adjunta tres pruebas a tu hipótesis.' : 'Elige una hipótesis y adjunta dos pruebas distintas.'}</p>
      </section>
      <section><h3>&gt;_ Comandos de la terminal</h3>
        <p>${terminal ? 'Elige un comando y completa los datos antes de pulsar Enter.' : 'Sustituye carpeta, texto y archivo por lo que descubras.'}</p>
        ${ejemplos.map(([comando, uso],i) => `<div class="ejemplo">
          ${terminal ? `<button data-ejemplo="${i}">${comando}</button>` : `<code>${comando}</code>`}
          <span>${uso}</span></div>`).join('')}
      </section>
    </div>
    <footer><span>${inicio ? 'Tab completa · ↑ ↓ historial · Guía disponible en la terminal.' : 'Tab completa · ↑ ↓ historial · Esc para volver.'}</span>
    <button id="continuar">${inicio ? 'Empezar caso' : terminal ? 'Volver a escribir' : 'Volver al menú'}　▶</button></footer>`)
  capa.classList.add('guia-auditor')
  capa.setAttribute('role','dialog')
  capa.setAttribute('aria-label','Guía del auditor')
  capa.setAttribute('aria-modal','true')

  function limpiar() {
    window.removeEventListener('keydown',tecla,true)
    escena.events.off('shutdown',limpiar)
    fondo.forEach(n => n.inert = false)
    capa.remove()
  }
  function tecla(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      limpiar()
      if (inicio) foco?.focus()
      else continuar()
    } else if (e.key.startsWith('Arrow')) {
      e.stopPropagation()
      e.preventDefault()
      const botones = Array.from(capa.querySelectorAll('button'))
      const indice = botones.findIndex(b => b === document.activeElement)
      const avance = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1
      botones[(indice+avance+botones.length)%botones.length].focus()
    }
  }
  window.addEventListener('keydown',tecla,true)
  escena.events.once('shutdown',limpiar)
  if (id) el('continuar').classList.add('boton-kit')
  el('continuar').onclick = () => { limpiar(); continuar() }
  capa.querySelectorAll<HTMLButtonElement>('[data-ejemplo]').forEach(b => {
    b.onclick = () => { limpiar(); const ejemplo = ejemplos[Number(b.dataset.ejemplo)]; continuar(ejemplo[2] ?? ejemplo[0]) }
  })
  el('continuar').focus({preventScroll:true})
}
