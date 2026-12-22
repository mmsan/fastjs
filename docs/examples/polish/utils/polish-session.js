import { randomUUID } from 'node:crypto'

let latest
let pending

/** Allow only the newest request to publish a one-use replacement. */
export function begin() {
  latest = randomUUID()
  pending = undefined
  return latest
}

/** Keep the original text in this process for at most two minutes. */
export function remember(id, source, text, hwnd) {
  if (latest !== id) return false
  pending = { id, source, text, hwnd, until: Date.now() + 120000 }
  setTimeout(() => {
    if (pending?.id === id) pending = undefined
  }, 120000).unref()
  return true
}

/** Reject unrelated, stale and repeated clicks. */
export function take(id) {
  if (!pending || pending.id !== id) return
  const item = pending
  pending = undefined
  if (Date.now() < item.until) return item
}

/** Match real numeric Host window handles only. */
export function matches(item) {
  return latest === item.id && Date.now() < item.until &&
    /^[1-9]\d*$/.test(item.hwnd) && String(f.fast.currentWindow?.hwnd) === item.hwnd
}
