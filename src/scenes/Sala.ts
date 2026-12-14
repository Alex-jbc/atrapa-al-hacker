import Phaser from 'phaser'
import { mando } from '../interfaz/mando'
import { archivo, montarCustodia } from '../casos/custodia/custodia'
import { dividir, interferencia, rastro } from '../motor/intrusion'
import { captura, cierre } from '../casos/custodia/captura'
import { ambiente } from '../motor/ambiente'
import { abrirPortatil } from '../motor/portatil'
import { celebrar, reflejos } from '../casos/marcador/efectosSala'
import { Postura, prepararPersonaje } from '../motor/personaje'
import { transitable } from '../juego/suelo'
import { primerPlano, retrato } from '../interfaz/retrato'
import { crearLina } from '../casos/marcador/lina'
import { inscripciones, montarFila } from '../casos/inscripciones/inscripciones'
import { impresora } from '../motor/musica'
import { Partida, disponible } from '../juego/partida'
import { el, panel, pantalla, ui } from '../interfaz/ui'
import { libreta } from '../interfaz/libreta'
import './sala.css'
import { cargar, listo, prepararCaso } from '../motor/carga'

const feria = { sala:'backgrounds/case-01.webp', lina:'characters/lina-dialogo.webp', medalla:'characters/lina-medalla.webp' }
const compartidas = {
  auditor:'characters/player/walk.webp', reposo:'characters/player/idle-front.webp',
  apertura:'characters/player/laptop-open.webp', null:'caso-03/null.webp'
}

export class Sala extends Phaser.Scene {
  private eje!: ReturnType<typeof mando>
  private jugador!: Phaser.GameObjects.Sprite
  private sombra!: Phaser.GameObjects.Ellipse
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>
  private postura!: Postura
  private asesor!: Phaser.GameObjects.Sprite
  private terminarDialogo?: () => void
  private partida!: Partida
  private caminando = false
  private modo = ''
  private aviso = ''

  constructor() { super('Sala') }

  private get segundo() { return this.partida.casoId===1 }
  private get tercero() { return this.partida.casoId===2 }
  private get imagenes() { return {...compartidas,...(this.segundo || this.tercero ? {indicios:'characters/indicios.webp'} : {}),
    ...(this.tercero && this.partida.desenlace ? {
    fiesta:'caso-03/fiesta.webp', red:'caso-02/digital.webp', puerta:'puertas.webp'
  } : {}),...(this.tercero ? archivo : this.segundo ? inscripciones : feria)} }
  init(p:Partida) { this.partida = p }
  preload() {
    prepararCaso(this,this.partida.casoId)
    cargar(this,this.imagenes)
  }

