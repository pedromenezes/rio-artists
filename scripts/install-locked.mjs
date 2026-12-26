// Vercel currently supplies npm 11. Bootstrap the exact reviewed npm 12 release
// without running lifecycle scripts and validate the tarball before executing it.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkLock } from './check-lock.mjs'

checkLock()
const version = '12.0.2'
const integrity = 'sha512-uIXokLlBj6FpNUTQX1PmT5pz7BlIN9QlixX+zdaSNHsd0qUXsbDLr50xzY6Sw7cJVr0uzHKDOle0swmPW/p5Qw=='
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
if (manifest.packageManager !== `npm@${version}`) throw new Error('Update npm version and reviewed integrity together.')
const dir = mkdtempSync(join(tmpdir(), 'rio-artists-npm-'))
try {
  const tarball = join(dir, `npm-${version}.tgz`)
  execFileSync('curl', ['--proto', '=https', '--fail', '--silent', '--show-error', '--max-time', '120', '--output', tarball, `https://registry.npmjs.org/npm/-/npm-${version}.tgz`], { stdio: 'inherit' })
  const actual = 'sha512-' + createHash('sha512').update(readFileSync(tarball)).digest('base64')
  if (actual !== integrity) throw new Error('The npm bootstrap tarball does not match its reviewed integrity.')
  execFileSync('tar', ['-xzf', tarball, '-C', dir], { stdio: 'inherit' })
  const cli = join(dir, 'package', 'bin', 'npm-cli.js')
  execFileSync(process.execPath, [cli, 'ci', '--ignore-scripts', '--registry=https://registry.npmjs.org/', '--strict-ssl=true', '--allow-git=none', '--allow-remote=none', '--allow-file=none', '--allow-directory=none', '--no-audit'], { stdio: 'inherit' })
} finally {
  rmSync(dir, { recursive: true, force: true })
}
