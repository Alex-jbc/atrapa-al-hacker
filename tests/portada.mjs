import assert from 'node:assert/strict'
import { navegador } from './browser.mjs'

const {page,browser,errores,foto}=await navegador()
const esperar=ms=>page.waitForTimeout(ms)
const inicio=()=>page.waitForSelector('#jugar')
// El guiño dura solo dos cuadros. Observar cada fotograma evita perderlo entre consultas.
const senal=()=>page.waitForFunction(()=>document.querySelector('.auditorio')?.dataset.pose==='3',
  null,{polling:'raf',timeout:14000})
const sinSenal=()=>page.waitForSelector('.auditorio[data-senal=""]')
async function encuadre(){
  for(const s of ['#jugar','#creditos','.televisor','.sombra-auditor']){
    const r=await page.locator(s).boundingBox()
    const {width,height}=page.viewportSize()
    assert(r.x>=-1 && r.x+r.width<=width+1 && r.y>=0 && r.y+r.height<=height+1,
      s+' '+width+'×'+height+': '+JSON.stringify(r))
  }
}
try{
  await inicio()
  await page.waitForFunction(()=>document.fonts.status==='loaded')
  await esperar(500)
  await foto('menu-espera')
  await page.waitForSelector('.auditorio[data-pose="1"]',{timeout:6000})
  await senal()
  await foto('menu-null')
  await page.click('#opciones')
  const pose=()=>page.locator('.auditorio').getAttribute('data-pose')
  const antes=await pose()
  await esperar(1800)
  assert.equal(await pose(),antes)
  await page.click('#volver')
  for(const [width,height] of [[390,844],[320,568],[768,1024],[1024,768],[844,390],[568,320],[1280,720]]){
    await page.setViewportSize({width,height})
    await esperar(260)
    await encuadre()
    if(width===390)await senal()
    await foto('portada-'+width)
  }
  await page.click('#jugar')
  await page.waitForSelector('#caso1')
  assert.equal(await page.locator('.auditorio').count(),0)
  await page.keyboard.press('Escape')
  await inicio()
  await page.emulateMedia({reducedMotion:'reduce'})
  await esperar(4200)
  assert.equal(await pose(),'0')
  assert.equal(await page.locator('.emision').isVisible(),false)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await senal()
  await sinSenal()
  await page.waitForFunction(()=>document.querySelector('.auditorio')?.dataset.senal==='null',
    null,{polling:'raf',timeout:34000})
  await page.click('#jugar')
  assert.equal(await page.locator('canvas').count(),1)
  assert.deepEqual(errores,[])
  console.log('Portada OK. Reacción y segunda interferencia, pausa, movimiento reducido, siete tamaños y navegación.')
} catch(e) {await foto('fallo-portada');throw e} finally {await browser.close()}
