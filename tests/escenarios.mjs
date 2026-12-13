import assert from 'node:assert/strict'
import { navegador } from './browser.mjs'

const {page,browser,foto,errores} = await navegador()
const tecla = k => page.keyboard.press(k)
const ver = s => page.waitForSelector(s,{timeout:15000})
async function orden(cmd,dir) {
  await page.fill('#orden',cmd)
  await tecla('Enter')
  if (dir!==undefined) {
    await page.getByText('auditor:/'+dir+'$',{exact:true}).waitFor({timeout:8000})
    await ver('#orden:focus:not([readonly])')
  }
}

// Muestrear la imagen renderizada sin añadir instrumentos al código de producción.
function cambios(zonas,n=22) {
  return page.evaluate(async ({zonas,n})=>{
    const ctx = document.querySelector('canvas').getContext('2d')
    const muestras = zonas.map(()=>new Set())
    for (let i=0;i<n;i++) {
      zonas.forEach((zona,j)=>{
        const pixels = ctx.getImageData(...zona).data
        muestras[j].add(pixels.reduce((s,v)=>s+v,0))
      })
      await new Promise(r=>setTimeout(r,125))
    }
    return muestras.map(m=>m.size)
  },{zonas,n})
}

try {
  await page.evaluate(()=>localStorage.setItem('atrapa.progreso',JSON.stringify({
    victorias:[0],partidas:[{casoId:0,hablo:true,x:700,y:365},{casoId:1,hablo:true,x:410,y:438}]
  })))
  await page.reload()
  for (const caso of [1,2]) {
    await page.click('#jugar')
    await page.click('#caso'+caso)
    await page.click('#reanudar')
    await ver('#accion')
    await page.waitForTimeout(750)
    const zonas = caso===1 ? [[333,155,38,70],[1012,140,120,25],[445,169,83,60]] :
      [[330,171,45,22],[1098,171,58,11],[914,169,82,59]]
    await foto('campus-'+caso)
    const sala = await cambios(zonas)
    console.log({caso,sala})
    assert(sala.every(n=>n>1))
    await tecla('Escape')
    await ver('#seguir')
    assert.deepEqual(await cambios(zonas,6),[1,1,1])
    await tecla('Escape')
    await tecla('t')
    await ver('#orden:focus')
    await orden('ls')
    await page.waitForTimeout(380)
    const borde = [798,195,49,206]
    const cielo = [[902,72,210,98],borde,caso===1 ? [54,280,62,77] : [60,95,61,36]]
    const digital = await cambios(cielo)
    console.log({caso,digital})
    assert(digital.every(n=>n>2))
    await foto('cielo-'+caso)
    await orden('cd '+(caso===1?'cabina':'kiosco'),caso===1?'cabina':'kiosco')
    await page.waitForTimeout(260)
    assert.deepEqual(await cambios([borde],7),[1])
    await orden('cd','')
    assert((await cambios([borde],8))[0]>2)
    await tecla('Escape')
    await tecla('t')
    await ver('#accion')
    await tecla('Escape')
    await page.click('#salir')
  }
  assert.equal(await page.locator('canvas').count(),1)
  assert.deepEqual(errores,[])
  console.log('Campus, pausa, cielo, partículas y cambio de directorio en ambos casos OK')
} catch(e) {
  await foto('fallo-escenarios')
  throw e
} finally {await browser.close()}
