<template>
  <div ref="root" style="position: relative;">
    <button
      class="icon-btn"
      title="Notifications"
      :aria-label="badgeCount ? `Notifications, ${badgeCount} new` : 'Notifications'"
      :aria-expanded="open"
      @click="toggle"
    >
      <Bell style="width: 17px; height: 17px;" />
    </button>
    <span v-if="badgeCount" class="kb-bell-badge" aria-hidden="true">{{ badgeCount > 99 ? '99+' : badgeCount }}</span>

    <div v-if="open" class="modal-card kb-popover kb-notif">
      <div class="modal-header" style="padding: 12px 16px;">
        <h4 class="kb-notif-heading">Notifications</h4>
      </div>

      <div v-if="stockAlerts.length" class="kb-notif-counts">
        <button v-if="outCount" type="button" class="kb-notif-count out" @click="openProducts({ status: 'Out of Stock' })">
          <strong>{{ outCount }}</strong> Out of stock
        </button>
        <button v-if="lowCount" type="button" class="kb-notif-count low" @click="openProducts({ status: 'Low Stock' })">
          <strong>{{ lowCount }}</strong> Low stock
        </button>
      </div>

      <div class="kb-notif-list">
        <button
          v-for="a in stockAlerts.slice(0, MAX_ROWS)"
          :key="a.key"
          type="button"
          class="kb-notif-row"
          @click="openProducts({ search: a.sku })"
        >
          <span class="kb-notif-dot" :class="[a.level, { seen: !isUnseen(a) }]"></span>
          <span class="kb-notif-text">
            <span class="kb-notif-title">{{ a.name }}</span>
            <span class="kb-notif-sub">{{ a.sku }}</span>
          </span>
          <span class="kb-notif-qty" :class="a.level">{{ a.level === 'out' ? 'Out of stock' : `${a.quantity} left` }}</span>
        </button>
        <div v-if="stockAlerts.length > MAX_ROWS" class="kb-notif-more">
          Showing the {{ MAX_ROWS }} lowest. Use the buttons above to see all.
        </div>

        <div v-for="n in store.notifications" :key="n.id" class="kb-notif-row">
          <span class="kb-notif-text">
            <span class="kb-notif-title">{{ n.title }}</span>
            <span class="kb-notif-sub">{{ n.desc }}</span>
          </span>
        </div>

        <div v-if="!stockAlerts.length && !store.notifications.length" class="kb-notif-more">No notifications</div>
      </div>
    </div>

    <!-- Pop-up messages when an item runs low or out -->
    <Teleport to="body">
      <div class="kb-toasts" role="status" aria-live="polite">
        <div v-for="t in toasts" :key="t.id" class="kb-toast">
          <span class="kb-notif-dot" :class="t.level"></span>
          <button type="button" class="kb-toast-body" @click="openToast(t)">
            <span class="kb-notif-title">{{ t.title }}</span>
            <span class="kb-notif-sub">{{ t.text }}</span>
          </button>
          <button type="button" class="kb-toast-close" aria-label="Dismiss" @click="dismissToast(t.id)">
            <X style="width: 14px; height: 14px;" />
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Bell, X } from 'lucide-vue-next'
import { store } from '../store/inventoryStore.js'
import { useStockAlerts } from '../composables/useStockAlerts.js'

const MAX_ROWS = 50

const router = useRouter()
const { stockAlerts, outCount, lowCount, unseenCount, isUnseen, markAllSeen, toasts, dismissToast } = useStockAlerts()

const root = ref(null)
const open = ref(false)

const badgeCount = computed(() => unseenCount.value + store.notifications.filter(n => n.unread).length)

function close() {
  if (!open.value) return
  open.value = false
  // Marked as seen on closing, so new items stay highlighted while the list is open
  markAllSeen()
  store.notifications.forEach(n => { n.unread = false })
}

function toggle() {
  if (open.value) close()
  else open.value = true
}

function openProducts(query) {
  close()
  router.push({ path: '/products', query })
}

function openToast(toast) {
  dismissToast(toast.id)
  if (toast.sku) {
    store.closeReceipt()
    openProducts({ search: toast.sku })
  } else {
    open.value = true
  }
}

function onDocumentClick(event) {
  if (root.value && !root.value.contains(event.target) && !event.target.closest('.kb-toasts')) close()
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onUnmounted(() => document.removeEventListener('click', onDocumentClick))
</script>

<style>
.kb-bell-badge {
  position: absolute;
  top: -4px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: #dc2626;
  color: #fff;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
  pointer-events: none;
}

.modal-card.kb-notif {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 350px;
  z-index: 1000;
}

.kb-notif-heading {
  margin: 0;
  color: var(--kb-text-primary);
  font-size: 0.9rem;
  font-weight: 700;
}

.kb-notif-counts {
  display: flex;
  gap: 8px;
  padding: 12px 12px 4px;
}

.kb-notif-count {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid transparent;
  border-radius: 12px;
  font: inherit;
  font-size: 0.76rem;
  text-align: left;
  cursor: pointer;
}

.kb-notif-count strong {
  display: block;
  font-size: 1.1rem;
}

.kb-notif-count.out { background: var(--kb-red-bg); color: var(--kb-red-text); }
.kb-notif-count.low { background: var(--kb-amber-bg); color: var(--kb-amber-text); }
.kb-notif-count:hover { border-color: currentColor; }

.kb-notif-list {
  max-height: 340px;
  padding: 8px;
  overflow-y: auto;
}

.kb-notif-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 10px;
  background: none;
  font: inherit;
  text-align: left;
}

button.kb-notif-row { cursor: pointer; }
button.kb-notif-row:hover { background: var(--kb-primary-soft); }

.kb-notif-dot {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.kb-notif-dot.out { background: var(--kb-red-text); }
.kb-notif-dot.low { background: var(--kb-amber-text); }
.kb-notif-dot.seen { opacity: 0.3; }

.kb-notif-text { flex: 1; min-width: 0; }

.kb-notif-title,
.kb-notif-sub {
  display: block;
  overflow-wrap: anywhere;
}

.kb-notif-title { color: var(--kb-text-primary); font-size: 0.82rem; font-weight: 600; }
.kb-notif-sub { margin-top: 1px; color: var(--kb-text-secondary); font-size: 0.74rem; }

.kb-notif-qty { flex-shrink: 0; font-size: 0.76rem; font-weight: 700; }
.kb-notif-qty.out { color: var(--kb-red-text); }
.kb-notif-qty.low { color: var(--kb-amber-text); }

.kb-notif-more {
  padding: 12px;
  color: var(--kb-text-secondary);
  font-size: 0.76rem;
  text-align: center;
}

.kb-toasts {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 100000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 320px;
  max-width: calc(100vw - 40px);
}

.kb-toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--kb-card-border);
  border-radius: 16px;
  background: var(--kb-surface-elevated);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.28);
}

.kb-toast-body,
.kb-toast-close {
  padding: 0;
  border: 0;
  background: none;
  color: var(--kb-text-secondary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.kb-toast-body { flex: 1; min-width: 0; }
.kb-toast-close { display: flex; padding: 4px; }

@media print {
  .kb-toasts { display: none !important; }
}
</style>
