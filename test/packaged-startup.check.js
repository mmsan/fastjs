// Run: node test/packaged-startup.check.js. Uses a synthetic runtime, never Fast/Core.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'

const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'fastjs-starter-check-'))
const app = path.join(fixture, 'user commands')
const runtime = path.join(fixture, 'protected runtime')
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('FAST')))

/** Executes only the synthetic starter/runtime and checks its reported mode. */
function check(expected, runtimeRoot) {
  const result = spawnSync(process.execPath, [path.join(app, 'fast.js')], {
    cwd: fixture, env: {...env, EXPECTED_EDITABLE: expected, ...(runtimeRoot ? {FASTJS_RUNTIME_ROOT: runtimeRoot} : {})},
    encoding: 'utf8', windowsHide: true, timeout: 10_000,
  })
  assert.equal(result.status, 0, result.stderr || result.error?.message)
  assert.match(result.stdout, /synthetic starter passed/)
}

try {
  fs.mkdirSync(path.join(runtime, 'utils'), {recursive: true})
  fs.mkdirSync(app, {recursive: true})
  fs.copyFileSync(new URL('../fast.js', import.meta.url), path.join(app, 'fast.js'))
  const pkg = JSON.stringify({name: 'fastjs-runtime', type: 'module', exports: {'./*': './*'}})
  fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify({name: 'fastjs', type: 'module'}))
  fs.writeFileSync(path.join(runtime, 'package.json'), pkg)
  fs.writeFileSync(path.join(runtime, 'utils/example.js'), 'export const answer = 42\n')
  fs.writeFileSync(path.join(runtime, 'fast.js'), `
    import assert from 'node:assert/strict'
    import {answer} from 'fastjs-runtime/utils/example.js'
    assert.equal(answer, 42)
    assert.equal((await import('fastjs-runtime/utils/example.js')).answer, 42)
    assert.equal(process.env.FASTJS_PROJECT_ROOT, ${JSON.stringify(app)})
    assert.equal(process.env.FASTJS_RUNTIME_EDITABLE, process.env.EXPECTED_EDITABLE)
    if(process.env.FASTJS_RUNTIME_ROOT) {
      await assert.rejects(import('fastjs-runtime/../outside.js'), /escapes its root/)
    }
    console.log('synthetic starter passed')
  `)
  check('0', runtime)
  assert(!fs.existsSync(path.join(app, 'node_modules')), 'Packaged startup must not require a junction or npm install')

  fs.mkdirSync(path.join(app, 'node_modules'), {recursive: true})
  fs.cpSync(runtime, path.join(app, 'node_modules/fastjs-runtime'), {recursive: true})
  check('0')
  fs.rmSync(path.join(app, 'node_modules/fastjs-runtime'), {recursive: true})
  fs.symlinkSync(runtime, path.join(app, 'node_modules/fastjs-runtime'), process.platform === 'win32' ? 'junction' : 'dir')
  check('1')
  console.log('packaged and local-development starter checks passed')
} finally {
  fs.rmSync(fixture, {recursive: true, force: true})
}
