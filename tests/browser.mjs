import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

export async function navegador(opciones = {}) {
  const browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge', headless: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, ...opciones })
  const errores = []
  page.on('pageerror', e => { errores.push(e.message); console.error(e.message) })
  page.setDefaultTimeout(45000)
  await mkdir('node_modules/.demo', {recursive: true})
  const foto = name => page.screenshot({path: 'node_modules/.demo/' + name + '.png'})
  const mover = async (key, ms) => {
    await page.keyboard.down(key)
    await page.waitForTimeout(ms)
    await page.keyboard.up(key)
  }
  await page.goto(process.env.DEMO_URL || 'http://127.0.0.1:5174/')
  return { browser, page, errores, foto, mover }
}
