import { mkdir } from 'node:fs/promises'
await mkdir('test-results', { recursive: true })
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const url = process.env.APP_URL || 'http://127.0.0.1:5173/'
const errors = []
const init = async (options) => {
  const p = await browser.newPage(options)
  p.setDefaultTimeout(5500)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (msg) => {
    // Headless Chromium logs a GPU stall whenever a screenshot reads the WebGL canvas.
    if (['error', 'warning'].includes(msg.type()) && !/ReadPixels/.test(msg.text()))
      errors.push(msg.text())
  })
  await p.goto(url)
  await p.waitForSelector('.stage canvas')
  await p.evaluate(() => document.fonts.ready)
  return p
}
const page = await init({ viewport: { width: 1280, height: 800 } })
const find = (name, p = page) => p.getByRole('button', { name, exact: true })
const click = (name) => find(name).click()
const tile = (name, p = page) => p.getByRole('checkbox', { name, exact: true })
const count = () => page.locator('.counter').textContent()
const snap = async (name, p = page) =>
  p.screenshot({ path: 'test-results/tang' + name + '.png', fullPage: true })
const title = () => page.locator('h1').textContent()
const pause = (ms = 600) => page.waitForTimeout(ms)
try {
  const original = await title()
  await click('Mute')
  await tile('Blueberry').click()
  await pause(800)
  assert.match(await title(), /Banana Blueberry Tanghulu/)
  assert.equal(await tile('Blueberry').getAttribute('aria-checked'), 'true')
  assert.equal(await count(), '5/10')
  await click('Your toppings')
  await find('Move up').last().click()
  await click('Done')
  assert.match(await title(), /Blueberry Banana/)
  await tile('Blueberry').press('Space')
  assert.equal(await title(), original)
  assert.equal(await tile('Blueberry').getAttribute('aria-checked'), 'false')
  await click('Undo')
  assert.equal(await tile('Blueberry').getAttribute('aria-checked'), 'true')
  await click('Remove Blueberry')
  assert.equal(await tile('Blueberry').getAttribute('aria-checked'), 'false')
  await click('Reset')
  await page.locator('dialog .primary').click()
  assert.equal(await title(), original)
  let box = await page.locator('canvas').boundingBox()
  const x = box.x + box.width * 0.4,
    y = box.y + box.height * 0.63
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 60, y + 32, { steps: 5 })
  await pause(300)
  await snap('press')
  await page.mouse.up()
  await pause()
  console.log('Editing and drag passed')
  await click('Collection')
  await click('Save current')
  await click('Close')
  await click('Face')
  await snap('fruits')
  await click('Peach')
  await click('Makeup')
  await click('Stars')
  await snap('face')
  await click('Personality')
  await click('Sour')
  await click('Crispy')
  await click('Unmute')
  box = await page.locator('canvas').boundingBox()
  await page.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.63)
  await pause(80)
  await snap('crack')
  await pause(500)
  await click('Finish')
  await pause(800)
  await click('Save')
  await click('Share')
  const link = await page.locator('dialog input').inputValue()
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await click('Copy share link')
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), link)
  const current = await title()
  for (const [name, suffix] of [
    ['Download portrait card', 'card.png'],
    ['Download transparent PNG', 'raw.png'],
    ['Export DNA as JSON', 'dna.json'],
  ]) {
    const [download] = await Promise.all([page.waitForEvent('download'), click(name)])
    await download.saveAs('test-results/tang' + suffix)
  }
  const json = await readFile('test-results/tangdna.json', 'utf8')
  assert.equal(JSON.parse(json).makeup, 2)
  const clone = await init()
  await clone.goto(link)
  await clone.waitForFunction(() => document.querySelector('h1')?.innerText.includes('Peach'))
  assert.equal(await clone.locator('h1').textContent(), current)
  await clone.reload()
  await clone.waitForSelector('canvas')
  assert.equal(await clone.locator('h1').textContent(), current)
  const secondDownload = await Promise.all([
    clone.waitForEvent('download'),
    find('Squish', clone)
      .click()
      .then(() => find('Share', clone).click())
      .then(() => find('Download transparent PNG', clone).click()),
  ])
  assert.deepEqual(
    await readFile(await secondDownload[0].path()),
    await readFile('test-results/tangraw.png'),
  )
  await clone.close()
  console.log('Sharing and reloading passed')
  await click('Close')
  await click('Breed')
  await snap('prob')
  await page.locator('.breeding .primary').click()
  await page.waitForSelector('.egg')
  await snap('egg')
  for (let i = 0; i < 4; i++) await page.locator('.egg').click()
  await page.waitForSelector('.result')
  await pause(1200)
  await snap('child')
  const stageBox = await page.locator('.stage').boundingBox(),
    nameBox = await page.locator('h1').boundingBox()
  assert.ok(stageBox.y + stageBox.height <= nameBox.y)
  await click('Save')
  const seed = await page.locator('.result p').innerText()
  await click('Breed again')
  for (let i = 0; i < 4; i++) await page.locator('.egg').click()
  await page.waitForSelector('.result')
  assert.notEqual(await page.locator('.result p').innerText(), seed)
  await click('Change parents')
  await page.locator('.parents button').last().click()
  await click('Import DNA')
  await page.locator('textarea').fill('invalid')
  await click('Import & save')
  await page.waitForSelector('[role=alert]')
  await page.locator('textarea').fill(json)
  await click('Import & save')
  await page.waitForSelector('.prob')
  console.log('Breeding, reveal, import passed')
  await click('Create')
  // At ten, only the unselected tiles lock. Every selected tile can still be cleared.
  while ((await count()) !== '10/10')
    await page.locator('.grid .tile[aria-checked=false]').first().click()
  assert.equal(await page.locator('.grid .tile:disabled').count(), 10)
  assert.equal(await page.locator('.grid .tile[aria-checked=true]:disabled').count(), 0)
  for (const id of await page.locator('.grid .tile[aria-checked=true] span').allTextContents()) {
    await tile(id).click()
    assert.equal(await tile(id).getAttribute('aria-checked'), 'false')
    assert.equal(await count(), '9/10')
    await click('Undo')
    assert.equal(await count(), '10/10')
  }
  await pause(1700)
  await snap('tall')
  const fps = await page.evaluate(async () => {
    const start = performance.now()
    let frames = 0
    while (performance.now() - start < 1500) {
      await new Promise(requestAnimationFrame)
      frames++
    }
    return (frames * 1000) / (performance.now() - start)
  })
  console.log('Headless ten-topping fps', fps)
  await click('切换中文')
  await pause(450)
  await snap('zh')
  await page.reload()
  await page.waitForSelector('canvas')
  assert.match(await title(), /冰糖葫芦$/)
  await click('English')
  await click('Randomize')
  assert.notEqual(await count(), '10/10')
  assert.equal(await page.locator('.grid .tile[aria-checked=true]').count(), parseInt(await count()))
  await click('Undo')
  assert.equal(await count(), '10/10')
  const legacy = await browser.newPage()
  await legacy.goto(url)
  const v1 = JSON.stringify([
    { ...JSON.parse(await readFile('tests/v1-dna.json', 'utf8')) },
    { version: 1, broken: true },
  ])
  await legacy.evaluate((list) => {
    localStorage.clear()
    localStorage.setItem('tang-saved', list)
  }, v1)
  await legacy.reload()
  assert.equal(await legacy.locator('.collection b').textContent(), '1')
  assert.equal(await legacy.evaluate(() => localStorage.getItem('tang-saved')), v1)
  await legacy.goto(url + '#dna=AQAAAGMAAQIAAQMBAAECAAABAAYIAAkA')
  await legacy.waitForFunction(() =>
    document.querySelector('h1')?.innerText.replaceAll('\u00a0', ' ').startsWith('Peach Chocolate'),
  )
  await legacy.close()
  console.log('v1 saves and links passed')
  const phone = await init({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  await tile('Chocolate', phone).tap()
  await phone.waitForTimeout(750)
  const rect = await phone.locator('canvas').boundingBox()
  const px = rect.x + rect.width * 0.5,
    py = rect.y + rect.height * 0.67
  const client = await phone.context().newCDPSession(phone)
  for (const [type, points] of [
    ['touchStart', [{ x: px, y: py }]],
    ['touchMove', [{ x: px + 52, y: py - 35 }]],
    ['touchEnd', []],
  ]) {
    await client.send('Input.dispatchTouchEvent', { type, touchPoints: points })
    await phone.waitForTimeout(180)
    if (type === 'touchMove') await snap('touch', phone)
  }
  await phone.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await phone.waitForTimeout(200)
  await snap('scrolled', phone)
  assert.ok((await phone.locator('.stage').boundingBox()).y >= -2)
  await find('Your toppings', phone).tap()
  await find('Move up', phone).last().tap()
  await find('Done', phone).tap()
  assert.match(await phone.locator('h1').textContent(), /Chocolate Banana/)
  await find('Finish', phone).tap()
  await phone.waitForTimeout(1200)
  await snap('mobile', phone)
  for (const width of [320, 360, 390, 768, 820, 980, 1024]) {
    await phone.setViewportSize({ width, height: 780 })
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  console.log('Touch and layout passed')
  assert.deepEqual(errors, [])
} catch (e) {
  console.log(errors)
  await snap('error')
  throw e
} finally {
  await browser.close()
}
