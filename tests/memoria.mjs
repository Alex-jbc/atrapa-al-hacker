import assert from 'node:assert/strict'
import { navegador } from './browser.mjs'

const { page,browser,errores } = await navegador()
const click = s => page.click(s,{timeout:12000})
const ver = s => page.waitForSelector(s,{timeout:15000})
const abrir = async () => {
  await click('#jugar')
  await click('#caso1')
  await click('#continuar')
  await ver('#accion')
}
try {
  await page.evaluate(()=>{
    localStorage.setItem('preferencias.ajenas','original')
    localStorage.setItem('atrapa.progreso.v1','{')
  })
  await page.reload()
  await ver('#memoria')
  await abrir()
  await page.keyboard.press('Escape')
  await click('#salir')
  await click('#jugar')
  await click('#caso1')
  await click('#reanudar')
  await ver('#accion')
  assert.equal(await page.evaluate(()=>localStorage.getItem('preferencias.ajenas')),'original')
  await page.evaluate(()=>{
    localStorage.removeItem('atrapa.progreso.v1')
    localStorage.setItem('atrapa.progreso',JSON.stringify({victorias:[0],partidas:[]}))
  })
  await page.reload()
  await click('#jugar')
  assert.equal(await page.isDisabled('#caso2'),false)
  await page.evaluate(()=>{localStorage.removeItem('atrapa.progreso')})
  await page.addInitScript(()=>{Storage.prototype.setItem=()=>{ throw new DOMException('Límite','QuotaExceededError') }})
  await page.reload()
  await abrir()
  await ver('#memoria')
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('bloqueado')}}))
  await page.reload()
  await ver('#memoria')
  await abrir()
  await page.keyboard.press('f')
  await ver('#enviar')
  assert.deepEqual(errores,[])
  console.log('Datos corruptos, memoria, migración, cuota y almacenamiento bloqueado OK')
} finally { await browser.close() }
