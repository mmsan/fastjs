/**
 * Builds a greeting for the template example.
 * @param {string} name Name to greet.
 * @returns {string} Greeting text.
 */
export function templateGreeting(name) {
  return `Hello, ${name.trim() || 'FastJS'}!`
}
