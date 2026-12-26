// Keeps the last loaded records on this device so they can be viewed offline.
// IndexedDB is used because the records can outgrow localStorage's limit.
const DB_NAME = 'kb-offline'
const STORE = 'copies'
const KEY = 'records'

function open() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function run(mode, action) {
  const db = await open()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode)
      const request = action(tx.objectStore(STORE))
      tx.oncomplete = () => resolve(request.result)
      tx.onerror = tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}

export async function writeSavedCopy(records) {
  try {
    const text = JSON.stringify({ savedAt: Date.now(), records })
    await run('readwrite', store => store.put(text, KEY))
  } catch (err) {
    console.warn('Could not keep an offline copy on this device:', err)
  }
}

export async function readSavedCopy() {
  try {
    const text = await run('readonly', store => store.get(KEY))
    return text ? JSON.parse(text) : null
  } catch (err) {
    console.warn('Could not read the offline copy on this device:', err)
    return null
  }
}
