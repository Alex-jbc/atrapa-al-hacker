import type Phaser from 'phaser'
import type { Partida } from '../../juego/partida'

const oro=0xffcf47,menta=0x53ffe8,coral=0xff5378
// Las mismas coordenadas a media resolución sirven para el cobre y el pulso.
const rutas=[
  [[320,228],[259,228],[237,206],[135,206],[119,190]],
  [[320,228],[320,182]],
  [[320,228],[381,228],[403,206],[500,206],[516,190]]
]

export function circuitos(c:CanvasRenderingContext2D) {
  function trazo(puntos:number[][],color:string,ancho:number) {
    c.beginPath()
    for(const [x,y] of puntos)c.lineTo(x,y)
    c.lineWidth=ancho;c.strokeStyle=color;c.stroke()
  }
  function panal(x:number,y:number,lado:number,color:string,alto=1) {
    const puntos=[]
    for(let i=0;i<=6;i++) {
      const a=i*Math.PI/3
      puntos.push([x+Math.round(Math.cos(a)*lado),y+Math.round(Math.sin(a)*lado*alto)])
    }
    trazo(puntos,color,1.5)
  }
  c.save()
  // Reflejos bajo los puestos, impresos una única vez sobre el suelo.
  for(const [x,y,color] of [[119,183,'#ffa230'],[320,175,'#24dfff'],[516,181,'#8952ff']] as const){
    c.save()
    c.translate(x,y);c.scale(1,.54)
    const halo=c.createRadialGradient(0,0,1,0,0,100)
    halo.addColorStop(0,color+'65');halo.addColorStop(1,color+'00')
    c.fillStyle=halo;c.fillRect(-100,0,200,100)
    c.restore()
    for(let i=0;i<9;i++){
      const w=44-i*4
      c.fillStyle=color+'33'
      c.fillRect(x-w+(i%3-1)*5,y+4+i*3,w*2,1)
    }
  }
  c.lineJoin='round'
  for (const ruta of rutas) {
    trazo(ruta,'#675db977',6)
    trazo(ruta,'#100f40',4)
    trazo(ruta,'#537caa',1)
    for(const [x,y] of ruta.slice(1)) {
      c.fillStyle='#161049';c.fillRect(x-4,y-3,8,6)
      c.fillStyle='#7cbfff';c.fillRect(x-2,y-1,4,2)
    }
  }
  // Emblema de la bóveda incrustado en el piso.
  c.fillStyle='#1b174a'
  c.beginPath();c.ellipse(320,228,32,16,0,0,Math.PI*2);c.fill()
  for(const r of [32,37])panal(320,228,r,'#6281de',.55)
  for(const [x,y] of [[314,225],[326,225],[320,231]])panal(x,y,7,'#e8aa58',.56)
  for(const d of [-1,1]){
    for(let i=0;i<5;i++){
      const x=320+d*(187+i*10)
      trazo([[x,274],[x+5*d,268],[x,262]],'#609afb66',3)
    }
    for(let i=0;i<6;i++){
      const x=320+d*(148+i*18)
      panal(x,320+(i%2)*6,11,'#8d5ede55',.6)
    }
    // Marco de los dos canales de envío de la pantalla central.
    for(const x of [320+78*d]){
      c.fillStyle='#0a0721';c.fillRect(x-5,49,10,56)
      c.fillStyle='#713fc7';c.fillRect(x-4,50,8,54)
      c.fillStyle='#100f3a';c.fillRect(x-3,51,6,52)
    }
  }
  const foco=c.createRadialGradient(119,104,18,119,104,55)
  foco.addColorStop(0,'#ff981396');foco.addColorStop(1,'#ff981300')
  c.fillStyle=foco;c.fillRect(64,49,112,89)
  for(const [x,y] of [[85,82],[95,76],[85,94],[155,94],[155,106],[145,100]])panal(x,y,7,'#ffd351a3')
  c.restore()
}

