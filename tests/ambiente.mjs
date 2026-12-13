import assert from 'node:assert/strict'
import { navegador } from './browser.mjs'

const {page,browser,foto,errores} = await navegador()
const click = s=>page.click(s,{timeout:16000})
const ver = s=>page.waitForSelector(s,{timeout:18000})
const esperar = async ms=>page.waitForTimeout(ms)

try {
  // Contexto de prueba aislado. El jugador real sigue desbloqueando el caso al resolver el caso 01.
  await page.evaluate(()=>localStorage.setItem('atrapa.progreso',JSON.stringify({victorias:[0],partidas:[]})))
  await page.reload()
  await click('#jugar')
  await click('#caso2')
  await page.evaluate(()=>{
    const ctx = document.querySelector('canvas').getContext('2d')
    const dibujar = ctx.drawImage
    window.muestras = {poses:{},plantas:[],luces:[]}
    ctx.drawImage = function(img,...a) {
      const [x,y,w,h] = a
      const m = window.muestras
      if (w===384 && h===512) {
        const id = x/384 + 4*(y/512)
        const pos = this.getTransform()
        if (!m.poses[id]) m.poses[id]={t:performance.now(),min:pos.f,max:pos.f}
        const datos = m.poses[id]
        datos.min=Math.min(datos.min,pos.f)
        datos.max=Math.max(datos.max,pos.f)
      }
      if (w===48 && h===46 && m.plantas.length<600) m.plantas.push(x)
      if (w===112 && h===94 && m.luces.length<600) m.luces.push(Math.round(this.globalAlpha*100))
      return dibujar.call(this,img,...a)
    }
  })
  await click('#continuar')
  await ver('#accion')
  await esperar(720)
  await foto('ambiente-inicio')
  await page.waitForFunction(()=>Object.keys(window.muestras.poses).length>=4,null,{timeout:9000})
  await foto('ambiente-susto')
  await page.waitForFunction(()=>window.muestras.poses[7],null,{timeout:7000})
  await esperar(830)
  await foto('ambiente-espera')
  const {poses,plantas,luces} = await page.evaluate(()=>window.muestras)
  console.log({poses, cuadros:new Set(plantas).size, niveles:new Set(luces).size})
  assert.equal(Object.keys(poses).length,8)
  for(const i of [0,1,2,3]) {
    if (i) assert(poses[i].t>poses[i-1].t)
    assert(poses[i].max-poses[i].min>8)
    assert.equal(poses[i+4].max,[405,417,433,449][i])
  }
  assert(new Set(plantas).size>12)
  assert(new Set(luces).size>8)
  await page.keyboard.press('Escape')
  await click('#salir')
  await click('#jugar')
  await click('#caso2')
  await click('#reanudar')
  await ver('#accion')
  await page.evaluate(()=>window.muestras.poses={})
  await esperar(3400)
  assert.deepEqual(await page.evaluate(()=>Object.keys(window.muestras.poses)),['4','5','6','7'])
  assert.equal(await page.locator('canvas').count(),1)
  await page.keyboard.press('Escape')
  await click('#salir')
  await click('#jugar')
  await click('#caso1')
  await click('#continuar')
  await ver('#accion')
  await esperar(1200)
  await foto('ambiente-marcador')
  assert.deepEqual(errores,[])
  console.log('Susto en cadena, apoyos, luces, plantas y continuación sin repetir el atasco OK')
} catch(e) {
  await foto('fallo-ambiente')
  console.error(errores,await page.evaluate(()=>window.muestras?.poses))
  throw e
} finally { await browser.close() }
