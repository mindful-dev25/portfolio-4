import { expect, test, type Page } from '@playwright/test'

const watchErrors = (page: Page) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  return errors
}

test('the 3D journey starts and runs to the end without errors', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'live', { timeout: 15_000 })
  for (const id of ['surefront', 'acceliot', 'selfbook', 'atomic-jolt', 'skills', 'contact']) {
    await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: 'instant' }), id)
    await page.waitForTimeout(250)
  }
  await expect(page.locator('.email a')).toBeVisible()
  expect(errors).toEqual([])
})

test('starting the 3D does not move the page', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const before = await page.evaluate(() => document.documentElement.scrollHeight)
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'live', { timeout: 15_000 })
  const after = await page.evaluate(() => document.documentElement.scrollHeight)
  expect(Math.abs(after - before)).toBeLessThan(200)
})

test('reduced motion gets the page without 3D', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.waitForTimeout(800)
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('h1')).toBeVisible()
})

test('a device without WebGL gets the page without 3D', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  const errors = watchErrors(page)
  await page.goto('/')
  await page.waitForTimeout(800)
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('h1')).toBeVisible()
  expect(errors).toEqual([])
})

test('the page survives the 3D failing to download', async ({ page }) => {
  await page.route(/World-.*\.js/, (r) => r.abort())
  await page.goto('/')
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', /.+/, { timeout: 10_000 })
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('#surefront h2')).toHaveCount(1)
})

test('the header follows the visitor and struck-out numbers animate in', async ({ page, isMobile }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'live', { timeout: 15_000 })
  const metric = page.locator('#selfbook .metric')
  await expect(metric).toHaveAttribute('data-seen', 'false')
  await metric.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(metric).toHaveAttribute('data-seen', 'true')
  await expect(page.locator('.bar')).toHaveAttribute('data-tone', 'night')
  if (!isMobile) await expect(page.locator('.bar-nav [aria-current]')).toHaveText('Selfbook')
})

test('stills load only when the 3D is off', async ({ page }) => {
  const stills: string[] = []
  page.on('request', (r) => r.url().includes('/stills/') && stills.push(r.url()))
  await page.goto('/')
  await page.waitForTimeout(800)
  expect(stills).toEqual([])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect.poll(() => stills.length).toBeGreaterThan(0)
})

test('at 5 frames per second the scene still keeps up with the page', async ({ page }) => {
  await page.addInitScript(() => {
    window.requestAnimationFrame = (run) => window.setTimeout(() => run(performance.now()), 200)
  })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'live', { timeout: 15_000 })
  await page.evaluate(() => document.getElementById('selfbook')!.scrollIntoView({ behavior: 'instant' }))
  // The haze takes its color from the scene, so it shows where the scene has got to. Night is #0c1630.
  const distance = () =>
    page.evaluate(() => {
      const [r, g, b] = document.querySelector<HTMLElement>('.world')!.style.getPropertyValue('--haze').match(/\d+/g)!.map(Number)
      return Math.abs(r - 12) + Math.abs(g - 22) + Math.abs(b - 48)
    })
  await expect.poll(distance, { timeout: 3500 }).toBeLessThan(12)
})