  create(p: Partida) {
    this.modo = 'carga'
    this.time.paused=false
    this.tweens.resumeAll()
    if (!listo(this,this.imagenes,p)) return
    this.modo = this.aviso = ''
    if (!this.tercero) this.add.image(640, 360, this.segundo ? 'fila' : 'sala').setDisplaySize(1280, 720)
    prepararPersonaje(this)
    dividir(this,'null',3,2)
    if (p.digital && !p.desenlace) {
      this.modo = 'carga'
      this.scene.start('Digital',p)
      return
    }
    p.iniciar(this)
    if (!this.tercero) ambiente(this,this.segundo)
    this.caminando = false
    if (this.tercero) this.asesor = montarCustodia(this,p)
    else if (this.segundo) this.asesor = montarFila(this,p)
    else {
      reflejos(this)
      this.asesor = crearLina(this)
    }
    this.terminarDialogo = undefined
    if (p.casoId===0 && p.desenlace) celebrar(this)
    this.sombra = this.add.ellipse(p.x,p.y-4,59,13,0x120423,.48)
    this.jugador = this.add.sprite(p.x,p.y,'auditor',1)
    if (this.segundo) this.jugador.setDepth(p.y)
    this.postura = new Postura(this.jugador,.46,p.fila)
    this.teclas = this.input.keyboard!.addKeys('W,A,S,D', false) as typeof this.teclas
    pantalla(this, `<div class="caso marco"><i>CASO 0${p.casoId+1}</i>${p.caso.title}</div>
      ${this.tercero ? '<div class="turnos" role="status">'+(p.desenlace?'T09 en pausa':'Dos envíos activos')+'</div>' : this.segundo ? '<div class="turnos" aria-label="Panel de turnos"></div>' : `<div class="equipo azul">AZUL<span>${p.desenlace ? 1 : 3}</span></div>
      <div class="equipo verde">VERDE<span>${p.desenlace ? 3 : 1}</span></div>`}
      <button class="tactil" id="pausar" aria-label="Pausar">Ⅱ</button>
      <button id="pruebas"><kbd>F</kbd> Pistas · ${p.pistas.size}</button>
      <button id="accion" class="marco"></button>
      <div id="destino">${p.hablo ? '▼' : '!'}</div>
      <div class="controles marco"><kbd>W A S D</kbd> Mover　<kbd>Esc</kbd> Pausa</div>`, e => {
      if (e.repeat) return
      const k = e.key.toLowerCase()
      if (this.modo==='fin' && k==='escape') el('omitir')?.click()
      if (this.modo === 'dialogo' && k==='e') el('seguir').click()
      else if (this.modo==='dialogo' && k==='escape') this.cerrar()
      else if (this.modo === 'pausa' && k === 'escape') this.cerrar()
      else if (!this.modo) this.accion(k)
    })
    if (this.tercero) el('destino').classList.add('archivo')
    if (this.segundo) {
      if (!p.testigo && !p.desenlace) ui.insertAdjacentHTML('beforeend','<div id="testigo" hidden>…</div>')
      el('destino').classList.add('fila')
      el('accion').classList.add('boton-kit')
      ui.querySelector('.turnos')!.textContent = p.desenlace ? 'Atendiendo 81 · Siguiente 84' : '81 · 82 · 83'
    }
    const capa=document.createElement('div')
    capa.className='marcas'
    ui.querySelectorAll('.equipo,#destino,#testigo').forEach(elemento=>capa.append(elemento))
    ui.prepend(capa)
    this.eje=mando(this)
    interferencia(this,p)
    el('pausar').onclick=()=>this.accion('escape')
    el('pruebas').onclick = () => this.accion('f')
    el('accion').onclick = () => this.accion(this.cercaMostrador() || this.cercaTestigo() || this.cercaOso() ? 'e' : 't')
    if (p.desenlace && p.casoId>0) {
      this.modo = 'fin'
      ui.querySelectorAll('#destino,#accion,.controles,#pruebas,#mando,#pausar').forEach(e=>e.remove())
      if(this.tercero) captura(this,()=>cierre(this,p))
      else this.time.delayedCall(1850,()=>this.final())
    }
    else if (p.desenlace) this.final()
    else this.guia()
    this.cameras.main.fadeIn(260)
  }

  private cercaOso() {
    return this.tercero && Math.abs(this.jugador.x-238)<141 && this.jugador.y<496
  }
  private cercaMostrador() { return this.jugador.x > 914 && this.jugador.y < 495 }
  private cercaTestigo() {
    return this.segundo && Math.abs(this.jugador.x-497)<53 && Math.abs(this.jugador.y-405)<93
  }
  private cercaTerminal() {
    if (this.tercero) return Math.abs(this.jugador.x-640)<140 && this.jugador.y<469
    if (this.segundo) return Math.abs(this.jugador.x-406)<104 && this.jugador.x<=443 && Math.abs(this.jugador.y-376)<155
    return Math.abs(this.jugador.x - 700) < 157 && this.jugador.y < 426
  }

  private guia() {
    const hablo = this.partida.hablo
    const quien = ['Lina','Leo','Mara'][this.partida.casoId]
    const buscarOso = this.tercero && hablo && !this.partida.testigo
    const aviso = this.cercaMostrador() ? '<kbd>E</kbd> Hablar con '+quien :
      this.cercaOso() ? '<kbd>E</kbd> Leer placa de Honey Bear' :
      buscarOso ? '← Revisa el osito' :
      this.cercaTestigo() ? '<kbd>E</kbd> Hablar con la estudiante' :
      !hablo ? 'Habla con '+quien+' →' : this.cercaTerminal() ? '<kbd>T</kbd> Abrir portátil' :
      this.tercero ? 'Acércate al panel V3' : this.segundo ? 'Acércate al kiosco K2' : 'Acércate al marcador'
    if (aviso !== this.aviso) {
      el('destino').classList.toggle('objetivo',hablo)
      el('destino').classList.toggle('osito',buscarOso)
      el('destino').hidden = buscarOso ? this.cercaOso() : hablo && this.cercaTerminal()
      if (el('testigo')) el('testigo').hidden = !hablo || this.partida.testigo
      this.aviso = aviso
      el('accion').innerHTML = aviso
      el<HTMLButtonElement>('accion').disabled = !(this.cercaMostrador() || this.cercaTestigo() || this.cercaOso() || (hablo && !buscarOso && this.cercaTerminal()))
    }
  }

