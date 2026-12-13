// Comprobar el build estático sin conectar con una API ni enviar informes.
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { navegador } from './browser.mjs'

const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
process.env.DEMO_URL='http://127.0.0.1:'+server.httpServer.address().port+'/'
try {
  const {page,browser,errores,foto}=await navegador({
    hasTouch:true,isMobile:true,viewport:{width:360,height:800}
  })
  const toque=selector=>page.tap(selector,{timeout:15000})
  try {
    await page.waitForSelector('#jugar')
    const recursos=()=>page.evaluate(()=>performance.getEntriesByType('resource')
      .map(r=>new URL(r.name).pathname).filter(r=>/\.(png|webp)$/.test(r)))
    await page.waitForLoadState('load')
    const inicio=await recursos()
    assert.deepEqual(inicio.filter(x=>x!=='/assets/caso-03/null.webp').sort(),
      ['/assets/menu/auditor.webp','/assets/menu/auditorio.webp'])
    const problemas=[]
    page.on('response',r=>{if(!r.ok() && r.status()!==304) problemas.push(r.url())})
    await page.evaluate(()=>localStorage.setItem('atrapa.progreso',JSON.stringify({
      victorias:[0,1],partidas:[{casoId:0,hablo:true,x:700,y:365},{casoId:1,hablo:true,x:410,y:438}]
    })))
    await page.reload()
    const sesion=await page.context().newCDPSession(page)
    const dedo=(type,touchPoints)=>sesion.send('Input.dispatchTouchEvent',{type,touchPoints})
    for(const caso of [3,1,2,3]){
      await toque('#jugar')
      await toque('#caso'+caso)
      await toque('#continuar, #reanudar')
      await page.waitForSelector('#accion')
      assert.equal(await page.locator('#juego>canvas').count(),1)
      await page.waitForTimeout(500)
      if(caso===3){
        const pad=await page.locator('#mando').boundingBox()
        const x=pad.x+pad.width/2,y=pad.y+pad.height/2
        await dedo('touchStart',[{x,y}])
        await dedo('touchMove',[{x:x+pad.width*.4,y}])
        await page.waitForFunction(()=>document.querySelector('#mando i').style.transform.includes('translate'))
        await page.waitForTimeout(420)
        await dedo('touchEnd',[])
        await page.waitForFunction(()=>!document.querySelector('#mando i').style.transform)
      } else {
        await toque('#accion')
        await page.waitForSelector('#orden')
        await page.fill('#orden','ls')
        await toque('#ejecutar')
        await page.waitForTimeout(600)
        await foto('distribucion-terminal-'+caso)
        await toque('#sala')
        await page.waitForSelector('#accion')
      }
      await toque('#pausar')
      await toque('#salir')
    }
    const imagenes=await recursos()
    assert(imagenes.length>10 && imagenes.every(r=>r.endsWith('.webp')))
    assert.deepEqual(errores,[])
    assert.deepEqual(problemas,[])
    console.log('Build estático OK. El menú carga su arte y difiere la señal de NULL. Cambio 03 → 01 → 02 → 03 y gesto táctil verificados.')
  } catch(e) {
    await foto('fallo-distribucion')
    throw e
  } finally {await browser.close()}
} finally {await server.close()}
