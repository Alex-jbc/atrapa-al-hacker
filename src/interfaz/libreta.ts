import type Phaser from 'phaser'
import type { Partida } from '../juego/partida'
import { el, panel, ui } from './ui'
import { servicio, verificar } from '../servicios/veredicto'
import './libreta.css'

const inscripciones = [
  ['Operación de R17','OP-44','OP-45','OP-46','OP-47'],
  ['N.º de reintentos','0','1','2','3'],
  ['Turno del primer reintento','80','81','82','83','84']
]
const custodia = [
  ['Inicio del ensayo','18:19','18:20','18:21','18:23'],
  ['Destino autorizado de V3','DEMO','INVITADO','ARCHIVO'],
  ['Hora del envío a pausar','18:20','18:21','18:22','18:23']
]
const consejos:Record<string,string> = {
  ensayo:'Distingue la prueba de sonido del inicio del ensayo en el registro de HB.',
  destino:'Revisa el destino que el inventario autoriza para la bóveda.',
  envio:'Busca la hora en la línea del envío que decidiste pausar.',
  operacion:'Sigue el código OP que acompaña a R17, incluso cuando cambia la hora.',
  reintentos:'El envío inicial cuenta como un envío. Solo los intentos posteriores son reintentos.',
  turno:'Anota la hora del primer reintento y busca en el servidor qué turno se creó para esa operación.'
}

