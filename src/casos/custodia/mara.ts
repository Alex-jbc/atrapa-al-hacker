import type Phaser from 'phaser'

// Retrato en una cuadrícula de 80 px. La misma hoja se usa en sala y diálogo.
export function crearMara(scene:Phaser.Scene) {
  if (!scene.textures.exists('mara')) {
    const hoja=scene.textures.createCanvas('mara',800,80)!
    const c=hoja.getContext()
    const tinta='#110b27',piel='#d77b51',luz='#ffb477',pelo='#33204c',brillo='#724072'
    const oro='#ffd250',turquesa='#52fff0'
    const caja=(x:number,y:number,w:number,h:number,color:string)=>{
      c.fillStyle=color
      c.fillRect(x,y,w,h)
    }
    const ovalo=(x:number,y:number,w:number,h:number,color:string)=>{
      for(let f=-h;f<=h;f++){
        const radio=Math.round(w*Math.sqrt(1-(f/h)**2))
        caja(x-radio,y+f,radio*2+1,1,color)
      }
    }
    for(let n=0;n<10;n++){
      const leyendo=n>=5 && n<=7
      const saludo=n>=8
      c.setTransform(1,0,0,1,n*80,0)
      // Chaqueta de custodia, cuello, cordón y tarjeta de identificación.
      ovalo(40,75,26,22,tinta)
      ovalo(40,75,23,20,'#315195')
      caja(22,62,34,18,'#17294b')
      caja(28,58,23,20,'#12616b')
      for(let i=0;i<13;i++){
        caja(25+i,58+i,4,3,turquesa)
        caja(51-i,58+i,4,3,turquesa)
      }
      caja(34,70,12,10,tinta); caja(36,72,8,7,oro);caja(37,74,6,2,'#fffbd6')
      c.save()
      if(leyendo)c.translate(1,2)
      // Moño alto con cinta, reflejos y mechones.
      ovalo(54,13,16,13,tinta);ovalo(54,13,13,11,pelo)
      ovalo(51,8,9,5,brillo);caja(48,4,8,2,'#bc6b95')
      caja(46,14,20,6,tinta);caja(46,15,18,3,oro)
      ovalo(40,35,29,25,tinta);ovalo(40,34,26,22,pelo)
      ovalo(35,28,19,14,brillo);ovalo(38,31,21,13,pelo)
      for(const x of [14,64]){
        ovalo(x,46,6,7,tinta);ovalo(x,46,4,5,piel)
        ovalo(x,53,3,4,tinta);caja(x-1,51,3,5,oro)
      }
      ovalo(39,42,23,19,tinta);ovalo(39,42,21,17,piel)
      ovalo(38,41,20,16,luz);caja(31,56,15,3,piel)
      for(let i=0;i<29;i++){
        const y=30-Math.floor(i*.44)
        caja(14+i,y,3,9,pelo);caja(14+i,y+7,3,2,tinta)
        if(i<21)caja(15+i,y+1,3,2,brillo)
      }
      for(let i=0;i<18;i++){
        caja(44+i,19+i,5,5,pelo);caja(44+i,23+i,4,2,tinta)
      }
      caja(53,26,9,3,oro);caja(55,24,5,2,'#fff3b1')
      caja(15,39,49,3,tinta)
      for(const x of [27,50]){
        caja(x-6,33,11,2,'#58263e')
        caja(x-10,37,20,10,tinta);caja(x-8,36,16,13,tinta)
        caja(x-8,38,16,8,'#ffdb9d');caja(x-6,46,12,1,piel)
        if(n===1 || n===4 || saludo) {
          caja(x-4,43,8,2,tinta)
          if(n===4 || saludo)caja(x-2,41,4,2,tinta)
        } else if(leyendo) {
          caja(x,41,6,5,tinta);caja(x+1,41,2,2,'white')
          const dx=x-8+(n-5)*5
          for(let i=0;i<4;i++)caja(dx+3-i,38+2*i,2,2,'#a7fffb')
        } else {
          caja(x-3,39,6,7,tinta);caja(x-2,39,2,2,'#ffffff');caja(x-1,44,3,2,'#79354a')
        }
        caja(x-8,37,4,2,turquesa);caja(x+4,45,3,1,'#ffffff')
        caja(x-5,49,8,2,'#eb805e')
      }
      caja(35,52,8,2,'#6b2638')
      if(n===2 || n===3){ovalo(39,53,4,n===3?3:2,tinta);caja(37,54,5,2,'#fc8087')}
      if(n===4 || saludo){caja(34,51,11,4,tinta);caja(35,51,9,2,'#fffde6')}
      c.restore()
      // La mano izquierda sube para saludar al completar la investigación.
      if(saludo) {
        const x=n===8 ? 9 : 15
        ovalo(17,70,9,10,tinta);ovalo(17,70,7,8,'#315195')
        caja(x-3,57,10,13,tinta);caja(x-1,58,6,10,turquesa)
        ovalo(x,54,7,8,tinta);ovalo(x,54,5,6,luz)
        ovalo(x+5,56,3,4,tinta);ovalo(x+5,56,2,2,luz)
        for(let i=0;i<3;i++)caja(x-4+i*3,48,1,4,piel)
      }
      // Tableta y pulgar.
      if(leyendo)c.translate(-5,n===5?-4:-9)
      caja(49,63,25,17,tinta);caja(51,65,21,15,'#324a82')
      caja(52,65,19,2,turquesa);caja(59,71,5,5,turquesa)
      ovalo(71,75,5,5,tinta);ovalo(71,75,3,3,luz)
      if(leyendo) {
        const x=n===7?50:46
        caja(x-5,76,12,13,tinta);caja(x-3,78,8,11,'#315195')
        ovalo(x,75,6,5,tinta);ovalo(x,75,4,3,luz)
        caja(x,68,5,7,tinta);caja(x+1,69,3,6,luz)
        if(n===7) {
          caja(57,73,9,2,'white');caja(60,70,3,8,'white')
          caja(50,62,23,1,turquesa)
        }
      }
      hoja.add(n,0,n*80,0,80,80)
    }
    c.resetTransform()
    hoja.refresh()
    for(const [nombre,poses] of [['espera',[0,1,0,0,5,6,6,7,7,6,7,6,5,1,0]],['habla',[0,2,3,2,0,1,2,0]],['celebra',[4,8,8,9,9,8,8,9,9,4,0,4]]] as const){
      scene.anims.create({key:'mara-'+nombre,frameRate:8,repeat:-1,repeatDelay:nombre==='habla'?0:2350,
        frames:poses.map(frame=>({key:'mara',frame}))})
    }
  }
  return scene.add.sprite(1032,271,'mara',0).setOrigin(.5,1).setScale(1.48).play('mara-espera')
}
