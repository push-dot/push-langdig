// The two steps of .github/workflows/deploy.yml: `deploy` (has the Cloudflare key) and `check` (has none).
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const wayBack = (deployments) => {
  const latest = [...deployments].sort((a, b) => a.created_on.localeCompare(b.created_on)).at(-1)
  const id = latest?.versions?.[0]?.version_id
  return id ? `npx wrangler rollback ${id}` : 'first deploy: there is no earlier version (npx wrangler delete removes the Worker)'
}

const LIVE_PATHS = ['/', '/terms', '/privacy', '/support', '/bot', '/invite/ABCD1234', '/.well-known/apple-app-site-association']

const wrangler = (...args) => execFileSync('npx', ['wrangler', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
const toFile = (name, line) => process.env[name] && appendFileSync(process.env[name], `${line}\n`)

// Draft pages are laid over a checkout for the test server only. They never go to the live site.
export const refuseDrafts = (folder = 'src/draft') => {
  if (existsSync(folder)) throw new Error(`${folder} holds draft pages: not deployed`)
}

const deploy = (sha) => {
  refuseDrafts()
  let before = []
  try {
    before = JSON.parse(wrangler('deployments', 'list', '--json'))
  } catch (error) {
    console.log(`no earlier deployments read: ${error.message}`)
  }
  // Written before the deploy, so it is in the summary whatever happens next.
  const back = `Way back: \`${wayBack(before)}\``
  toFile('GITHUB_STEP_SUMMARY', back)
  console.log(back)
  const output = wrangler('deploy', '--var', `RELEASE:${sha}`)
  console.log(output)
  const url = output.match(/https:\/\/\S+\.workers\.dev/)?.[0]
  if (!url) throw new Error('wrangler printed no workers.dev address')
  toFile('GITHUB_OUTPUT', `url=${url}`)
}

const check = async (base, sha) => {
  for (let tries = 0; ; tries += 1) {
    const bad = []
    for (const path of LIVE_PATHS) {
      const response = await fetch(new URL(path, base), { redirect: 'manual' })
      const release = response.headers.get('x-release')
      if (response.status !== 200 || release !== sha) bad.push(`${path}: ${response.status}, release ${release}`)
    }
    if (!bad.length) break
    if (tries === 11) throw new Error(`live check failed\n${bad.join('\n')}`)
    await new Promise((resolve) => setTimeout(resolve, 5000))
  }
  toFile('GITHUB_STEP_SUMMARY', `Live: ${base} answers with ${sha}`)
  console.log(`live: ${base} answers with ${sha}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.chdir(fileURLToPath(new URL('..', import.meta.url)))
  const [step] = process.argv.slice(2)
  const sha = process.env.GITHUB_SHA
  if (!sha) throw new Error('GITHUB_SHA is not set: releases run in GitHub Actions')
  if (step === 'deploy') deploy(sha)
  else if (step === 'check') await check(process.env.LIVE_URL, sha)
  else throw new Error('usage: release.mjs deploy|check')
}
