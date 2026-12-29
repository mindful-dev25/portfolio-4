// Captures the still images shown when the 3D is off.
// Usage: npm run build, npm run preview, then npm run stills. Run it again after changing a scene.
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const URL = process.env.STILLS_URL ?? 'http://127.0.0.1:4173/'
const STILLS = { top: 1, surefront: 0.75, acceliot: 0.5, selfbook: 0.9, 'atomic-jolt': 0.95, skills: 0.3, contact: 1 }
const SIZES = {
  wide: { viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 },
  tall: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
}

await mkdir('public/stills', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
// The link preview image is the finished hero with its copy.
const card = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await card.goto(URL)
await card.waitForSelector('html[data-scene="live"]')
await card.waitForTimeout(3000)
await card.addStyleTag({ content: '.bar, .hero .intro, .hero .actions { display: none !important }' })
await card.evaluate(() => {
  const e = document.getElementById('top')
  scrollTo({ top: e.offsetHeight - innerHeight * 1.16, behavior: 'instant' })
})
await card.waitForTimeout(1800)
await card.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 82 })

await Promise.all(
  Object.entries(SIZES).map(async ([size, options]) => {
    const page = await browser.newPage(options)
    await page.goto(URL)
    await page.waitForSelector('html[data-scene="live"]')
    await page.addStyleTag({ content: '.bar, main, .skip { opacity: 0 !important }' })
    await page.waitForTimeout(3000)
    for (const [id, at] of Object.entries(STILLS)) {
      await page.evaluate(
        ([id, at]) => {
          const e = document.getElementById(id)
          scrollTo({ top: e.offsetTop + (e.offsetHeight - innerHeight) * at, behavior: 'instant' })
        },
        [id, at],
      )
      await page.waitForTimeout(1800)
      await page.screenshot({ path: `public/stills/${id}-${size}.jpg`, type: 'jpeg', quality: 74 })
    }
  }),
)
await browser.close()
console.log('stills and link preview written to public')
