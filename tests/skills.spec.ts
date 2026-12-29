import { expect, test, type Page } from '@playwright/test'

const openCity = async (page: Page, at = 0.02) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'live', { timeout: 15_000 })
  await page.evaluate((at) => {
    const e = document.getElementById('skills')!
    scrollTo({ top: e.offsetTop + (e.offsetHeight - innerHeight) * at, behavior: 'instant' })
  }, at)
  await expect(page.locator('.city')).toHaveAttribute('data-open', 'true', { timeout: 8000 })
}
const shown = (page: Page) => page.locator('[data-shown="true"] .proof')

test('scrolling lights every tower in turn', async ({ page }) => {
  await openCity(page)
  await expect(shown(page)).toContainText('3 hours to 15 minutes')
  await openCity(page, 0.98)
  await expect(shown(page)).toContainText('Zero payment incidents')
})

test('pointing at a block shows its proof, and clicking keeps it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'needs a mouse')
  await page.setViewportSize({ width: 1440, height: 900 })
  await openCity(page)
  await page.waitForTimeout(600)
  // Sweep down the fourth tower until a block answers.
  let y = 300
  for (; y < 620; y += 20) {
    await page.mouse.move(822, y)
    await page.waitForTimeout(60)
    if ((await shown(page).locator('.proof-where').innerText()) === 'Acceliot') break
  }
  await page.waitForTimeout(500)
  const title = await shown(page).locator('.proof-title').innerText()
  await page.mouse.click(822, y)
  await page.mouse.move(700, 860)
  await page.waitForTimeout(300)
  await expect(shown(page).locator('.proof-title')).toHaveText(title)
  expect(title).not.toBe('AI')
})

test('tapping a block works on a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'needs touch')
  await openCity(page)
  await page.waitForTimeout(1200)
  await page.touchscreen.tap(206, 640)
  await expect(page.locator('.tower [aria-pressed="true"]')).toHaveCount(1)
  await expect(shown(page).locator('.proof-title')).not.toHaveText('AI')
})

test('the keyboard reaches every skill', async ({ page }) => {
  await openCity(page)
  await page.locator('.bar-resume').focus()
  await page.getByRole('button', { name: 'LangGraph' }).focus()
  await page.keyboard.press('Tab')
  await expect(shown(page).locator('.proof-title')).toHaveText('RAG')
})

test('without 3D the towers are on the page and still answer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Jest' }).click()
  await expect(page.locator('.towers')).toContainText('More than 600 shared tests')
})

test('a direct link to the section lands on it', async ({ page }) => {
  await page.goto('/#skills')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'live', { timeout: 15_000 })
  await page.waitForTimeout(800)
  const top = await page.evaluate(() => document.getElementById('skills')!.getBoundingClientRect().top)
  expect(Math.abs(top)).toBeLessThan(5)
})