  private cerrar() {
    if (this.modo==='pausa') {
      this.time.paused=false
      this.asesor.anims.resume()
      this.tweens.resumeAll()
      this.partida.suspender(false)
    }
    this.terminarDialogo?.()
    this.terminarDialogo = undefined
    ui.querySelector('.capa')?.remove()
    this.modo = ''
    this.guia()
  }

  private accion(k: string) {
    if (this.modo) return
    const p = this.partida
    if (k==='e' && this.cercaOso()) {
      this.modo = 'dialogo'
      const placa = panel(`<h2>Honey Bear · HB</h2><p>«Soy el osito de prácticas. Mi campana anuncia el inicio del ensayo. Mi reloj y el de V3 marcan la misma hora».</p>
        <button id="seguir">Entendido　[E]</button>`)
      this.terminarDialogo = primerPlano(this,placa,'oso')
      p.testigo = true
      this.events.emit('placa')
      p.guardar()
      this.aviso = ''
      el('seguir').onclick = () => this.cerrar()
      el('seguir').focus()
    } else if (k==='e' && this.cercaTestigo()) {
      this.modo = 'dialogo'
      const testimonio = panel(`<h2>Estudiante · Turno 81</h2>
        <p>«Pulsé una vez. Decía “esperando confirmación”. Cuando quise guardar mi turno, ya tenía tres. ¿Perdí mi lugar?»</p>
        <button class="boton-kit" id="seguir">Continuar　[E]</button>`)
      this.terminarDialogo = primerPlano(this,testimonio,'testigo')
      p.testigo = true
      el('testigo')?.remove()
      p.guardar()
      el('seguir').onclick = () => this.cerrar()
      el('seguir').focus()
    } else if (k === 'e' && this.cercaMostrador()) {
      this.modo = 'dialogo'
      const frase = this.segundo && p.testigo
        ? '«La escuchaste. Pulsó una vez y aquí tengo tres turnos distintos. Si llamo al 82, ¿quién va a contestar?»'
        : p.caso.line
      const dialogo = panel(`<h2>${p.caso.voice}</h2><p id="frase">${frase}</p>
        <button id="seguir">Continuar　[E]</button>`)
      if (this.segundo) el('seguir').className = 'boton-kit'
      this.terminarDialogo = retrato(this.asesor,dialogo)
      el('seguir').onclick = () => {
        if (this.segundo || this.tercero) {
          this.terminarDialogo?.()
          this.terminarDialogo = primerPlano(this,dialogo,this.segundo ? 'leo' : 'mara')
        }
        el('frase').textContent = this.tercero && p.testigo
          ? '«Ya leíste la placa. Compara la hora del ensayo con los envíos de V3. Tengo que proteger la lista sin detener el programa de la feria».'
          : p.caso.mission ?? p.caso.goal
        el('seguir').textContent = this.tercero ? (p.testigo ? 'Ir a V3　[E]' : 'Buscar a Honey Bear　[E]') : this.segundo ? 'Ir a K2　[E]' : 'Ir al marcador　[E]'
        el('seguir').onclick = () => {
          p.hablo = true
          p.guardar()
          this.aviso = ''
          el('destino').textContent = '▼'
          this.cerrar()
        }
      }
      el('seguir').focus()
    } else if (k === 't' && p.hablo && (!this.tercero || p.testigo) && this.cercaTerminal()) {
      this.modo = 'conexion'
      el('testigo')?.remove()
      el('destino').hidden = el('accion').hidden = true
      abrirPortatil(this,this.jugador,() => this.scene.start('Digital',p))
    } else if (k === 'f') {
      this.modo = 'libreta'
      libreta(this,p,() => this.cerrar())
    } else if (k === 'escape') {
      this.modo = 'pausa'
      p.suspender(true)
      this.time.paused=true
      this.asesor.anims.pause()
      this.tweens.pauseAll()
      panel(`<h2>Pausa</h2><p>${p.caso.goal}</p><button id="seguir">Continuar</button>
        <button id="salir">Volver al menú</button>`)
      el('seguir').onclick = () => this.cerrar()
      el('seguir').focus()
      el('salir').onclick = () => this.scene.start('Menu',{casos:false})
    }
  }

