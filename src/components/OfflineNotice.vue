<template>
  <div v-if="show" class="kb-offline" role="status">
    <component :is="connection.online ? RefreshCw : WifiOff" style="width: 18px; height: 18px; flex-shrink: 0;" />
    <div>
      <strong>{{ connection.online ? 'Connecting to the database' : 'You are offline' }}</strong>
      <span>{{ detail }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { WifiOff, RefreshCw } from 'lucide-vue-next'
import { connection } from '../offline/connection.js'

const show = computed(() => !connection.online || connection.usingSavedCopy)

const detail = computed(() => {
  if (!connection.lastSync) {
    return 'There are no saved records on this device yet. Open the system once with internet.'
  }
  const when = new Date(connection.lastSync).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
  return `Showing records saved ${when}. You can view and print, but changes cannot be saved until the internet is back.`
})
</script>

<style scoped>
.kb-offline {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  padding: 12px 16px;
  border: 1px solid rgba(217, 119, 6, 0.4);
  border-radius: 14px;
  background: rgba(245, 158, 11, 0.14);
  color: var(--kb-text-primary);
  font-size: 13.5px;
  line-height: 1.45;
}
.kb-offline strong { display: block; font-weight: 700; }
.kb-offline svg { color: #d97706; }
@media print { .kb-offline { display: none; } }
</style>
