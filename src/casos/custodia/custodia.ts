import type Phaser from 'phaser'
import { campana } from '../../motor/musica'
import { crearMara } from './mara'
import type { Partida } from '../../juego/partida'

export const archivo = {portadaHB:'covers/case-03-cover.webp'}

// Elementos estáticos a media resolución. Las luces, rótulos y actores son independientes.
function fondo(scene:Phaser.Scene) {
  if(scene.textures.exists('custodia')) return
  const sala=scene.textures.createCanvas('custodia',640,360)!
  const c=sala.getContext()
  const tinta='#070720',azul='#25489f',violeta='#6941bb',menta='#33f5fb',oro='#ffb837'
  function r(x:number,y:number,w:number,h:number,color:string) {
    c.fillStyle=color;c.fillRect(x,y,w,h)
  }
  function metal(x:number,y:number,w:number,h:number,tono=violeta) {
    r(x-2,y-2,w+4,h+4,tinta); r(x,y,w,h,tono)
    r(x+1,y,w-2,1,'#bf9fff');r(x,y+1,1,h-1,'#9787ff')
    r(x+w-3,y+2,3,h-2,'#301861');r(x+3,y+h-3,w-5,3,'#251154')
    r(x+4,y+4,w-9,h-9,tinta)
  }
  function luz(x:number,y:number,w:number,h:number,color=menta) {
    c.shadowColor=color;c.shadowBlur=8;r(x,y,w,h,color);c.shadowBlur=0
    r(x,y,w,1,'#e9ffff')
  }
  function cable(puntos:number[][],color:string) {
    c.lineJoin='round'
    c.beginPath()
    for (const [x,y] of puntos)c.lineTo(x,y)
    for(const [ancho,tono] of [[10,tinta],[6,'#046686'],[3,color]] as const){
      c.lineWidth=ancho;c.strokeStyle=tono;c.stroke()
    }
    c.setLineDash([1,9]);c.lineWidth=6;c.strokeStyle='#0a204c';c.stroke();c.setLineDash([])
  }
  r(0,0,640,360,'#0c1134')
  for(let x=0;x<640;x+=32){
    r(x,0,29,135,'#1d2154');r(x+2,0,23,124,'#131137')
    r(x,127,24,2,azul)
  }
  for(const x of [58,211,427,579])cable([[x,-6],[x,29],[x+16,45],[x+16,136]],menta)
  // Baldosas en perspectiva con reflejos de las hileras de servidores.
  const suelo=c.createLinearGradient(0,131,0,360)
  suelo.addColorStop(0,'#103f83');suelo.addColorStop(.44,'#302263');suelo.addColorStop(1,'#100d37')
  c.fillStyle=suelo;c.fillRect(0,131,640,230)
  for(const x of [45,117,184,256,385,459,521,598]){
    const g=c.createLinearGradient(x-35,0,x+35,0)
    g.addColorStop(0,'#34eaff00');g.addColorStop(.5,x===117?'#ffa93945':'#26ecff33');g.addColorStop(1,'#922aff00')
    c.fillStyle=g;c.fillRect(x-35,132,70,228)
    for(let i=0;i<12;i++)r(x-21+(i*17)%20,150+i*14,19+i%5,2,'#c5c5ff13')
  }
  for(let i=-9;i<=9;i++){
    c.beginPath();c.moveTo(320+i*40,131);c.lineTo(320+i*86,360)
    c.lineWidth=2;c.strokeStyle='#110e3e';c.stroke();c.lineWidth=.6;c.strokeStyle='#5161b6';c.stroke()
  }
  for(const y of [137,149,166,189,218,255,301,357]){
    r(0,y,640,2,tinta);r(0,y+2,640,1,'#495cb3')
  }
  function rack(x:number,y:number,w:number,h:number) {
    metal(x,y,w,h,azul)
    luz(x+6,y+6,w-13,3)
    for(let j=0;j<Math.floor((h-17)/14);j++){
      const yy=y+13+j*14
      r(x+6,yy,w-13,12,'#162054');r(x+7,yy,w-16,1,'#5245a8')
      for(let k=0;k<4;k++)r(x+9+k*3,yy+3,2,6,tinta)
      for(let k=0;k<4;k++)r(x+w-30+k*5,yy+4,3,4,(k+j)%5===0?oro:'#21bcdd')
    }
  }
  for(let i=0;i<4;i++){
    rack(4+i*54,17+i*5,51,131-i*5)
    rack(585-i*54,17+i*5,51,131-i*5)
  }
  for(const x of [17,180,438,605]){
    r(x,0,13,154,tinta);r(x+2,0,8,152,'#2d1f68')
    luz(x+4,0,3,141);metal(x-4,140,21,16)
  }
  // Pantalla central, consola y pedestal de Honey Bear.
  metal(225,19,190,96);metal(231,25,178,84,azul)
  for(let j=32;j<102;j+=4)r(238,j,164,1,'#102343')
  for(const x of [234,403])luz(x,40,2,53)
  metal(249,113,142,52);metal(255,117,130,27,azul)
  for(let i=0;i<3;i++)for(let j=0;j<19;j++)r(271+j*5,122+i*5,4,3,i===2 ? '#b67aff':'#738ee3')
  r(300,132,39,3,menta);luz(260,149,118,3)
  for(let i=0;i<17;i++)r(263+i*7,157,4,3,i%3===0?oro:violeta)
  metal(62,137,114,45);luz(65,137,107,3,oro)
  metal(450,128,132,52);luz(451,130,127,3)
  for(let i=0;i<8;i++){
    r(461+i*4,140,2,28,'#253379');r(544+i*4,140,2,28,'#253379')
  }
  for(const x of [0,640]){
    const d=x===0?1:-1
    cable([[x,185],[x+d*37,185],[x+d*67,155]],menta)
    rack(x===0?-5:551,272,94,107)
    cable([[x,243],[x+d*23,243],[x+d*45,265],[x+d*45,360]],menta)
    metal(x===0?74:551,265,15,95)
    luz(x===0?78:555,272,5,76)
  }
  for(const x of [195,433]){
    for(let i=0;i<7;i++)r(x,198+i*18,11,3,'#73d6fc55')
  }
  sala.refresh()
  // Silueta de la portada aprobada. El marco del oso se reutiliza al reanudar.
  const hb=scene.textures.createCanvas('osoHB',296,338)!
  const ctx=hb.getContext()
  ctx.scale(.5,.5)
  ctx.translate(-338,-365)
  ctx.beginPath()
  for(const [x,y] of [[450,585],[401,560],[379,526],[378,474],[393,446],[430,420],[474,410],
    [515,418],[546,437],[592,425],[650,422],[677,424],[698,397],[746,380],[794,392],[827,422],
    [840,463],[830,499],[804,528],[813,595],[797,637],[755,682],[812,707],[866,746],[905,801],
    [912,844],[894,880],[906,937],[892,991],[858,1026],[769,1029],[710,1000],[594,996],[553,1028],
    [439,1028],[392,995],[372,935],[384,883],[354,847],[365,794],[411,743],[471,705],[524,692],
    [479,660],[455,625]])ctx.lineTo(x,y)
  ctx.closePath();ctx.clip()
  ctx.drawImage(scene.textures.get('portadaHB').getSourceImage() as HTMLImageElement,0,0,1254,1254)
  hb.refresh()
}

