import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('all copy is in the HTML before any script runs', async ({ request }) => {
  const html = await (await request.get('/')).text()
  for (const text of ['Surefront', 'Acceliot', 'Selfbook', 'Atomic Jolt', '15 minutes', 'LangGraph'])
    expect(html).toContain(text)
})

test('the phone number and private spend figures are not on the page', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).not.toMatch(/673.?8257|tel:|12,000|6,800/)
})

test('resume, email and GitHub links work', async ({ page, request }) => {
  await page.goto('/')
  const resume = await request.get((await page.locator('.bar-resume').getAttribute('href'))!)
  expect(resume.headers()['content-type']).toContain('pdf')
  await expect(page.locator('.email a')).toHaveAttribute('href', 'mailto:victor.thomas515@yahoo.com')
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', /mindful-dev25$/)
})

test('every in-page link points at a real section', async ({ page }) => {
  await page.goto('/')
  const missing = await page
    .locator('a[href^="#"]')
    .evaluateAll((as) => as.map((a) => a.getAttribute('href')!).filter((h) => !document.querySelector(h)))
  expect(missing).toEqual([])
})

test('nothing overflows sideways', async ({ page }) => {
  await page.goto('/')
  for (const width of [320, 375, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    const wide = await page.evaluate(() =>
      [...document.querySelectorAll('h1 span, h2, .metric-to, .email a, .actions, dd')]
        .filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
        .map((e) => e.textContent),
    )
    expect(wide, `at ${width}px`).toEqual([])
  }
})

test('has no automatically detectable accessibility problems', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([])
})

test('the resume button is on the first screen, including a phone on its side', async ({ page }) => {
  for (const [width, height] of [[390, 844], [844, 390], [1024, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const box = (await page.locator('.hero .button').boundingBox())!
    expect(box.y + box.height, `at ${width}x${height}`).toBeLessThanOrEqual(height)
  }
})

test('the public resume is a PDF with no phone number in plain sight', async ({ request }) => {
  const body = await (await request.get('/victor-thomas-resume.pdf')).body()
  expect(body.subarray(0, 5).toString()).toBe('%PDF-')
  expect(body.toString('latin1')).not.toMatch(/tel:|673-8257/)
})
