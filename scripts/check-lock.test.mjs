import test from 'node:test'
import assert from 'node:assert/strict'
import { validateLock } from './check-lock.mjs'

const manifest = { dependencies: { example: '1.0.0' } }
const lock = {
  lockfileVersion: 3,
  packages: {
    '': { dependencies: { ...manifest.dependencies } },
    'node_modules/example': {
      version: '1.0.0',
      resolved: 'https://registry.npmjs.org/example/-/example-1.0.0.tgz',
      integrity: 'sha512-' + Buffer.alloc(64).toString('base64'),
    },
  },
}

test('accepts valid locked packages', () => assert.equal(validateLock(manifest, lock), 1))
test('denies a registry lookalike and insecure HTTP', () => {
  for (const url of ['https://registry.npmjs.org.evil.invalid/example.tgz', 'http://registry.npmjs.org/example.tgz']) {
    const bad = structuredClone(lock)
    bad.packages['node_modules/example'].resolved = url
    assert.throws(() => validateLock(manifest, bad), /Unapproved tarball/)
  }
})
test('denies missing or malformed integrity', () => {
  for (const value of [undefined, 'sha512-bad']) {
    const bad = structuredClone(lock)
    bad.packages['node_modules/example'].integrity = value
    assert.throws(() => validateLock(manifest, bad), /integrity/)
  }
})
test('denies git and local package specs', () => {
  for (const spec of ['git+ssh://example.invalid/package', '../example', 'file:example', 'owner/repo']) {
    const bad = structuredClone(lock)
    bad.packages['node_modules/example'].dependencies = { malicious: spec }
    assert.throws(() => validateLock(manifest, bad), /Non-registry/)
  }
})
test('denies manifest-lock mismatches', () => {
  assert.throws(() => validateLock({ dependencies: { example: '2.0.0' } }, lock), /disagree/)
})

test('denies direct dependency ranges or pins differing from installed lock entries', () => {
  for (const spec of ['^1.0.0', '1.0.1']) {
    const bad = structuredClone(lock)
    bad.packages[''].dependencies.example = spec
    assert.throws(() => validateLock({ dependencies: { example: spec } }, bad), /must be pinned/)
  }
})