export function montarCustodia(scene:Phaser.Scene,p:Partida) {
  fondo(scene)
  scene.add.image(640,360,'custodia').setScale(2)
  const cerrado=!!p.desenlace
  const rotulo=(x:number,y:number,s:string,t:number,color='#64fff2')=>
    scene.add.text(x,y,s,{fontFamily:'"Jersey 10", monospace',fontSize:t+'px',color}).setOrigin(.5)
  rotulo(640,88,'CUSTODIA   /   V3',36)
  rotulo(640,131,cerrado?'T09 EN PAUSA':'2 ENVÍOS ACTIVOS',39,cerrado?'#68ffb4':'#ffce54')
  const estado=rotulo(640,171,cerrado?'T04   ·   EN CURSO':p.testigo?'HB   ·   PLACA LEÍDA':'HB   ·   ALERTA',29,cerrado?'#64fff2':'#ff8894')
  rotulo(238,317,'HONEY BEAR',33,'#ffcf67')
  rotulo(238,342,'HB   /   01',21)
  rotulo(1032,309,'MARA',34)
  rotulo(1032,335,'CUSTODIA',21,'#d6bcff')
  const oso=scene.add.image(238,276,'osoHB').setOrigin(.5,1).setScale(.47)
  scene.tweens.add({targets:oso,angle:3,y:272,duration:1450,yoyo:true,repeat:-1,ease:'Sine.easeInOut'})
  const piloto=scene.add.rectangle(238,224,9,9,cerrado?0x50ffcb:0xff4a55)
  scene.tweens.add({targets:piloto,alpha:.12,duration:480,yoyo:true,repeat:-1})
  if (cerrado || !p.testigo) scene.time.delayedCall(430,()=>campana(cerrado))
  if (cerrado) {
    for(let j=0;j<20;j++){
      const x=320+(j*173)%640
      const papel=scene.add.rectangle(x,-10,6,12,[0xffd851,0x4effdb,0xde95ff][j%3])
      scene.tweens.add({targets:papel,x:x+Math.sin(j)*94,y:400,angle:270+j*21,alpha:0,
        delay:j*51,duration:1480,ease:'Quad.easeIn',onComplete:()=>papel.destroy()})
    }
  }
  const luces=scene.add.graphics()
  let i=0
  scene.time.addEvent({delay:210,loop:true,callback:()=>{
    luces.clear()
    i++
    // La luz del suelo marca el siguiente puesto. Cambia de sentido al leer la placa.
    if (!cerrado) {
      const objetivo = !p.hablo ? 1032 : p.testigo ? 640 : 238
      for(let j=0;j<3;j++){
        const t=((i+j+12)%15)/15
        const x=Math.round(640+(objetivo-640)*t)
        const y=Math.round(550-160*t)
        luces.fillStyle(p.hablo?0x52fff0:0xffd851,(j+1)*.22).fillRect(x-9,y,18,3)
      }
    }
    for(let j=0;j<8;j++){
      const x=j<4 ? 4+j*54 : 585-(j-4)*54
      const y=17+j%4*5
      const fila=(i+j*3)%6
      luces.fillStyle(0x75fff5,.9).fillRect((x+21+i%4*5)*2,(y+17+14*fila)*2,6,8)
    }
    for(const x of [385,871]){
      luces.fillStyle(cerrado?0x49ffb1:0xff525f,i%8<4?.9:.34).fillRect(x,185,24,13)
    }
    if (p.testigo && !cerrado && estado.text!=='HB   ·   PLACA LEÍDA') estado.setText('HB   ·   PLACA LEÍDA')
  }})
  return crearMara(scene)
}
