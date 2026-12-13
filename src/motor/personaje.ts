import Phaser from 'phaser'

// Última línea opaca de cada suela + 1. El punto (x,y) sigue siendo el de colisión.
const suelas = [292,291,292,291, 289,291,289,291, 287,290,289,290, 291,291,291,291]

function anclar(frame: Phaser.Textures.Frame, pie: number, centro = frame.width/2) {
  frame.customPivot = true
  frame.pivotX = centro / frame.width
  frame.pivotY = pie / frame.height
}

// Los perfiles ya tienen balanceo. Solo en los pasos de frente y de espalda
// se baja el bolso 3 px de origen (1,38 px en sala). Se ajustan las dos
// franjas contiguas para mantener unidas la correa, la sudadera y la pernera.
function balancear(scene: Phaser.Scene, frame: Phaser.Textures.Frame, indice: number) {
  const key = 'balanceo-' + indice
  const {cutX,cutY,width,height} = frame
  const textura = scene.textures.createCanvas(key,width,height)!
  const ctx = textura.getContext()
  const imagen = frame.source.image as HTMLImageElement
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(imagen,cutX,cutY,width,height,0,0,width,height)
  const izquierda = indice < 4 ? 95 : 153
  const ancho = 60
  ctx.clearRect(izquierda,164,ancho,82)
  for (const [y,alto,dy,h] of [[164,19,164,22],[183,47,186,47],[230,16,233,13]]) {
    ctx.drawImage(imagen,cutX+izquierda,cutY+y,ancho,alto,izquierda,dy,ancho,h)
  }
  textura.refresh()
  anclar(textura.get(),suelas[indice])
  return {key,frame:'__BASE'}
}

export function prepararPersonaje(scene: Phaser.Scene) {
  const textura = scene.textures.get('auditor')
  if (textura.has('1')) return
  const imagen = textura.getSourceImage() as HTMLImageElement
  for (let fila = 0; fila < 4; fila++) {
    const frames = []
    for (let columna = 0; columna < 4; columna++) {
      const i = fila * 4 + columna
      const x = Math.round(columna * imagen.width / 4)
      const y = Math.round(fila * imagen.height / 4)
      const ancho = Math.round((columna + 1) * imagen.width / 4) - x
      const alto = Math.round((fila + 1) * imagen.height / 4) - y
      const frame = textura.add(i,0,x,y,ancho,alto)!
      anclar(frame,suelas[i])
      frames.push((fila === 0 || fila === 3) && columna % 2 === 0
        ? balancear(scene,frame,i) : {key:'auditor',frame:i})
    }
    scene.anims.create({key:'paso-' + fila, frames, frameRate:8, repeat:-1})
  }
  for (let i=0;i<4;i++) {
    anclar(scene.textures.get('reposo').add(i,0,i*543,0,543,724)!,631)
    // La segunda pose se agacha hacia la izquierda. Compensar en torno al apoyo.
    anclar(scene.textures.get('apertura').add(i,0,i*543,0,543,724)!,637,[280,242,243,243][i])
  }
}

// Un reloj por personaje avanza con el delta de Phaser. Sin temporizadores globales.
export class Postura {
  private quieto = 0
  private parpadeo = 0
  private fila = -1

  constructor(private sprite: Phaser.GameObjects.Sprite, private escala: number, fila: number) {
    this.reposar(fila,0)
  }

  caminar(fila: number) {
    this.quieto = 0
    this.fila = -1
    if (this.sprite.scaleX !== this.escala || this.sprite.scaleY !== this.escala) this.sprite.setScale(this.escala)
    this.sprite.play('paso-' + fila,true)
  }

  reposar(fila: number, delta: number) {
    if (fila !== this.fila) {
      this.fila = fila
      this.quieto = 0
      this.parpadeo = Phaser.Math.Between(3000,6000)
      this.sprite.stop().setTexture('auditor',fila*4+1).setScale(this.escala)
    }
    this.quieto += delta
    const t = this.quieto - 400
    if (t < 0) return
    if (fila !== 0) {
      this.sprite.scaleY = this.escala * (1 + .009 * Math.sin(t * Math.PI / 1500))
      return
    }
    const desde = this.quieto - this.parpadeo
    let pose = Math.floor(t/1500) % 2
    if (desde >= 0 && desde < 165) pose = desde < 45 || desde >= 120 ? 2 : 3
    else if (desde >= 165) this.parpadeo += Phaser.Math.Between(3000,6000)
    if (this.sprite.texture.key !== 'reposo' || Number(this.sprite.frame.name) !== pose) {
      this.sprite.setTexture('reposo',pose).setScale(this.escala * 254 / 544)
    }
  }
}
