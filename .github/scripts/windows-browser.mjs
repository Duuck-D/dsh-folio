// Do not silently accept an emulated x64 browser in the ARM64 test job.
// Inspect the PE machine field, independent of the installation directory.
import { appendFile, open } from 'node:fs/promises'
import { windowsBrowserPaths } from '../../tests/browser/chrome.mjs'

async function machine(path) {
  const file = await open(path, 'r')
  try {
    const header = Buffer.alloc(64)
    await file.read(header, 0, header.length, 0)
    if (header.toString('ascii', 0, 2) !== 'MZ') throw Error('Missing MZ header in ' + path)
    await file.read(header, 0, 6, header.readUInt32LE(0x3c))
    if (header.readUInt32LE() !== 0x4550) throw Error('Missing PE header in ' + path)
    return header.readUInt16LE(4)
  } finally {
    await file.close()
  }
}

const target = { arm64: 0xaa64, x64: 0x8664 }[process.arch]
let selected
for (const candidate of windowsBrowserPaths()) {
  const cpu = await machine(candidate).catch(error => {
    if (error.code !== 'ENOENT') throw error
  })
  if (cpu === undefined) continue
  console.log(candidate, 'PE machine 0x' + cpu.toString(16))
  if (cpu === target) {
    selected = candidate
    break
  }
}
if (!selected) throw Error('Native browser not found for ' + process.arch)
await appendFile(process.env.GITHUB_ENV, 'CHROME_PATH=' + selected + '\n')
