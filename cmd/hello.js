/// hello
// @id 1KO5t7rxUjIvmWNMFuYX90
// @tip 输入名字, 留空使用 FastJS; 子命令 upper 输出大写
import {templateGreeting} from '#/utils/f.js'

/**
 * Returns a greeting for Fast to display.
 * @param {{child?: string, argStr?: string}} options Command arguments.
 * @returns {string} Greeting text.
 */
export function main({child, argStr = ''}) {
  switch (child) {
    case 'upper':
      return templateGreeting(argStr).toUpperCase()
    default:
      return templateGreeting(argStr)
  }
}
