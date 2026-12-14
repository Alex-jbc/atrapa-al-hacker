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
  // Alinear ojos, manos y pies antes de reducir cada hoja a celdas cuadradas.
  // Mara tiene 480 px entre centros. Honey Bear tiene 602 px entre centros.
  const edicion = {
    // Los centros de la testigo están en x=406 y x=1110. Separar las
    // columnas antes de reescalar evita un salto al abrir la boca.
    'caso-02/testigo.png':'split[a][b];[a]crop=512:1024:150:0[izq];[b]crop=512:1024:854:0[der];[izq][der]hstack,scale=512:512:flags=lanczos,format=yuva420p',
    'characters/indicios.png':'scale=768:512:flags=lanczos,format=yuva420p',
    'menu/auditorio.png':'scale=1280:720:flags=lanczos,format=yuv420p',
    'menu/auditor.png':'scale=928:464:flags=lanczos,format=yuva420p',
    'caso-03/custodia.png':'scale=1280:720:flags=lanczos,format=yuv420p',
    'caso-03/mara.png':'crop=1440:1024:66:0,scale=864:576:flags=lanczos,format=yuva420p',
    'caso-03/bear.png':'crop=1204:1204:22:4,scale=448:448:flags=lanczos,format=yuva420p',
    'caso-03/null.png':'scale=672:448:flags=lanczos,format=yuva420p',
    'caso-03/fiesta.png':'scale=960:480:flags=lanczos,format=yuva420p'
  }
  if(process.argv.includes('--custodia') && !nombre.startsWith('caso-03/'))continue
  if(process.argv.includes('--menu') && !nombre.startsWith('menu/'))continue
  if(process.argv.includes('--indicios') && !['caso-02/testigo.png','characters/indicios.png'].includes(nombre))continue
  const filtro = edicion[nombre] ?? (ancho ? 'scale='+ancho+':'+(fondo?720:ancho)+':flags=lanczos,format=yuv420p' : 'format=yuva420p')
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
