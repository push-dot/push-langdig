import { execFileSync } from 'node:child_process'
import { cpSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('..', import.meta.url))
process.chdir(root)
rmSync('dist', { recursive: true, force: true })
cpSync('public', 'dist', { recursive: true })
execFileSync('node_modules/.bin/tailwindcss', ['-i', 'src/styles.css', '-o', 'dist/static/site.css', '--minify'], { stdio: 'inherit' })
await build({ entryPoints: ['src/invite.js'], bundle: true, minify: true, format: 'iife', charset: 'utf8', outfile: 'dist/static/invite.js' })
