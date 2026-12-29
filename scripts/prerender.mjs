// Writes the rendered page into dist/index.html so all copy is readable before any script runs.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const server = pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href
const { render } = await import(server)
const file = path.resolve('dist/index.html')
const template = await readFile(file, 'utf8')
if (!template.includes('<!--app-->')) throw new Error('dist/index.html has no <!--app--> marker')
await writeFile(file, template.replace('<!--app-->', () => render()))
await rm(path.resolve('dist-ssr'), { recursive: true })
console.log('prerendered dist/index.html')
