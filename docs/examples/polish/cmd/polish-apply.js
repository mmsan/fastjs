/// FGPolishApply
// >> ^notepad$
// @tip 从润色结果点填写
import { matches, take } from '../utils/polish-session.js'

/** Bound the wait even when the host does not reply to a clipboard request. */
async function bounded(read) {
  let timer
  try {
    return await Promise.race([read(), new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('timeout')), 2000)
    })])
  } finally {
    clearTimeout(timer)
  }
}

/** Confirm the native foreground handle as well as the observed Host context. */
async function foreground(item) {
  if (!matches(item)) return false
  const live = await bounded(() => f.getTopWindow())
  return matches(item) && live?.data === item.hwnd
}

/** Apply only in the original Notepad window with the original selection. */
export async function main({ child, argStr }) {
  switch (child) {
    default: {
      const item = take(argStr.trim())
      try {
        if (!item || !(await foreground(item)) || !/^notepad(?:\.exe)?$/i.test(f.fast.currentWindow.process)) {
          throw new Error('window')
        }
        const current = await bounded(() => f.ctrlC())
        if (!(await foreground(item)) || current?.replace(/\r\n/g, '\n') !== item.source) throw new Error('selection')
        f.copyText(item.text)
        await f.sleep(100)
        const clipboard = await bounded(() => f.getClipboard())
        if (clipboard !== item.text || !(await foreground(item))) throw new Error('clipboard')
        await f.scriptSync('ctrl v')
      } catch {
        f.info('无法确认原窗口、选区或剪贴板，请重新选中原文再试。', true)
      }
    }
  }
}
