import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// After each build, writes sw.js with the list of files to keep for offline use.
// The version changes whenever any file does, so visitors always get the update.
function offlineFiles() {
  return {
    name: 'offline-files',
    apply: 'build',
    writeBundle({ dir }) {
      const template = readFileSync(new URL('./pwa/sw.js', import.meta.url), 'utf8')
      const hash = createHash('sha256').update(template)
      const files = readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile())
        .map(entry => join(entry.parentPath ?? entry.path, entry.name))
        .filter(file => relative(dir, file) !== 'sw.js')
        .sort()
      files.forEach(file => hash.update(file.slice(dir.length)).update(readFileSync(file)))
      const urls = files.map(file => '/' + relative(dir, file).split(sep).join('/'))
      writeFileSync(join(dir, 'sw.js'), template
        .replace("'kb-app-__VERSION__'", JSON.stringify('kb-app-' + hash.digest('hex').slice(0, 12)))
        .replace('= __FILES__', '= ' + JSON.stringify(urls)))
    }
  }
}

export default defineConfig({
  plugins: [vue(), offlineFiles()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    open: true
  }
})
