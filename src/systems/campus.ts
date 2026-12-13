import type Phaser from 'phaser'

// Coordenadas de los pilotos y las ventanas en el lienzo de 1280 × 720.
type Luz = [x:number,y:number,ancho:number,alto:number]
const racks:Luz[] = [
  [145,219,4,4],[158,213,4,4],[152,241,4,4],[166,260,4,5],[145,283,4,4],
  [196,188,4,5],[208,182,4,5],[214,206,4,6],[196,235,4,4],[207,265,4,4],
  [337,161,4,2],[351,161,4,2],[364,161,4,2],[344,174,4,3],[358,180,4,3],
  [336,193,5,2],[364,201,4,3],[358,216,3,3],
  [1238,431,6,7],[1213,454,5,7],[1231,483,3,7],[1223,505,4,3],
  [1238,505,6,4],[1222,522,6,7],[1238,555,6,5]
]
const islas:Luz[] = [
  [62,106,9,2],[62,121,9,2],[91,99,11,2],[91,116,11,2],[111,127,9,2],
  [1142,106,9,2],[1142,121,9,2],[1163,96,11,2],[1163,116,11,2],[1188,126,9,2]
]
const ciudad:Luz[] = [
  [1015,141,4,4],[1022,150,3,4],[1029,141,3,4],[1015,172,5,5],
  [1074,150,4,5],[1081,142,6,4],[1106,150,4,5],[1112,161,5,4],[1118,150,3,5],
  [1169,171,4,6],[1179,141,3,5],[1188,150,4,5],[1200,171,5,6],[1188,186,4,6]
]
const patio:Luz[] = [
  [335,173,7,7],[348,173,3,7],[356,173,3,7],[365,187,3,6],[335,187,6,6],
  [1005,173,4,7],[1017,187,3,7],[1034,173,3,7],[1052,173,3,7],
  [1099,173,5,7],[1113,173,7,7],[1130,172,3,8],[1136,172,4,8],[1149,173,5,7]
]

export function actividad(scene:Phaser.Scene,fondo:'sala'|'fila'|'red') {
  const pilotos = fondo==='red' ? islas : fondo==='sala' ? racks : []
  const ventanas = fondo==='fila' ? patio : fondo==='sala' ? ciudad : []
  const g = scene.add.graphics()
  let paso = 0
  scene.time.addEvent({delay:200,loop:true,callback:()=>{
    g.clear()
    paso++
    pilotos.forEach(([x,y,w,h],i)=>{
      const ritmo = (paso + i*7) % (9 + i%7)
      if (ritmo>4) return
      if (ritmo===0 || ritmo===3) {
        g.fillStyle(0x180e43,.9).fillRect(x,y,w,h)
      } else {
        const color = i%4===0 ? 0xffd052 : 0x3afff2
        g.fillStyle(color,.22).fillRect(x-3,y-2,w+6,h+4)
        g.fillStyle(color).fillRect(x,y,w,h)
        g.fillStyle(0xffffff,.85).fillRect(x,y,w,1)
      }
    })
    ventanas.forEach(([x,y,w,h],i)=>{
      const periodo = 28 + (i*7)%19
      const t = (paso + i*17)%periodo
      const luz = Math.min(1,t/3,Math.max(0,(periodo*.59-t)/3))
      const color = fondo==='fila' || i%3===0 ? 0xffcd75 : 0xffb8ff
      g.fillStyle(0x341960,.94).fillRect(x,y,w,h)
      if (!luz) return
      g.fillStyle(color,luz*.16).fillRect(x-2,y-2,w+4,h+4)
      g.fillStyle(color,luz).fillRect(x,y,w,h)
      g.fillStyle(0xfff2d1,luz*.75).fillRect(x,y,w,2)
    })
  }})
}

const banderas = {
  sala: {centros:[486,933], y:95, radio:33, alto:124, corte:27},
  fila: {centros:[421,954], y:92, radio:32, alto:126, corte:30},
  digital: {centros:[86,1200], y:253, radio:25, alto:95, corte:23}
}

export function banderines(scene:Phaser.Scene,fondo:keyof typeof banderas) {
  const {centros,y,radio,alto,corte} = banderas[fondo]
  const clave = 'banderin-'+fondo
  const pasos = 20
  if (!scene.textures.exists(clave)) {
    const original = scene.textures.get(fondo).getSourceImage() as HTMLImageElement
    const sx = original.width/1280, sy = original.height/720
    const ancho = 2*(radio+9), altura = alto+12
    const tela = scene.textures.createCanvas(clave,ancho*pasos,altura)!
    const atlas = tela.getContext()
    atlas.imageSmoothingEnabled = false
    const cuadro = document.createElement('canvas')
    cuadro.width = ancho
    cuadro.height = altura
    const ctx = cuadro.getContext('2d')!
    ctx.translate(ancho/2,0)
    ctx.imageSmoothingEnabled = false
    // Conservar el escudo del fondo. Cada columna de tela tiene su propia
    // caída. El dobladillo solapa el borde estático incluso en los extremos.
    for (let n=0;n<pasos;n++) {
      const fase = n*Math.PI*2/pasos
      const centro = n*ancho + ancho/2
      ctx.clearRect(-ancho/2,0,ancho,altura)
      const r = radio+4
      for (let x=-r;x<r;x++) {
        const u = (x+.5)/r
        const base = alto-corte*(1-Math.abs(u))
        const muestra = (x+.5)*(radio-5)/(r-5)-.5
        const origen = Math.round(alto-corte*(1-Math.abs(muestra)/radio)-9)
        const pliegue = Math.sin(4*u-fase)
        // El rótulo de K2 queda justo debajo del extremo izquierdo.
        const margen = fondo==='fila' ? 8-4*Math.abs(u) : 8
        const largo = Math.round(base+margen+1.5*pliegue)
        const borde = r-Math.abs(x+.5)
        ctx.fillStyle='#180e32'
        ctx.fillRect(x,0,1,largo+1)
        if (borde<1) continue
        ctx.fillStyle = borde<3 ? '#ffedab' : '#ffbd69'
        ctx.fillRect(x,0,1,largo-1)
        if (borde<5) continue
        const izq = (centros[0]+muestra)*sx
        ctx.drawImage(original,izq,y*sy,sx,origen*sy,x,0,1,origen)
        ctx.drawImage(original,izq,(y+origen-2)*sy,sx,sy,x,origen-1,1,largo-origen-5)
        ctx.fillStyle = pliegue>0 ? 'rgba(206,170,255,.10)' : 'rgba(15,2,61,.16)'
        ctx.globalAlpha = Math.abs(pliegue)
        ctx.fillRect(x,0,1,largo-6)
        ctx.globalAlpha = 1
      }
      // Inclinar la pieza completa para evitar costuras entre columnas.
      atlas.setTransform(1,0,3*Math.sin(fase)/alto,1,centro,0)
      atlas.drawImage(cuadro,-ancho/2,0)
      tela.add(n,0,n*ancho,0,ancho,altura)
    }
    atlas.resetTransform()
    tela.refresh()
  }
  const par = centros.map((x,i)=>scene.add.image(x,y,clave,i*4).setOrigin(.5,0))
  let paso = 0
  scene.time.addEvent({delay:145,loop:true,callback:()=>{
    paso = (paso+1)%pasos
    par.forEach((b,i)=>b.setFrame((paso+4*i)%pasos))
  }})
}
