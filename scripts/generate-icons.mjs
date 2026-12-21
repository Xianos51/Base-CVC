import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const svgUrl = new URL('../public/icon.svg', import.meta.url)
const svg = await readFile(svgUrl, 'utf8')
const browser = await chromium.launch({ headless: true })
try {
  for (const size of [192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
    const scaled = svg.replace('<svg ', `<svg width="${size}" height="${size}" `)
    await page.setContent(`<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style>${scaled}`)
    const target = fileURLToPath(new URL(`../public/icon-${size}.png`, import.meta.url))
    await page.screenshot({ path: target, omitBackground: true })
    await page.close()
  }
} finally {
  await browser.close()
}
console.log('Icônes PNG 192 et 512 générées depuis public/icon.svg.')
