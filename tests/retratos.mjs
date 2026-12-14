import assert from 'node:assert/strict'
import { navegador } from './browser.mjs'

const {page,browser,foto,errores}=await navegador()
const pulsar=k=>page.keyboard.press(k)
const panel=page.locator('.con-lina .panel')
async function comprobar(nombre) {
  await panel.waitFor()
  assert.equal(await panel.locator('canvas').count(),1)
  assert.equal(await page.evaluate(()=>document.activeElement.id),'seguir')
  const cambio=await panel.locator('canvas').evaluate(async c=>{
    const ctx=c.getContext('2d')
    const muestra=()=>ctx.getImageData(0,0,c.width,c.height).data.reduce((a,b)=>a+b,0)
    const inicial=muestra()
    for(let i=0;i<20;i++){
      await new Promise(r=>setTimeout(r,65))
      if(muestra()!==inicial)return inicial>0
    }
    return false
  })
  assert(cambio,'Retrato sin animación en '+nombre)
  await foto(nombre)
  for(const [width,height] of [[390,844],[844,390],[1280,720]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(180)
    const valido=await panel.evaluate(caja=>{
      const cara=caja.querySelector('canvas').getBoundingClientRect()
      const boton=caja.querySelector('button').getBoundingClientRect()
      return caja.scrollWidth<=caja.clientWidth+1 && cara.top>=0 && cara.left>=0 &&
        cara.right<=innerWidth && boton.bottom<=innerHeight && (cara.right<=boton.left || cara.bottom<=boton.top)
    })
    if(!valido)await foto('fallo-'+nombre+'-'+width)
    assert(valido,nombre+' en '+width)
  }
}
try {
  // La estudiante y la placa se pueden consultar antes de pasar por el mostrador.
  for(const n of [2,3]){
    await page.evaluate(n=>{
      localStorage.removeItem('atrapa.progreso.v1')
      localStorage.setItem('atrapa.progreso',JSON.stringify({victorias:n===2?[0]:[0,1],
        partidas:[{casoId:n-1,x:n===2?497:238,y:n===2?472:436,averia:true}]}))
    },n)
    await page.reload()
    for(const id of ['jugar','caso'+n,'reanudar'])await page.click('#'+id)
    await page.waitForSelector('#accion:enabled')
    await page.waitForTimeout(650)
    await foto('antes-del-dialogo-'+n)
    await pulsar('e')
    await comprobar(n===2?'testimonio-81':'placa-hb')
    await pulsar('Escape')
    assert.equal(await page.locator('canvas').count(),1)
    await page.keyboard.down('d')
    try {
      await page.waitForFunction(nombre=>document.querySelector('#accion').innerText.includes('Hablar con '+nombre),n===2?'Leo':'Mara',{timeout:12000})
    } finally {await page.keyboard.up('d')}
    await pulsar('e')
    await panel.waitFor()
    if(n===2) assert.match(await panel.innerText(),/La escuchaste/)
    await pulsar('e')
    if(n===3) assert.match(await panel.innerText(),/Ya leíste la placa/)
    await comprobar(n===2?'leo-turnos':'mara-tableta')
    await pulsar('e')
    assert.equal(await page.locator('canvas').count(),1)
    await pulsar('e')
    await pulsar('e')
    await pulsar('Escape')
    assert.equal(await page.locator('canvas').count(),1)
    // Al salir se desactiva el guardado pagehide antes de preparar otro perfil.
    await pulsar('Escape')
    await page.click('#salir')
    await page.waitForSelector('#jugar')
  }
  assert.deepEqual(errores,[])
  console.log('Retratos, diálogo en orden alternativo, foco y cierre en tres tamaños OK')
} finally { await browser.close() }
