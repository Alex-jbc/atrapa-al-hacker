import assert from 'node:assert/strict'
import { navegador } from './browser.mjs'

const { page,browser,errores,foto,mover } = await navegador()
const tecla = k => page.keyboard.press(k)
const visible = s => page.waitForSelector(s,{timeout:12000})
const comando = async texto => {
  await page.fill('#orden',texto)
  await tecla('Enter')
}
const limpiar = () => page.evaluate(() => { window.poses = [] })
const poses = () => page.evaluate(() => window.poses)
const ultima = async () => (await poses()).at(-1)
const secuencia = muestras => muestras.map(m => m.col).filter((v,i,a) => v !== a[i-1])

try {
  await page.click('#jugar')
  for (const imagen of await page.locator('.arte').all()) {
    assert.equal(await imagen.evaluate(async i => {
      await i.decode()
      return i.naturalWidth === i.naturalHeight && i.clientWidth === i.clientHeight
    }),true)
  }

  // Medir lo que Edge dibuja, sin exponer la instancia del juego en producción.
  await page.evaluate(() => {
    window.poses = []
    const ctx = document.querySelector('canvas').getContext('2d')
    const dibujar = ctx.drawImage
    ctx.drawImage = function(imagen,...args) {
      const [sx,sy,w,h, ,dy] = args
      if (h === 724 || (h >= 313 && h <= 314 && w >= 313 && w <= 314)) {
        const m = this.getTransform()
        window.poses.push({col:Math.round(sx/w),fila:Math.round(sy/h),h,
          x:Math.round(m.e),y:Math.round(m.f),origen:-dy,t:Math.round(performance.now())})
      }
      return dibujar.call(this,imagen,...args)
    }
  })
  await page.click('#caso1')
  await page.click('#continuar')
  await visible('#accion')
  await page.waitForTimeout(900)
  await foto('reposo')
  // Comprobar el resultado visible del reflejo en cada monitor y fuera de su marco.
  const cambios = await page.evaluate(async () => {
    const ctx = document.querySelector('canvas').getContext('2d')
    const centros = [573,642,810,763]
    const muestras = centros.map(() => new Set())
    for (let i=0;i<41;i++) {
      centros.forEach((x,j) => {
        const canal = ctx.getImageData(x,209,1,22).data
        muestras[j].add(canal.reduce((total,v) => total+v,0))
      })
      await new Promise(resolve => setTimeout(resolve,130))
    }
    return muestras.map(m => m.size)
  })
  console.log('Muestras distintas en tres pantallas y torre',cambios)
  assert(cambios.slice(0,3).every(n => n > 1))
  assert.equal(cambios[3],1)
  await page.waitForTimeout(400)
  const reposo = (await poses()).filter(m => m.h === 724)
  const ciclo = secuencia(reposo)
  console.log('Reposo y parpadeo',ciclo)
  assert(ciclo.includes(0) && ciclo.includes(1))
  assert.match(ciclo.join(''),/232/)
  assert(reposo.every(m => m.origen === 631 && m.y === 466))

  for (const [k,fila] of [['s',0],['w',3],['a',1],['d',2]]) {
    await limpiar()
    await mover(k,390)
    await page.waitForTimeout(145)
    const pasos = await poses()
    const fin = pasos.at(-1)
    assert.equal(fin.fila,fila)
    assert.equal(fin.col,1)
    assert(pasos.some(m => m.col !== 1 && m.h < 315))
    assert(pasos.slice(-2).every(m => m.h < 315))
    console.log('Paso',k,fin.x,fin.y)
  }
  await mover('d',2100)
  await tecla('e')
  await visible('#seguir')
  await tecla('e')
  await tecla('e')
  await mover('a',1300)
  await mover('w',850)
  await page.waitForTimeout(180)
  const posicion = await ultima()
  for (let i=0;i<3;i++) {
    await limpiar()
    await tecla('t')
    await tecla('t')
    await tecla('t')
    if (!i) {
      await page.waitForTimeout(405)
      await foto('portatil')
    }
    await visible('#orden:focus')
    const apertura = (await poses()).filter(m => m.h === 724 && m.origen === 637)
    console.log('Viaje',i+1,secuencia(apertura), 'duración visible',apertura.at(-1)?.t-apertura[0]?.t)
    assert.deepEqual(secuencia(apertura),[0,1,2,3])
    assert(apertura.every(m => m.x === posicion.x && m.y === posicion.y))
    assert.equal(await page.locator('#orden').count(),1)
    assert.equal(await page.inputValue('#orden'),'')
    if (!i) {
      await page.keyboard.type('cat T wasdef')
      assert.equal(await page.inputValue('#orden'),'cat T wasdef')
      await comando('cd inexistente')
      await visible('#duda')
      await comando('xyz')
      assert.equal(await page.locator('#duda').count(),1)
      assert.match(await page.innerText('#registro'),/Prueba ls o help/)
      await foto('pregunta')
      await page.waitForSelector('#duda',{state:'hidden',timeout:1600})
      await comando('cat arbitraje/acta.txt')
      await visible('.hoja-dorada')
      await page.waitForTimeout(570)
      await foto('nueva')
      assert.match(await page.innerText('.pista-nueva'),/acta.txt/)
      await page.waitForSelector('.pista-nueva',{state:'detached',timeout:3000})
    }
    await comando('grep F08 arbitraje/acta.txt')
    assert.equal(await page.locator('.hoja-dorada,.pista-nueva').count(),0)
    assert.equal(await page.innerText('#pistas'),'Libreta · 1')
    await tecla('Escape')
    await tecla(i===1 ? 'Escape' : 't')
    await visible('#accion')
    await page.waitForTimeout(390)
    const vuelta = await ultima()
    for (const k of ['x','y','fila','col']) assert.equal(vuelta[k],posicion[k])
    assert.equal(await page.locator('canvas').count(),1)
    assert.equal(await page.locator('#orden,#duda,.hoja-dorada').count(),0)
  }
  await tecla('f')
  await visible('#contador')
  assert.equal(await page.innerText('#contador'),'0/2')
  assert.equal(await page.locator('input[type=checkbox]').count(),1)
  await tecla('Escape')
  assert.deepEqual(errores,[])
  console.log('Tres regresos con orientación, foco, pista única y cero pruebas elegidas OK')
} catch(error) {
  await foto('fallo-personalidad')
  console.error((await poses()).slice(-5))
  throw error
} finally { await browser.close() }
