import assert from 'node:assert/strict'
import { navegador } from './browser.mjs'

const {page,errores,browser,foto}=await navegador()
const click=s=>page.click(s,{timeout:16000})
const tecla=k=>page.keyboard.press(k)
const espera=ms=>page.waitForTimeout(ms)
try {
  await click('#creditos')
  assert.equal(await page.innerText('.cita'),'«Cada carpeta es una puerta, cada archivo es una pista y cada comando te acerca a la verdad»')
  await click('#volver')
  await page.evaluate(()=>localStorage.setItem('atrapa.progreso',JSON.stringify({victorias:[0,1],partidas:[]})))
  await page.reload()
  for(const id of [1,2,3]){
    await click('#jugar')
    await click('#caso'+id)
    await click('#continuar')
    await page.waitForSelector('#ui.interferencia')
    await espera(240)
    await foto('null-0'+id)
    await page.waitForSelector('#ui.interferencia',{state:'detached'})
    if(id===3)await foto('custodia-calma')
    await tecla('Escape')
    await click('#salir')
    assert.equal(await page.locator('#juego>canvas').count(),1)
  }
  // Recargar las tres terminales en un perfil de prueba. La prueba de progreso
  // recorre la ruta normal desde el primer caso, incluidos los desbloqueos.
  // La sala guarda al cerrarse en el siguiente cuadro de Phaser. Esperar
  // antes de sustituir la partida evita que ese guardado pise los datos de prueba.
  await page.waitForSelector('#jugar')
  await page.evaluate(()=>{
    localStorage.removeItem('atrapa.progreso.v1')
    localStorage.setItem('atrapa.progreso',JSON.stringify({victorias:[0,1],partidas:
      [0,1,2].map(casoId=>({casoId,hablo:true,testigo:true,digital:true}))}))
  })
  await page.reload()
  const rutas=['marcador/.publicacion.log','servidor/entradas.log','boveda/envios.log']
  for(const [id,ruta] of rutas.entries()){
    await click('#jugar')
    await click('#caso'+(id+1))
    await click('#reanudar')
    await page.waitForSelector('#orden:focus')
    if(id===2)assert.match(await page.innerText('#registro'),/NULL.*detener/)
    await page.fill('#orden','cat '+ruta)
    await tecla('Enter')
    const registro=await page.innerText('#registro')
    assert.match(registro,/NØ/)
    if(id===1)assert.match(registro,/Vas aprendiendo/)
    assert.equal(await page.innerText('#pistas'),'Libreta · 1')
    await page.fill('#orden','grep NØ '+ruta)
    await tecla('Enter')
    assert.equal(await page.innerText('#pistas'),'Libreta · 1')
    await click('#sala')
    await page.waitForSelector('#accion')
    await tecla('Escape')
    await click('#salir')
  }
  assert.deepEqual(errores,[])
  console.log('Lema, interferencias, firmas y pistas sin duplicar OK')
} catch(e) {
  await foto('error-null')
  throw e
} finally {await browser.close()}
