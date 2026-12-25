// npm run release [-- --dry-run]. Deploys what is on origin/develop with green checks, from this Mac.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const refusals = ({ status, head, develop, checks }) => [
  ...(status ? ['the working tree is not clean'] : []),
  ...(head === develop ? [] : ['HEAD is not origin/develop']),
  ...(checks.length && checks.every((check) => check.status === 'completed' && ['success', 'skipped', 'neutral'].includes(check.conclusion))
    ? []
    : ['the GitHub checks of this commit are not all green']),
]

const LIVE_PATHS = ['/', '/terms', '/privacy', '/support', '/bot', '/invite/ABCD1234', '/.well-known/apple-app-site-association']

const run = (command, args) => execFileSync(command, args, { encoding: 'utf8' }).trim()
const show = (command, args) => execFileSync(command, args, { stdio: 'inherit' })
const attempt = (command, args, fallback) => {
  try {
    return run(command, args)
  } catch {
    return fallback
  }
}

const liveCheck = async (base, sha) => {
  for (let tries = 0; ; tries += 1) {
    const bad = []
    for (const path of LIVE_PATHS) {
      const response = await fetch(new URL(path, base), { redirect: 'manual' })
      const release = response.headers.get('x-release')
      if (response.status !== 200 || release !== sha) bad.push(`${path}: ${response.status}, release ${release}`)
    }
    if (!bad.length) return
    if (tries === 5) throw new Error(`live check failed\n${bad.join('\n')}`)
    await new Promise((resolve) => setTimeout(resolve, 5000))
  }
}

const main = async () => {
  process.chdir(fileURLToPath(new URL('..', import.meta.url)))
  const dry = process.argv.includes('--dry-run')
  run('git', ['fetch', '-q', 'origin', 'develop'])
  const head = run('git', ['rev-parse', 'HEAD'])
  const found = refusals({
    status: run('git', ['status', '--porcelain']),
    head,
    develop: run('git', ['rev-parse', 'origin/develop']),
    checks: JSON.parse(attempt('gh', ['api', `repos/{owner}/{repo}/commits/${head}/check-runs`, '--jq', '.check_runs'], '[]')),
  })
  for (const reason of found) console.log(`${dry ? 'would refuse' : 'refused'}: ${reason}`)
  if (found.length && !dry) process.exit(1)

  show('npm', ['ci'])
  show('npm', ['test'])
  show('npm', ['run', 'test:e2e'])

  const deploy = ['wrangler', 'deploy', '--var', `RELEASE:${head}`]
  if (dry) {
    show('npx', [...deploy, '--dry-run'])
    console.log(`dry run: stopped before the deploy of ${head}`)
    return
  }
  const before = JSON.parse(attempt('npx', ['wrangler', 'deployments', 'list', '--json'], '[]')).at(-1)?.versions?.[0]?.version_id
  const output = run('npx', deploy)
  console.log(output)
  const back = before ? `npx wrangler rollback ${before}` : 'first deploy: there is no earlier version. npx wrangler delete'
  console.log(`way back: ${back}`)
  const base = process.env.LIVE_URL ?? output.match(/https:\/\/\S+\.workers\.dev/)?.[0]
  if (!base) throw new Error('no address to check; set LIVE_URL')
  await liveCheck(base, head)
  console.log(`live: ${base} answers with ${head}\nway back: ${back}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