  private final() {
    this.modo = 'fin'
    ui.querySelectorAll('#destino,#accion,.controles,#pruebas,#mando,#pausar').forEach(e => e.remove())
    const p = this.partida
    const fin = panel(`<h2>¡Caso resuelto!</h2><p id="desenlace"></p>
      <div id="resumen" hidden></div>
      <div id="accionesFin"><button id="salir">Menú principal</button> <button id="elegir">Elegir caso</button></div>`)
    fin.classList.add('fin')
    retrato(this.asesor,fin,true)
    el('desenlace').textContent = p.desenlace
    el('salir').onclick = () => this.scene.start('Menu',{casos:false})
    el('elegir').onclick = () => this.scene.start('Menu',{casos:true})
    el('salir').focus()
    this.time.delayedCall(1900,() => {
      const s = p.stats
      const segundos = Math.floor(s.ms/1000)
      const tiempo = [Math.floor(segundos/60),segundos%60].map(n=>String(n).padStart(2,'0')).join(':')
      const resumen = el('resumen')
      resumen.innerHTML = `<div class="metricas">
        <span>Tiempo activo <b>${tiempo}</b></span><span>Pistas <b>${p.pistas.size}/${p.total}</b></span>
        <span>Comandos <b>${s.comandos}</b></span><span>Errores de consola <b>${s.errores}</b></span>
        <span>Ayudas <b>${s.ayudas}</b></span><span>Intentos <b>${s.intentos}</b></span></div>
        ${s.intentos===1 ? '<strong>★ A la primera</strong>' : ''}`
      resumen.hidden = false
      el('accionesFin').insertAdjacentHTML('beforeend',' <button id="repetir">Repetir</button>')
      el('repetir').onclick = () => this.scene.restart(new Partida(p.casoId))
      if (p.casoId===1) {
        resumen.insertAdjacentHTML('beforeend','<div class="puente">Idempotencia · Si se repite la misma operación, el servidor debe devolver el turno original.</div>')
      }
      resumen.insertAdjacentHTML('beforeend','<div class="huella">'+rastro[p.casoId]+'</div>')
      if (disponible(p.casoId+1)) {
        if (!this.segundo) impresora()
        const llamada = this.segundo ? 'Mara · «Leo, recibí la lista del turno 81. ¿Por qué suena el osito?»' :
          'Leo · «¿Te queda un minuto? Acabo de entregar tres turnos a la misma persona».'
        resumen.insertAdjacentHTML('beforeend','<div class="puente">'+llamada+'</div>')
        el('accionesFin').insertAdjacentHTML('beforeend',' <button id="siguiente">Caso 0'+(p.casoId+2)+' ▶</button>')
        el('siguiente').onclick = () => this.scene.start('Menu',{casos:true, abrir:p.casoId+1})
      }
    })
  }

  update(_tiempo: number, delta: number) {
    if (this.modo === 'conexion' || this.modo === 'carga') return
    const { W, A, S, D } = this.teclas
    const x = this.eje.x || Number(D.isDown) - Number(A.isDown)
    const y = this.eje.y || Number(S.isDown) - Number(W.isDown)
    const p = this.partida
    if (this.modo || (!x && !y)) {
      if (this.caminando) { this.caminando = false; p.guardar() }
      this.postura.reposar(p.fila,delta)
      return
    }
    p.fila = y ? (y > 0 ? 0 : 3) : (x < 0 ? 1 : 2)
    const paso = 245 * Math.min(delta, 50) / 1000 / Math.hypot(x, y)
    if (transitable(p.x + x*paso, p.y,p.casoId)) p.x += x*paso
    // Al rozar la curva de una zapatilla, seguir el contorno sin atascarse.
    else if (this.segundo && x && !y && p.x>449 && p.x<780 && p.y>380 && p.y<473) {
      const lado = p.y > 405+(p.x-497)*.19 ? 1 : -1
      if (transitable(p.x,p.y+paso*lado,p.casoId)) p.y+=paso*lado
    }
    if (transitable(p.x, p.y + y*paso,p.casoId)) p.y += y*paso
    if (this.jugador.x === p.x && this.jugador.y === p.y) {
      this.postura.reposar(p.fila,delta)
      return
    }
    this.caminando = true
    this.postura.caminar(p.fila)
    this.jugador.setPosition(p.x,p.y)
    if (this.segundo) this.jugador.setDepth(p.y)
    this.sombra.setPosition(p.x,p.y-4)
    this.guia()
  }
}
