import fs from 'node:fs'
import path from 'node:path'
import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'

process.env.FASTJS_PROJECT_ROOT = import.meta.dirname
if(process.env.FASTJS_RUNTIME_ROOT) {
  const runtimeRoot = fs.realpathSync.native(process.env.FASTJS_RUNTIME_ROOT)
  process.env.FASTJS_RUNTIME_EDITABLE = '0'
  registerHooks({
    /** Resolves shared imports directly from the protected bundled runtime. */
    resolve(specifier, context, nextResolve) {
      if(!specifier.startsWith('fastjs-runtime/')) return nextResolve(specifier, context)
      const file = path.resolve(runtimeRoot, specifier.slice('fastjs-runtime/'.length))
      const relative = path.relative(runtimeRoot, file)
      if(!relative || relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
        throw new Error('FastJS runtime import escapes its root')
      }
      return nextResolve(pathToFileURL(file).href, context)
    },
  })
} else {
  const sharedPackage = path.join(import.meta.dirname, 'node_modules', 'fastjs-runtime')
  process.env.FASTJS_RUNTIME_EDITABLE = fs.lstatSync(sharedPackage).isSymbolicLink() ? '1' : '0'
}
await import('fastjs-runtime/fast.js')
