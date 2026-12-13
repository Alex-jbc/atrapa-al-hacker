// Regenera los recursos de distribución desde la raíz con Node 22 y FFmpeg con libwebp.
import { execFileSync } from 'node:child_process'
import { readdirSync, statSync, mkdirSync } from 'node:fs'
import { dirname, join, sep } from 'node:path'

const origen = 'arte/originales'
let bytes = 0
for (const ruta of readdirSync(origen,{recursive:true})) {
  const nombre = ruta.split(sep).join('/')
  if (!nombre.endsWith('.png') || ['puerta.png','characters/poses.png'].includes(nombre)) continue
  const entrada = join(origen,ruta)
  const salida = join('public/assets',ruta.replace(/\.png$/,'.webp'))
  const fondo = nombre.startsWith('backgrounds/') || /^caso-02\/(digital|sala)\.png$/.test(nombre)
  const portada = nombre.startsWith('covers/')
  // Conservar el tamaño de los atlas con coordenadas y pivotes. No reescalar sprites.
  const ancho = fondo ? 1280 : portada ? (nombre.includes('03') ? 960 : 576) : 0
  const filtro = ancho ? 'scale='+ancho+':'+(fondo?720:ancho)+':flags=lanczos,format=yuv420p' : 'format=yuva420p'
  mkdirSync(dirname(salida),{recursive:true})
  execFileSync(process.env.FFMPEG || 'ffmpeg',[
    '-hide_banner','-loglevel','error','-y','-i',entrada,'-vf',filtro,'-frames:v','1',
    '-c:v','libwebp','-quality',ancho?'92':'95','-compression_level','5',salida
  ],{windowsHide:true})
  const tamano=statSync(salida).size
  bytes+=tamano
  console.log(salida,tamano)
}
console.log('Bytes para distribución:',bytes)
