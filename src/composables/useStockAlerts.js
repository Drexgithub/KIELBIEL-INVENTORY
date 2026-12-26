import { computed, ref, watch } from 'vue'
import { store } from '../store/inventoryStore.js'

// Low and out of stock alerts, worked out live from the product list.
// Shared by the whole app, so everything here lives at module level.

const SEEN_KEY = 'seen_stock_alerts'
const MAX_TOASTS = 3
const TOAST_MS = 8000

function loadSeen() {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_KEY)) || [])
  } catch (e) {
    return new Set()
  }
}

const seen = ref(loadSeen())
const toasts = ref([])
let known = null // alerts already announced; null until the products first load
let nextToastId = 1

function saveSeen(keys) {
  seen.value = new Set(keys)
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...keys]))
  } catch (e) {}
}

// Out of stock first, then the lowest quantities
const stockAlerts = computed(() =>
  store.products
    .map(p => {
      const quantity = Number(p.quantity) || 0
      if (quantity > (Number(p.min_stock) || 10)) return null
      const level = quantity <= 0 ? 'out' : 'low'
      return { key: `${p.id}:${level}`, level, quantity, name: p.name, sku: p.sku }
    })
    .filter(Boolean)
    .sort((a, b) => a.quantity - b.quantity || String(a.name).localeCompare(String(b.name)))
)

const outCount = computed(() => stockAlerts.value.filter(a => a.level === 'out').length)
const lowCount = computed(() => stockAlerts.value.length - outCount.value)
const unseenCount = computed(() => stockAlerts.value.filter(a => !seen.value.has(a.key)).length)

function isUnseen(alert) {
  return !seen.value.has(alert.key)
}

function markAllSeen() {
  if (unseenCount.value) saveSeen(stockAlerts.value.map(a => a.key))
}

function dismissToast(id) {
  toasts.value = toasts.value.filter(t => t.id !== id)
}

function showToast(toast) {
  const id = nextToastId++
  toasts.value.push({ id, ...toast })
  setTimeout(() => dismissToast(id), TOAST_MS)
}

function countText(out, low) {
  return [out && `${out} out of stock`, low && `${low} low on stock`].filter(Boolean).join(', ')
}

watch(stockAlerts, alerts => {
  if (!store.products.length) return

  // Forget items that recovered, so they alert again the next time they run low
  const current = new Set(alerts.map(a => a.key))
  const stillSeen = [...seen.value].filter(key => current.has(key))
  if (stillSeen.length !== seen.value.size) saveSeen(stillSeen)

  if (known === null) {
    // First load: one summary instead of a pop-up for every item
    if (unseenCount.value) {
      showToast({
        level: outCount.value ? 'out' : 'low',
        title: 'Stock needs attention',
        text: countText(outCount.value, lowCount.value)
      })
    }
  } else {
    const fresh = alerts.filter(a => !known.has(a.key))
    fresh.slice(0, MAX_TOASTS).forEach(a => showToast({
      level: a.level,
      title: a.level === 'out' ? 'Out of stock' : 'Low stock',
      text: a.level === 'out' ? a.name : `${a.name}: ${a.quantity} left`,
      sku: a.sku
    }))
    const rest = fresh.slice(MAX_TOASTS)
    if (rest.length) {
      const out = rest.filter(a => a.level === 'out').length
      showToast({ level: out ? 'out' : 'low', title: 'More stock alerts', text: countText(out, rest.length - out) })
    }
  }
  known = current
}, { immediate: true })

export function useStockAlerts() {
  return { stockAlerts, outCount, lowCount, unseenCount, isUnseen, markAllSeen, toasts, dismissToast }
}