export function libreta(scene: Phaser.Scene, p: Partida, cerrar: () => void) {
  const n = p.cantidad
  const tercero = p.casoId===2
  const preguntas = tercero ? custodia : inscripciones
  const asesor = ['Lina','Leo','Mara'][p.casoId]
  const apoyo = tercero ? '¿Qué prueba el inventario? ¿Qué registró cada sistema?' : 'Sigue R17 en las tres carpetas. Las horas te indican el orden.'
  const incompleto = tercero ? 'Necesito una decisión y tres pruebas del incidente.' : p.casoId ? 'Necesito una hipótesis y tres pruebas distintas sobre R17.' :
    'Me falta una comparación. Necesito saber qué se jugó y qué se mostró.'
  const fondo = [...ui.children] as HTMLElement[]
  fondo.forEach(n => n.inert = true)
  const capa = panel(`<header><h2>Libreta de pruebas</h2><span>${servicio}</span>
    <button id="cerrar"><kbd>Esc</kbd> Volver</button></header>
    <p>${p.caso.goal}</p>
    ${p.casoId>0 ? `<div class="comparacion">${preguntas.map(([titulo,...opciones],i)=>
      `<label>${titulo}<select id="dato${i}"><option value="">Elegir</option>${opciones.map(valor=>
        `<option ${valor===p.comparacion[i] ? 'selected' : ''}>${valor}</option>`).join('')}</select></label>`).join('')}</div>` : ''}
    <div class="columnas">
      <div><h3>Elige una hipótesis</h3>
        ${p.caso.choices.map((opcion,i)=>`<label><input name="decision" type="radio" value="${i}"
          ${p.hipotesis===i ? 'checked' : ''}>${opcion}</label>`).join('')}
        <details><summary>Necesito una pista</summary>${p.casoId && p.stats.intentos ? apoyo : p.caso.hint}</details>
      </div>
      <div><h3>Adjunta ${n===2 ? "dos":"tres"} pruebas · <span id="contador"></span></h3>
        ${[...p.pistas.keys()].map(ruta=>`<label><input type="checkbox" value="${ruta}"
          ${p.seleccion.has(ruta) ? 'checked' : ''}><span><strong>${ruta}${p.parciales.has(ruta) ? ' · Parcial' : ''}</strong></span></label>`).join('') ||
          `<p>${tercero ? 'Habla con Mara y revisa la placa de Honey Bear.' : p.casoId ? 'Habla con Leo y visita K2.' : 'Habla con Lina y usa el portátil junto al marcador.'} Lee archivos con cat o busca coincidencias con grep.</p>`}
      </div>
    </div>
    <footer><div id="respuesta" role="status"></div><button id="enviar">Enviar informe</button></footer>`)
  capa.classList.add('libreta')
  // Un conteo incluye el término escrito. Insertarlo siempre como texto.
  capa.querySelectorAll<HTMLInputElement>('input[type=checkbox]').forEach(c=>{
    c.nextElementSibling!.append(p.pistas.get(c.value)!)
  })
  if (p.casoId) capa.classList.add('segundo')
  if (tercero) capa.classList.add('custodia')
  const enviar = el<HTMLButtonElement>('enviar')
  const mensaje = el('respuesta')
  let consulta: AbortController | undefined
  const campos = capa.querySelectorAll<HTMLInputElement>('input')

  const datos = [...capa.querySelectorAll('select')]
  datos.forEach((dato,i)=>{
    p.comparacion[i] = dato.value
    dato.onchange = () => {
      p.comparacion[i] = dato.value
      editar()
    }
  })
  const ayuda = capa.querySelector('details')!
  ayuda.ontoggle = () => {
    if (ayuda.open && capa.isConnected) { p.stats.ayudas++; p.guardar() }
  }

  function actualizar() {
    const completo = p.seleccion.size === n
    el('contador').textContent = p.seleccion.size + '/' + n
    campos.forEach(c => c.disabled = !!consulta || (c.type === 'checkbox' && !c.checked && completo))
    datos.forEach(d=>d.disabled=!!consulta)
    const faltanDatos = datos.some(d=>!d.value)
    enviar.disabled = !!consulta || !completo || p.hipotesis < 0 || faltanDatos
    if (!consulta && enviar.disabled) mensaje.textContent = completo && faltanDatos ?
      (tercero ? 'Mara · Completa los horarios y el destino autorizado.' : 'Leo · Completa los tres datos de R17 comparando las horas y la operación.') : asesor+' · '+incompleto
  }

  function limpiar() {
    if (consulta) {
      consulta.abort()
      if (!p.desenlace) p.suspender(false)
    }
    window.removeEventListener('keydown', tecla,true)
  }

  function salir() {
    scene.events.off('shutdown',limpiar)
    limpiar()
    fondo.forEach(n => n.inert = false)
    capa.remove()
    // Un veredicto favorable cambia de escena. Solo restaurar el foco al cancelar.
    if (!p.desenlace) cerrar()
  }
  function tecla(e: KeyboardEvent) {
    if (e.key === 'Escape' || e.key.toLowerCase() === 'f') {
      e.stopPropagation()
      if (!e.repeat) salir()
    }
  }
  scene.events.once('shutdown',limpiar)
  window.addEventListener('keydown',tecla,true)
  el('cerrar').onclick = salir
  el('cerrar').focus()
  campos.forEach(c => c.onchange = () => {
    if (c.type === 'radio') p.hipotesis = Number(c.value)
    else if (c.checked) p.seleccion.add(c.value)
    else p.seleccion.delete(c.value)
    editar()
  })
  function editar() {
    mensaje.textContent = ''
    mensaje.classList.remove('rechazo')
    p.guardar()
    enviar.textContent = 'Enviar informe'
    actualizar()
  }
  actualizar()
  enviar.onclick = async () => {
    if (consulta || enviar.disabled) return
    p.suspender(true)
    mensaje.classList.remove('rechazo')
    consulta = new AbortController()
    const timer = window.setTimeout(() => consulta?.abort(), 12000)
    actualizar()
    enviar.textContent = 'Verificando…'
    mensaje.textContent = ''
    try {
      const resultado = await verificar(p,consulta.signal)
      if (!capa.isConnected) return
      p.stats.intentos++
      if (resultado.correcto) {
        p.resolver(resultado.mensaje)
        salir()
        if (scene.scene.key === 'Sala') scene.scene.restart(p)
        else scene.scene.start('Sala',p)
      } else {
        const motivo = resultado.motivo
        const detalle = tercero ? consejos[motivo ?? ''] ?? (motivo==='pruebas'
          ? 'Necesito la regla de custodia, el registro de la alarma y el de los envíos.'
          : '¿El envío que quieres detener sigue activo y contradice el inventario?') : p.casoId ? consejos[motivo ?? ''] ?? '¿Cuántas veces pulsó la estudiante? ¿Cuántos turnos distintos guardó el sistema?' :
          motivo === 'hipotesis' ? 'Si eso ocurrió, ¿cómo explicas la hora de publicación y el destino del envío?' :
          motivo === 'pruebas' ? 'La vista previa nos da una pista. ¿Dónde quedó registrado lo que recibió la pantalla?' : resultado.mensaje
        mensaje.textContent = asesor+' · '+detalle
        mensaje.classList.add('rechazo')
        if (p.casoId) ayuda.lastChild!.textContent = apoyo
      }
    } catch {
      mensaje.textContent = servicio === 'API sin configurar' ? 'Falta configurar la URL del veredicto.' :
        'No pudimos enviar el informe. Guardamos tu selección para reintentar.'
    } finally {
      window.clearTimeout(timer)
      consulta = undefined
      if (capa.isConnected) {
        enviar.textContent = 'Reintentar'
        p.suspender(false)
        actualizar()
        enviar.focus()
      }
    }
  }
}
