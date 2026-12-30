import { mkdir } from 'node:fs/promises'
await mkdir('test-results', { recursive: true })
import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
page.on('pageerror', console.error)
page.on('console', (m) => console.log(m.text()))
await page.goto('http://127.0.0.1:5173/')
await page.waitForSelector('canvas')
await page.evaluate(() => document.fonts.ready)
for (const [width, height] of [
  [1440, 900],
  [1280, 720],
  [390, 844],
]) {
  await page.setViewportSize({ width, height })
  await page.waitForTimeout(450)
  console.log(
    await page.evaluate(() => [
      !!document.querySelector('canvas').getContext('webgl'),
      document.body.scrollHeight,
      document.body.scrollWidth,
    ]),
  )
  await page.screenshot({ path: 'test-results/tang' + width + '.png', fullPage: true })
}
await page.setViewportSize({ width: 1280, height: 800 })
const shots = []
while (await page.locator('.remove').count()) await page.locator('.remove').first().click()
for (const index of [-1, 0, 7, 1, 10, 6, 4, 12, 19, 8, 13]) {
  if (index >= 0) await page.locator('.grid button').nth(index).click()
  await page.waitForTimeout(1030)
  const data = await page.locator('.stage').screenshot()
  shots.push('data:image/png;base64,' + data.toString('base64'))
}
const sheet = await browser.newPage({ viewport: { width: 1200, height: 650 } })
await sheet.setContent(
  shots
    .map(
      (s, i) =>
        '<div style="display:inline-block;text-align:center;font:16px system-ui"><img style="display:block;width:290px" src="' +
        s +
        '">' +
        i +
        '</div>',
    )
    .join(''),
)
await sheet.screenshot({ path: 'test-results/heights.png', fullPage: true })
await browser.close()
