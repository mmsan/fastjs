type RuntimeF = typeof import('fastjs-runtime/utils/f.js').default
type RuntimeInput = typeof import('fastjs-runtime/utils/input.js').default
type AppF = typeof import('./utils/f.js')
type AppExtensions = Omit<AppF, keyof RuntimeF>

declare global {
  /** Keeps runtime and application member declarations navigable in IDEA. */
  var f: {input: RuntimeInput} & Omit<RuntimeF, 'input'> & AppExtensions
}

export {}
