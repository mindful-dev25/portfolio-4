// Writes the rendered page into dist/index.html so all copy is readable before any script runs.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const server = pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href
const { render } = await import(server)
const file = path.resolve('dist/index.html')
const template = await readFile(file, 'utf8')
if (!template.includes('<!--app-->')) throw new Error('dist/index.html has no <!--app--> marker')

// Link previews need absolute addresses. Set SITE_URL, or let Netlify or Vercel provide the production address.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
const hosted = process.env.NETLIFY ? process.env.URL : vercel && `https://${vercel}`
const site = (process.env.SITE_URL ?? hosted ?? '').replace(/\/$/, '')
const siteTags = site
  ? [
      `<link rel="canonical" href="${site}/" />`,
      `<meta property="og:url" content="${site}/" />`,
      `<meta property="og:image" content="${site}/og.jpg" />`,
    ].join('\n    ')
  : ''
if (!site) console.warn('SITE_URL is not set, so link previews will have no image')

await writeFile(file, template.replace('<!--site-->', () => siteTags).replace('<!--app-->', () => render()))
await rm(path.resolve('dist-ssr'), { recursive: true })
console.log('prerendered dist/index.html')
