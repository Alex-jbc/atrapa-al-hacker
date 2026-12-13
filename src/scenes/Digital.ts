import Phaser from 'phaser'
import { mando } from '../interfaz/mando'
import { compacta } from '../interfaz/pantalla'
import { prepararPuertas } from '../motor/puertas'
import { visita } from '../motor/intrusion'
import { cielo } from '../motor/cielo'
import { retorno } from '../motor/retorno'
import { completar, Historial } from '../juego/edicion'
import { abrirGuia } from '../interfaz/guia'
import { Partida } from '../juego/partida'
import { ejecutar } from '../juego/terminal'
import { libreta } from '../interfaz/libreta'
import { el, pantalla, ui } from '../interfaz/ui'
import { Postura } from '../motor/personaje'
import './digital.css'
import { cargar, listo } from '../motor/carga'

const imagenes = { puerta:'puertas.webp', archivos:'archivos.webp' }

export class Digital extends Phaser.Scene {
  private p!: Partida
  private eje!: ReturnType<typeof mando>
  private avatar!: Phaser.GameObjects.Sprite
  private objetos!: Phaser.GameObjects.Container
  private puertas = new Map<string,Phaser.GameObjects.Sprite>()
  private historial!: Historial
  private entrada!: HTMLInputElement
  private ocupado = false
  private postura!: Postura
  private fila = 3
  private duda!: HTMLElement
  private ocultarDuda?: Phaser.Time.TimerEvent
  private teclas!: Record<string,Phaser.Input.Keyboard.Key>

  constructor() { super('Digital') }

  private get usaRed() { return this.p.casoId>0 }
  private get recursos() {
    return {...imagenes,...(this.usaRed ? {red:'caso-02/digital.webp'} : {digital:'backgrounds/digital.webp'})}
  }
  init(p:Partida) { this.p = p }
  preload() { cargar(this,this.recursos) }

