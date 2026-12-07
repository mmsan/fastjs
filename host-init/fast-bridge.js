/// Fast Bridge

// @configRequired extensionDirectory
// @config extensionDirectory dir
// @label Fast Bridge extension directory
// @desc Select the directory containing manifest.json that Chrome loaded as the unpacked extension.
const extensionDirectory = ''

/** Registers the selected unpacked extension for the current FastGoTo session. */
export function main({signal}) {
  return f.registerBrowserExtension(extensionDirectory, {signal})
}
