import type Phaser from 'phaser'

// Las pantallas del puesto de control replican la cola del kiosco.
// Una sola textura de 4 fotogramas, sin otro reloj de animación.
export function monitores(scene:Phaser.Scene) {
  if(!scene.textures.exists('colaK2')) {
    const atlas=scene.textures.createCanvas('colaK2',224*4,64)!
    const c=atlas.getContext()
    const cian='#47fbea',azul='#2281b9',oro='#ffca50',coral='#ff779b'
    function pixel(x:number,y:number,w:number,h:number,color:string) {
      c.fillStyle=color
      c.fillRect(x,y,w,h)
    }
    for(let i=0;i<4;i++){
      c.save()
      c.translate(i*224,0)
      // Izquierda, barras de actividad. Centro, comprobantes con talón.
      for(let j=0;j<6;j++){
        const alto=[3,6,5,2,4,3][(i+j)%6]
        for(let k=0;k<alto;k++)pixel(6+7*j,42-k*4,5,3,k>3 && i===2?coral:k>1?cian:azul)
      }
      const cantidad=i===3?1:i+1
      for(let j=0;j<cantidad;j++){
        const x=105+(j-(cantidad-1)/2)*21
        const color=i===3?cian:j===0?'#f7fbff':j===1?oro:coral
        pixel(x-8,10,16,26,color)
        pixel(x-6,12,12,22,'#18234b')
        pixel(x-4,15,8,3,color)
        pixel(x-4,20,6,2,color)
        for(let d=-8;d<8;d+=4) pixel(x+d,26,2,2,color)
        pixel(x-4,30,8,2,color)
      }
      // Derecha, dos nodos y un envío en curso o confirmado.
      for(const [x,y] of [[168,29],[196,44]]){
        pixel(x,y,10,9,cian)
        pixel(x+2,y+2,6,5,'#07194e')
      }
      pixel(178,32,10,2,azul)
      pixel(186,33,2,16,azul)
      pixel(188,47,8,2,azul)
      const [x,y]=[[178,31],[185,36],[185,45],[191,46]][i]
      pixel(x,y,5,5,i===3?cian:oro)
      c.restore()
      atlas.add(i,0,224*i,0,224,64)
    }
    atlas.refresh()
  }
  return scene.add.image(100,533,'colaK2',0).setOrigin(0)
}