  create(p: Partida) {
    this.ocupado = true
    if (!listo(this,this.recursos,p)) return
    p.iniciar(this)
    this.historial = new Historial(p.historial)
    this.ocupado = false
    this.add.image(640,360,this.usaRed ? 'red' : 'digital').setDisplaySize(1280,720)
    cielo(this,this.usaRed,this.puertas)
    if (p.casoId===2) {
      this.add.text(640,21,'HB   /   CUSTODIA   ·   V3',{fontFamily:'"Jersey 10"',fontSize:'29px',
        backgroundColor:'#1b123c',color:'#ffda6c',padding:{x:14,y:4}}).setOrigin(.5,0)
    }
    this.objetos = this.add.container(0,0)
    this.fila = 3
    this.avatar = this.add.sprite(this.usaRed && p.directorio ? 316 : 525,450,'auditor',13)
    this.postura = new Postura(this.avatar,.56,this.fila)
    this.teclas = this.input.keyboard!.addKeys('W,A,S,D',false) as typeof this.teclas
    prepararPuertas(this)
    const archivos = this.textures.get('archivos')
    if (!archivos.has('txt')) {
      archivos.add('txt',0,109,28,704,837)
      archivos.add('log',0,959,28,704,837)
    }
    // Phaser ejecuta los listeners en orden. Desconectar blur antes de que
    // pantalla retire la guía y el campo que aún puede tener el foco.
    this.events.once('shutdown',() => {
      this.puertas.clear()
      this.entrada.onfocus = this.entrada.onblur = null
      this.ocultarDuda = undefined
    })
    pantalla(this, `<h2 class="terminal">&gt;_ TERMINAL</h2>
      <div class="marcas"><div id="duda" hidden aria-hidden="true">?</div></div>
      <div class="barra"><button id="manualDigital">Guía</button> <button id="pistas"></button> <button id="sala"><kbd>T</kbd> Volver</button></div>
      <div id="guia" class="marco"></div>
      <section id="consola" class="marco"><div id="registro" role="log"></div>
      <div class="linea"><span id="ruta"></span><input aria-label="Comando" id="orden" autocomplete="off"
      autocapitalize="off" autocorrect="off" enterkeyhint="go" spellcheck="false" maxlength="100">
        <button class="tactil" id="ejecutar" aria-label="Ejecutar comando">↵</button></div>
        <div class="tactil" id="atajos"><button id="autocompletar">Tab</button>
        <button id="anterior" aria-label="Comando anterior">↑</button>
        <button id="posterior" aria-label="Comando siguiente">↓</button>
        <button id="ocultar">Ocultar teclado</button></div></section>`, e => this.teclado(e))
    this.eje=mando(this)
    this.duda = el('duda')
    this.ocultarDuda = undefined
    this.entrada = el<HTMLInputElement>('orden')
    this.entrada.oninput = () => this.historial.soltar()
    el('manualDigital').onclick = () => {
      if (this.ocupado) return
      this.ocupado = true
      abrirGuia(this,'terminal',ejemplo => {
        this.ocupado = false
        if (ejemplo) { this.historial.soltar(); this.entrada.value = ejemplo }
        this.entrada.focus()
      },p.casoId)
    }
    el('sala').onclick = () => this.volver()
    el('pistas').onclick = () => this.informe()
    el('consola').onclick = e => {
      if (!this.ocupado && !(e.target as HTMLElement).closest('button,#registro')) this.entrada.focus()
    }
    el('ejecutar').onclick=()=>{ if(!this.ocupado) this.procesar() }
    el('ocultar').onclick=()=>this.entrada.blur()
    for (const id of ['autocompletar','anterior','posterior']) {
      el(id).onclick=()=>{
        if(this.ocupado) return
        if(id==='autocompletar') {
          if(completar(p,this.entrada,s=>this.escribir(s,'anterior'))) this.historial.soltar()
        } else this.historial.navegar(this.entrada,id==='anterior'?-1:1)
        this.entrada.focus({preventScroll:true})
      }
    }
    this.entrada.onfocus = this.entrada.onblur = () => {
      if (this.entrada.isConnected) this.guia()
    }
    this.dibujar()
    this.escribir(p.stats.comandos ? 'Sesión recuperada · help para ver comandos.' :
      `Escribe ls y pulsa ${compacta() ? '↵' : 'Enter'} para descubrir las puertas. Usa help para ver ejemplos.`)
    if(p.casoId===2 && !p.stats.comandos) {
      this.escribir('NULL · «Puedes detener un envío… ¿pero sabes cuál?»','intruso')
      visita(this,true)
    }
    if (!compacta()) this.entrada.focus()
    this.cameras.main.fadeIn(220)
  }

