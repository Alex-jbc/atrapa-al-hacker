// Motivo original en 8 compases. Una sola salida para melodía y bajo.
let contexto: AudioContext | undefined
let salida: GainNode
let paso = 0
let siguiente = 0
export const musica = { volumen: 36, silencio: false }

function nota(midi: number, inicio: number, duracion: number, nivel: number) {
  if (!contexto || !midi) return
  const osc = contexto.createOscillator()
  const env = contexto.createGain()
  osc.type = midi < 55 ? 'triangle' : 'square'
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12)
  env.gain.setValueAtTime(0, inicio)
  env.gain.linearRampToValueAtTime(nivel, inicio + .015)
  env.gain.exponentialRampToValueAtTime(.0001, inicio + duracion)
  osc.connect(env).connect(salida)
  osc.start(inicio)
  osc.stop(inicio + duracion)
}

function secuencia() {
  if (!contexto || contexto.state !== 'running') return
  siguiente = Math.max(siguiente, contexto.currentTime)
  while (siguiente < contexto.currentTime + .25) {
    const base = [45,41,48,43,45,41,38,43][Math.floor(paso / 8)]
    const melodia = [76,0,72,74,0,79,76,0, 72,69,0,72,76,0,74,0,
      67,0,72,76,79,0,81,0, 79,74,0,71,0,74,76,0]
    if (paso % 2 === 0) nota(base + (paso % 8 === 6 ? 7 : 0), siguiente, .55, .16)
    nota(melodia[paso % 32], siguiente, .36, .045)
    paso = (paso + 1) % 64
    siguiente += .175
  }
}

export function ajustar() {
  if (contexto) salida.gain.setTargetAtTime(musica.silencio || document.hidden ? 0 : musica.volumen / 100, contexto.currentTime, .02)
}
export function iniciarAudio() {
  if (!contexto && window.AudioContext) {
    contexto = new AudioContext()
    salida = contexto.createGain()
    salida.connect(contexto.destination)
    ajustar()
    window.setInterval(secuencia, 100)
    document.addEventListener('visibilitychange', ajustar)
  }
  if (contexto?.state === 'suspended') void contexto.resume()
}
export function impresora() {
  if (!contexto || musica.silencio) return
  const ahora = contexto.currentTime
  for (let i=0;i<9;i++) nota(i%2 ? 78 : 62,ahora+i*.053,.043,.04)
}

export function campana(fin:boolean) {
  if (!contexto || musica.silencio) return
  const motivo = fin ? [72,76,79,84,88] : [84,76,84]
  const ahora = contexto.currentTime
  motivo.forEach((tono,i)=>nota(tono,ahora+i*.165,.32,.07))
}

// La firma de NULL y la respuesta del auditor comparten el volumen del juego.
export function pulsoNull(resuelto=false) {
  if (!contexto || musica.silencio) return
  const ahora=contexto.currentTime
  const tonos=resuelto ? [57,64,69,72,76,81] : [61,73,60,42,37]
  tonos.forEach((midi,i)=>nota(midi,ahora+i*(resuelto ? .116:.065),resuelto ? .38:.16,.076))
}
