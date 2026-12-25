// Cuts Pretendard down to the characters the pages use. Needs pyftsubset (pip install fonttools brotli).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { allPages, charsOf } from './all-pages.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const fonts = join(root, 'public/static/fonts')
const CDN = 'https://cdn.jsdelivr.net'
const fetchTo = async (url, file) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  writeFileSync(file, Buffer.from(await response.arrayBuffer()))
}

const temp = mkdtempSync(join(tmpdir(), 'push-fonts-'))
const full = join(temp, 'full.woff2')
await fetchTo(`${CDN}/npm/pretendard@1.3.9/dist/web/variable/woff2/PretendardVariable.woff2`, full)
const chars = charsOf(allPages())
const list = join(root, 'src/fonts-charset.txt')
writeFileSync(list, chars)
execFileSync('python3', ['-m', 'fontTools.subset', full, `--text-file=${list}`, '--flavor=woff2', '--layout-features=*', `--output-file=${join(fonts, 'pretendard.woff2')}`])
await fetchTo(`${CDN}/npm/@fontsource/jetbrains-mono@5.2.5/files/jetbrains-mono-latin-500-normal.woff2`, join(fonts, 'jetbrains-mono.woff2'))
await fetchTo(`${CDN}/npm/@fontsource/jetbrains-mono@5.2.5/files/jetbrains-mono-latin-400-normal.woff2`, join(fonts, 'jetbrains-mono-400.woff2'))
await fetchTo(`${CDN}/gh/orioncactus/pretendard@v1.3.9/LICENSE`, join(fonts, 'pretendard-LICENSE.txt'))
await fetchTo(`${CDN}/npm/@fontsource/jetbrains-mono@5.2.5/LICENSE`, join(fonts, 'jetbrains-mono-LICENSE.txt'))
rmSync(temp, { recursive: true, force: true })
console.log(`${[...chars].length} characters, ${readFileSync(join(fonts, 'pretendard.woff2')).length} bytes`)
