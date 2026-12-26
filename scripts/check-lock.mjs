import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const dependencyFields = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']

// Do not let an arbitrary tarball, git, local path or alias bypass the registry policy.
export function validateLock(manifest, lock) {
  if (lock.lockfileVersion !== 3 || !lock.packages || !lock.packages['']) {
    throw new Error('Expected npm lockfile version 3')
  }
  const root = lock.packages['']
  for (const field of dependencyFields) {
    const expected = manifest[field] ?? {}
    const actual = root[field] ?? {}
    if (JSON.stringify(Object.entries(expected).sort()) !== JSON.stringify(Object.entries(actual).sort())) {
      throw new Error(`package.json and package-lock.json disagree: ${field}`)
    }
    for (const [name, spec] of Object.entries(expected)) {
      const installed = lock.packages[`node_modules/${name}`]
      if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(spec) || !installed || installed.version !== spec) {
        throw new Error(`Direct dependency must be pinned to its locked version: ${name} (${spec})`)
      }
    }
  }
  for (const [path, pkg] of Object.entries(lock.packages)) {
    for (const field of dependencyFields) {
      for (const [name, spec] of Object.entries(pkg[field] ?? {})) {
        if (typeof spec !== 'string' || !/^[\d\s.xX*~^<>=|+\-A-Za-z]+$/.test(spec)) {
          throw new Error(`Non-registry dependency: ${path || '<root>'}: ${name} (${spec})`)
        }
      }
    }
    if (!path) continue
    if (pkg.link || typeof pkg.resolved !== 'string' || typeof pkg.integrity !== 'string') {
      throw new Error(`Missing registry URL or integrity: ${path}`)
    }
    const url = new URL(pkg.resolved)
    if (url.origin !== 'https://registry.npmjs.org' || url.username || url.password || url.search || url.hash || !url.pathname.endsWith('.tgz')) {
      throw new Error(`Unapproved tarball URL: ${pkg.resolved}`)
    }
    if (!/^sha512-[A-Za-z0-9+/]{86}==$/.test(pkg.integrity)) {
      throw new Error(`Expected SHA-512 integrity: ${path}`)
    }
  }
  return Object.keys(lock.packages).length - 1
}

export function checkLock() {
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'))
  console.log(`Verified official registry URLs and SHA-512 integrity for ${validateLock(manifest, lock)} locked dependencies.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) checkLock()
