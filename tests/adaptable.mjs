import assert from 'node:assert/strict'
import { navegador } from './browser.mjs'

const {page,browser,foto,errores}=await navegador({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
const tocar=s=>page.tap(s,{timeout:10000})
const esperar=ms=>page.waitForTimeout(ms)
async function ajustar(width,height,control) {
  await page.setViewportSize({width,height})
  await esperar(280)
  for(const selector of control.split(',')){
    const r=await page.locator(selector).boundingBox()
    assert(r && r.x>=-1 && r.y>=-1 && r.x+r.width<=width+1 && r.y+r.height<=height+1,
      selector+' fuera de '+width+'×'+height+' '+JSON.stringify(r))
  }
}
async function mover(x,y,objetivo) {
  const b=await page.locator('#mando').boundingBox()
  await page.mouse.move(b.x+b.width*(.5+x*.35),b.y+b.height*(.5+y*.35))
  await page.mouse.down()
  try {
    if(objetivo) await page.waitForFunction(t=>document.querySelector('#accion').innerText.includes(t),objetivo,{timeout:9000})
    else await esperar(880)
  } finally {await page.mouse.up()}
}
try {
  await page.evaluate(()=>localStorage.setItem('atrapa.progreso',JSON.stringify({victorias:[0,1],partidas:[]})))
  await page.reload()
  await page.waitForSelector('#jugar')
  await esperar(600)
  await foto('movil-menu')
  for(const [w,h] of [[568,320],[768,1024],[1024,768],[390,844]]) {
    await ajustar(w,h,'#jugar,#creditos,#manual,#musica')
    if(w===568) await foto('horizontal-menu')
  }
  await tocar('#jugar')
  await esperar(300)
  await foto('movil-casos')
  for(const [w,h] of [[568,320],[844,390],[390,844]]) {
    await ajustar(w,h,'#caso1,#caso2,#caso3,#abrir')
    if(w===568) await foto('horizontal-casos')
  }
  await tocar('#caso3')
  await foto('movil-guia')
  await tocar('#continuar')
  await page.waitForSelector('#accion')
  await esperar(640)
  await foto('movil-sala')
  for(const [w,h] of [[320,568],[768,1024],[1024,768],[844,390],[390,844]]) {
    await ajustar(w,h,'#mando,#accion,#pausar,#pruebas')
    if(w===844) await foto('horizontal-sala')
  }
  await tocar('#pausar')
  await tocar('#seguir')
  await mover(0,-1)
  await mover(1,0,'Hablar con Mara')
  await tocar('#accion')
  await foto('movil-mara')
  await tocar('#seguir')
  await tocar('#seguir')
  await mover(-1,0,'Leer placa')
  await tocar('#accion')
  await tocar('#seguir')
  await mover(1,0,'portátil')
  await tocar('#accion')
  await page.waitForSelector('#orden')
  await esperar(700)
  await foto('movil-terminal')
  for(const [w,h] of [[844,390],[768,1024],[390,420],[390,844]]) {
    await ajustar(w,h,'#pistas,#ejecutar,#orden,#ocultar')
    await foto('terminal-'+w+'-'+h)
  }
  await tocar('#manualDigital')
  await tocar('[data-ejemplo="0"]')
  assert.equal(await page.inputValue('#orden'),'ls')
  await tocar('#ejecutar')
  for(const cmd of ['cat recepcion/inventario.txt','cat sensor/alerta.log','cat boveda/envios.log']) {
    await page.fill('#orden',cmd)
    await tocar('#ejecutar')
    await page.waitForSelector('#orden:not([readonly])')
  }
  await tocar('#anterior')
  assert.equal(await page.inputValue('#orden'),'cat boveda/envios.log')
  await tocar('#ocultar')
  await tocar('#pistas')
  await foto('movil-pistas')
  for(const v of ['2','sensor/alerta.log','recepcion/inventario.txt','boveda/envios.log']) await tocar('input[value="'+v+'"]')
  for(const [i,v] of ['18:21','ARCHIVO','18:22'].entries()) await page.selectOption('#dato'+i,v)
  await page.locator('#enviar').scrollIntoViewIfNeeded()
  await foto('movil-enviar')
  await tocar('#enviar')
  await page.waitForSelector('#resumen')
  await foto('movil-victoria')
  await tocar('#rever')
  await page.waitForSelector('#secuencia[data-fase="2"]')
  await ajustar(844,390,'#omitir,#relato')
  await foto('movil-jaula')
  await tocar('#omitir')
  await page.waitForSelector('.victoria')
  await ajustar(390,844,'.victoria .panel')
  await tocar('#salir')
  const escritorio=await browser.newPage()
  try {
    await escritorio.goto(page.url())
    await escritorio.waitForSelector('#jugar')
    for(const [width,height] of [[1280,720],[1366,768],[1440,900],[1512,982],[1536,864],[1728,1117]]){
      await escritorio.setViewportSize({width,height})
      await esperar(200)
      const r=await escritorio.locator('#juego').boundingBox()
      assert(Math.abs(r.width/r.height-16/9)<.001)
      assert(Math.abs(r.width-Math.min(width,height*16/9))<1)
      assert(await escritorio.locator('#creditos').isVisible())
    }
  } finally {await escritorio.close()}
  assert.deepEqual(errores,[])
  console.log('Caso 03 táctil y rotación OK')
} catch(e) {
  await foto('movil-error')
  throw e
} finally {await browser.close()}