// Dos poses de vuelo en un atlas de 36 × 14. El reloj de la sala mueve el sprite.
function abeja(scene:Phaser.Scene) {
  if(!scene.textures.exists('abeja')) {
    const hoja=scene.textures.createCanvas('abeja',36,14)!
    const c=hoja.getContext()
    const colores:Record<string,string>={x:'#1a0a38',a:'#ffb51c',b:'#fff579',c:'#83ecff',d:'#ffffff',r:'#ff7863'}
    const cuerpo=['....xxxxxxxxxx','...xbbxbbbxbabx','..xbddxbbaxaaaax','..xaxaaxaaxaxadx',
      'xxxaaxaaxaxaaaax','.xxaaaaxaaxarrx','..xxxxxxxxxxxx']
    const alas=[['....xxx..xxx','...xddcx.xddx','...xdccxxdccx','....xccxcccx','.....xxxxxx'],
      ['','','..xxxx..xxxx','..xddcxxdddcx','...xxcccccxx']]
    for(let i=0;i<2;i++){
      const pixeles=[...alas[i],...cuerpo]
      pixeles.forEach((fila,y)=>{
        for(let x=0;x<fila.length;x++)if(fila[x]!=='.'){
          c.fillStyle=colores[fila[x]];c.fillRect(x+i*18,y,1,1)
        }
      })
      hoja.add(i,0,18*i,0,18,14)
    }
    hoja.refresh()
  }
  const sprite=scene.add.image(143,182,'abeja',0).setScale(2)
  scene.tweens.add({targets:sprite,y:151,duration:1020,ease:'Sine.easeInOut',repeat:-1,yoyo:true})
  return sprite
}

export function instalarSenales(scene:Phaser.Scene,p:Partida) {
  const mascota=abeja(scene)
  const g=scene.add.graphics()
  const cerrado=!!p.desenlace
  let i=0
  function actualizar() {
    g.clear()
    mascota.setFrame(i%2)
    const color=cerrado || p.testigo ? menta : oro
    // Chispas del sensor. La placa reconoce la lectura con un visto verde.
    for(let k=0;k<5;k++) {
      const fase=(i+k*7)%23,x=k%2 ? 305+k*4 : 128+k*7
      const y=265-fase*4
      g.fillStyle(color,Math.sin(fase*Math.PI/23))
      g.fillRect(x-4,y,10,2).fillRect(x,y-4,2,10)
    }
    if(p.testigo || cerrado) {
      g.lineStyle(4,menta).beginPath().moveTo(285,333).lineTo(291,339).lineTo(302,326).strokePath()
    }
    if(!cerrado) {
      const ruta=rutas[!p.hablo?2:p.testigo?1:0]
      const pasos=10*(ruta.length-1)
      for(let j=0;j<9;j++){
        const t=(i+j)%pasos/10,k=Math.floor(t)
        const [x,y]=ruta[k],[a,b]=ruta[k+1]
        g.fillStyle(p.hablo?menta:oro,(j+1)/9).fillRect(Math.round(x+(a-x)*(t-k))*2-5,Math.round(y+(b-y)*(t-k))*2-2,10,5)
      }
    }
    // Dos flujos independientes. Al cerrar el caso uno queda en pausa.
    for(const [x,pausa] of [[484,false],[796,cerrado]] as const){
      for(let j=0;j<8;j++){
        g.fillStyle(pausa?oro:menta,pausa ? .24 : 1-((i+j+(x===484?0:4))%8)*.11)
        g.fillRect(x-4,107+12*j,8,8)
      }
      if(pausa)g.fillStyle(oro).fillRect(x-6,136,4,18).fillRect(x+2,136,4,18)
    }
    const servidores=[68,157,268,988,1102,1212]
    for(const [j,x] of servidores.entries()){
      const fila=(Math.floor(i/2)+j*3)%7
      g.fillStyle(i%3===j%3?oro:menta,.95).fillRect(x+i%3*10,120+19*fila,7,6)
    }
    for(const lado of [0,1]){
      const cable=(i*9)%68
      g.fillStyle(menta).fillRect(lado?1262-cable:cable,341,12,5)
    }
    for(const x of [353,930])g.fillStyle(cerrado?menta:coral,i%10<5?.85:.34).fillRect(x-3,121,6,92)
    i++
  }
  actualizar()
  scene.time.addEvent({delay:145,loop:true,callback:actualizar})
}
