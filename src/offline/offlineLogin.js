// Lets someone who has signed in online on this device sign in again offline.
// Only a salted one-way hash is kept, never the password itself.
const KEY = 'offline_logins'

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch (e) {
    return {}
  }
}

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: new Uint8Array(salt) }, key, 256)
  return Array.from(new Uint8Array(bits))
}

export async function rememberOfflineLogin(username, password, user) {
  if (!crypto.subtle) return // only available on https and localhost
  try {
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)))
    const hash = await hashPassword(password, salt)
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [username]: { salt, hash, user } }))
  } catch (err) {
    console.warn('Offline sign-in could not be set up:', err)
  }
}

export function forgetOfflineLogin(username) {
  const { [username]: removed, ...rest } = readAll()
  if (removed) localStorage.setItem(KEY, JSON.stringify(rest))
}

export async function checkOfflineLogin(username, password) {
  const saved = readAll()[username]
  if (!saved || !crypto.subtle) return null
  const hash = await hashPassword(password, saved.salt)
  return hash.every((byte, i) => byte === saved.hash[i]) ? saved.user : null
}
