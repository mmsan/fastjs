import {randomUUID} from 'node:crypto'
import {closeSync, lstatSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const packageFile = fileURLToPath(new URL('../package.json', import.meta.url))
const lockFile = packageFile + '.lock'

/** Assigns the standalone library a persistent identity on its first dependency install. */
function initLibrary() {
  const stat = lstatSync(packageFile)
  if(!stat.isFile() || stat.nlink !== 1) throw new Error('package.json must be a regular, unlinked file')
  const original = readFileSync(packageFile, 'utf8')
  const manifest = JSON.parse(original)
  if(!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    throw new Error('package.json must contain an object')
  }

  const metadata = Object.hasOwn(manifest, 'fastgoto') ? manifest.fastgoto : {}
  if(!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    throw new Error('fastgoto in package.json must contain an object')
  }
  if(Object.hasOwn(metadata, 'libraryId')) {
    const {libraryId} = metadata
    if(typeof libraryId !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(libraryId) ||
      libraryId === '00000000-0000-0000-0000-000000000000') {
      throw new Error('fastgoto.libraryId in package.json must be a nonzero lowercase UUID')
    }
    return
  }

  metadata.libraryId = randomUUID()
  manifest.fastgoto = metadata
  const lock = openSync(lockFile, 'wx', stat.mode)
  let committed = false
  try {
    try {
      const newline = original.includes('\r\n') ? '\r\n' : '\n'
      const updated = JSON.stringify(manifest, null, 2).replaceAll('\n', newline) + newline
      writeFileSync(lock, updated, {encoding: 'utf8', flush: true})
    } finally {
      closeSync(lock)
    }
    if(readFileSync(packageFile, 'utf8') !== original) {
      throw new Error('package.json changed during library setup. Run npm install again.')
    }
    renameSync(lockFile, packageFile)
    committed = true
  } finally {
    if(!committed) unlinkSync(lockFile)
  }
}

try {
  initLibrary()
} catch(error) {
  console.error(`FastJS library setup failed: ${error.message}`)
  process.exitCode = 1
}