  private teclado(e: KeyboardEvent) {
    if (this.ocupado || e.repeat || e.isComposing) return
    if (e.target === this.entrada) {
      if (e.key === 'Escape') this.entrada.blur()
      if (e.key === 'Enter') this.procesar()
      if (e.key === 'Tab' && !e.shiftKey && completar(this.p,this.entrada,s=>this.escribir(s,'anterior'))) {
        this.historial.soltar()
        e.preventDefault()
      }
      if (e.key==='ArrowUp' || e.key==='ArrowDown') {
        e.preventDefault()
        this.historial.navegar(this.entrada,e.key==='ArrowUp' ? -1 : 1)
      }
      return
    }
    if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault()
      this.entrada.focus()
    }
    if (e.key.toLowerCase() === 'f') this.informe()
    if (e.key === 'Escape' || e.key.toLowerCase() === 't') this.volver()
  }

  private volver() {
    if (this.ocupado) return
    this.ocupado = true
    this.p.digital = false
    this.scene.start('Sala',this.p)
  }

  private informe() {
    if (this.ocupado) return
    this.ocupado = true
    this.entrada.blur()
    libreta(this,this.p,() => {
      this.ocupado = false
      this.entrada.focus()
    })
  }

  private guia() {
    const p = this.p
    const escribiendo = document.activeElement === this.entrada
    el('guia').innerHTML = escribiendo ? '<kbd>Esc</kbd> Controlar al auditor　·　Después, <kbd>F</kbd> Informe' :
      '<kbd>W A S D</kbd> Mover　<kbd>Enter</kbd> Escribir　<kbd>F</kbd> Informe　<kbd>T</kbd> Sala'
    el('pistas').textContent = 'Libreta · ' + p.pistas.size
    this.entrada.placeholder = compacta() ? 'Comando…' : escribiendo ? 'Escribe un comando…' : 'Pulsa Enter para escribir'
  }

  private escribir(texto: string, clase = '') {
    const registro = el('registro')
    const linea = document.createElement('div')
    linea.textContent = texto
    linea.className = clase
    registro.append(linea)
    while (registro.childElementCount > 60) registro.firstChild?.remove()
    registro.scrollTop = registro.scrollHeight
  }

  private procesar() {
    const orden = this.entrada.value.trim()
    if (!orden) return
    this.entrada.value = ''
    const p = this.p
    this.historial.registrar(orden)
    p.stats.comandos++
    if (orden==='help') p.stats.ayudas++
    this.escribir(el('ruta').textContent + ' ' + orden,'anterior')
    const { listado, ocultos } = p
    const r = ejecutar(p,orden)
    this.escribir(r.texto,r.error ? 'fallo' : '')
    if (r.error) p.stats.errores++
    p.guardar()
    if (r.error) {
      this.ocultarDuda?.remove()
      this.duda.hidden = false
      this.moverDuda()
      this.ocultarDuda = this.time.delayedCall(650,() => { this.duda.hidden = true })
    } else if (r.destino !== undefined) this.cruzar(r.destino)
    else {
      // Evitar recrear textos y gráficos para help, errores o segundas lecturas.
      if (listado !== p.listado || ocultos !== p.ocultos || r.archivo) this.dibujar()
      if (r.archivo) {
        this.escribir('✓ En la libreta · ' + r.archivo, 'guardado')
        this.guardar(r.archivo)
        if(p.casoId===1 && r.archivo==='servidor/entradas.log'){
          visita(this,false)
          this.escribir('NØ · «Vas aprendiendo, auditor».','intruso')
        }
      }
    }
  }

  private moverDuda() {
    this.duda.style.transform = `translate(${Math.round(this.avatar.x)-20}px,${Math.round(this.avatar.y)-204}px)`
  }

  private guardar(ruta: string) {
    // En pantalla compacta el registro ya confirma la lectura.
    if(compacta()) return
    const hoja = document.createElement('div')
    hoja.className = 'hoja-dorada'
    const aviso = document.createElement('div')
    aviso.className = 'pista-nueva'
    aviso.textContent = '✓ ' + ruta.split('/').pop()
    ui.append(hoja,aviso)
    hoja.onanimationend = hoja.onanimationcancel = () => hoja.remove()
    aviso.onanimationend = aviso.onanimationcancel = () => aviso.remove()
  }

  private puerta(nombre: string) {
    const indice = Object.keys(this.p.caso.rooms).indexOf(nombre)
    return 640 + (indice-1)*(this.usaRed ? 380 : 370)
  }

  private rotulo(x: number,y: number,texto: string,tamano=36,color='#fff0c5') {
    const etiqueta = this.add.text(x,y,texto,{fontFamily:'"Jersey 10", monospace',fontSize:tamano+'px',color,
      align:'center',stroke:'#120e29',strokeThickness:4}).setOrigin(.5)
    this.objetos.add(etiqueta)
  }

  private dibujar() {
    const p = this.p
    this.puertas.clear()
    this.objetos.removeAll(true)
    this.guia()
    el('ruta').textContent = 'auditor:/' + p.directorio + '$'
    if (!p.directorio) {
      if (!p.listado) {
        this.rotulo(640,154,'ls',92,'#54ffda')
        this.rotulo(640,215,'Revela los directorios',35)
        return
      }
      for (const dir of Object.keys(p.caso.rooms)) {
        const x = this.puerta(dir)
        const h = x === 640 ? 294 : 246
        const puerta = this.add.sprite(x,this.usaRed ? 425 : 410,'puerta','cerrada').setOrigin(.5,1).setDisplaySize(h*1.08,h)
        this.puertas.set(dir,puerta)
        this.objetos.add(puerta)
        this.rotulo(x,(this.usaRed ? 425 : 410)-h*.685,dir, x === 640 ? 44 : 36)
      }
      this.rotulo(640,83,'cd + nombre de carpeta   ·   Tab para completar',30,'#6bffeb')
    } else {
      this.rotulo(640,115,'/ ' + p.directorio,58)
      const nombres = Object.keys(p.caso.rooms[p.directorio]).filter(n => p.ocultos || !n.startsWith('.'))
      this.rotulo(640,164,nombres.length ? 'cat para leer   ·   grep para filtrar   ·   cd para volver' : 'Sin archivos visibles',32,'#6bffeb')
      if (!nombres.length) this.rotulo(640,251,'· · ·',94,'#ffd44b')
      nombres.forEach((n,i) => {
        const x = 640 + 260*(i-(nombres.length-1)/2)
        const leido = p.pistas.has(p.directorio+'/'+n)
        const tipo = n.endsWith('.log') ? 'log' : 'txt'
        const hoja = this.add.image(x,257,'archivos',tipo).setScale(.145)
        this.objetos.add(hoja)
        this.rotulo(x,339,n,35)
        if (leido) this.rotulo(x,378,'En la libreta',26,'#51ffde')
      })
    }
  }

  private cruzar(destino: string) {
    this.ocupado = true
    this.entrada.readOnly = true
    this.duda.hidden = true
    const x = this.puerta(destino || this.p.directorio)
    if (!destino) {
      retorno(this,this.avatar,x,()=>{
        this.p.directorio = ''
        this.p.listado = true
        this.p.ocultos = false
        this.p.guardar()
        this.dibujar()
      },()=>this.retomar())
      return
    }
    if (!this.p.listado) {
      this.p.listado = true
      this.dibujar()
    }
    this.puertas.get(destino)?.play('abrir-puerta')
    this.avatar.setDepth(2)
    this.postura.caminar(x < this.avatar.x ? 1 : 2)
    this.tweens.add({targets:this.avatar,x,y:448,duration:Math.max(380,Math.abs(this.avatar.x-x)*1.2),onComplete:()=>{
      this.postura.caminar(3)
      this.tweens.add({targets:this.avatar,y:362,scale:.32,alpha:0,duration:650,ease:'Quad.easeIn',onComplete:()=>{
        const p = this.p
        p.directorio = destino
        p.ocultos = false
        p.guardar()
        this.dibujar()
        this.avatar.setPosition(this.usaRed ? 316 : 457,447).setAlpha(1)
        this.retomar()
      }})
    }})
  }

  private retomar() {
    this.fila = 0
    this.postura.reposar(this.fila,0)
    this.ocupado = this.entrada.readOnly = false
    this.entrada.focus()
  }

  update(_time: number, delta: number) {
    if (this.ocupado) return
    const {W,A,S,D} = this.teclas
    const x = this.eje.x || +D.isDown - +A.isDown
    const y = this.eje.y || +S.isDown - +W.isDown
    if (document.activeElement === this.entrada || (!x && !y)) {
      this.postura.reposar(this.fila,delta)
      return
    }
    const paso = 240*Math.min(50,delta)/1000/Math.hypot(x,y)
    this.avatar.x = Phaser.Math.Clamp(this.avatar.x+x*paso,143,1137)
    this.avatar.y = Phaser.Math.Clamp(this.avatar.y+y*paso,414,450)
    this.fila = y ? (y>0?0:3) : (x>0?2:1)
    this.postura.caminar(this.fila)
    if (!this.duda.hidden) this.moverDuda()
  }
}
