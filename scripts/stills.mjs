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
console.log('stills written to public/stills')
