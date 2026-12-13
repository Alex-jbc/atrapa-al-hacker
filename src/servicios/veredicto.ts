/// <reference types="vite/client" />
import type { Partida } from '../juego/partida'

const remota = import.meta.env.VITE_VEREDICTO_URL?.trim()
export const servicio = remota ? 'API remota' : import.meta.env.DEV ? 'Ensayo local' : 'API sin configurar'

export async function verificar(p: Partida, signal: AbortSignal) {
  const url = remota || (import.meta.env.DEV ? '/veredicto' : '')
  if (!url) throw new Error('Configura VITE_VEREDICTO_URL')
  const res = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    signal,
    body: JSON.stringify({casoId:p.casoId, hipotesis:p.hipotesis, evidencias:[...p.seleccion],
      comparacion:p.casoId>0 ? p.comparacion : undefined})
  })
  if (!res.ok) throw new Error('No se pudo evaluar el informe')
  const datos = await res.json()
  if (typeof datos?.correcto !== 'boolean' || typeof datos.mensaje !== 'string') throw new Error('Veredicto inválido')
  return datos as {correcto:boolean, mensaje:string, motivo?:string}
}
