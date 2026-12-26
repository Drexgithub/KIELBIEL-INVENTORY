import { reactive } from 'vue'

// Whether the database can really be reached. navigator.onLine alone is not
// enough: it stays true on Wi-Fi that has no internet.
export const connection = reactive({
  online: navigator.onLine,
  live: false,           // the records on screen came from the database in this visit
  usingSavedCopy: false, // the records on screen came from this device instead
  lastSync: null         // when the records on screen were last loaded from the database
})

let lastContact = 0

// Every database request goes through here, so the status is always current.
export async function trackedFetch(...args) {
  try {
    const response = await fetch(...args)
    lastContact = Date.now()
    connection.online = true
    return response
  } catch (err) {
    connection.online = false
    throw err
  }
}

export function contactedWithin(ms) {
  return connection.online && navigator.onLine && Date.now() - lastContact < ms
}

window.addEventListener('offline', () => {
  connection.online = false
})
