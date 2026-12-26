<template>
  <header class="og-topbar">
    <!-- Left: Brand + Route Breadcrumb -->
    <div class="kb-topbar-left">
      <button
        type="button"
        class="icon-btn kb-mobile-menu-btn"
        title="Toggle Navigation"
        @click="$emit('toggle-sidebar')"
      >
        <Menu style="width: 18px; height: 18px;" />
      </button>

      <router-link to="/dashboard" class="kb-brand-link">
        <span class="kb-brand-name">KB System</span>
      </router-link>

      <div class="og-breadcrumb">
        <router-link to="/dashboard" class="og-breadcrumb-item">Dashboard</router-link>
        <span v-if="route.name !== 'dashboard'" class="og-breadcrumb-sep">
          <ChevronRight style="width: 14px; height: 14px;" />
        </span>
        <span v-if="route.name !== 'dashboard'" class="og-breadcrumb-current">{{ currentRouteTitle }}</span>
      </div>
    </div>

    <!-- Right Header Controls -->
    <div class="og-topbar-actions">
      <!-- Light / Dark Theme Switcher Pill (Matches Figma Header) -->
      <div class="kb-theme-toggle" role="group" aria-label="Theme mode">
        <button
          type="button"
          class="kb-theme-opt"
          :class="{ active: !store.darkMode }"
          title="Light mode"
          @click="setTheme(false)"
        >
          <Sun style="width: 15px; height: 15px;" />
        </button>
        <button
          type="button"
          class="kb-theme-opt"
          :class="{ active: store.darkMode }"
          title="Dark mode"
          @click="setTheme(true)"
        >
          <Moon style="width: 15px; height: 15px;" />
        </button>
      </div>

      <NotificationBell />

      <span class="kb-admin-name">{{ store.currentUser.name || ADMIN_NAME }}</span>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { store, ADMIN_NAME } from '../store/inventoryStore.js'
import NotificationBell from './NotificationBell.vue'
import {
  ChevronRight,
  Sun,
  Moon,
  Menu
} from 'lucide-vue-next'

defineEmits(['toggle-sidebar'])

const route = useRoute()

const currentRouteTitle = computed(() => {
  switch (route.name) {
    case 'dashboard': return 'Overview'
    case 'receipts': return 'Receipts'
    case 'customers': return 'Clients Management'
    case 'products': return 'Products'
    case 'categories': return 'Categories'
    case 'pos': return 'Create Receipt'
    case 'suppliers': return 'Suppliers'
    case 'cost-ledger': return 'Cost Ledger'
    default: return 'System'
  }
})

function setTheme(dark) {
  if (store.darkMode !== dark) {
    store.toggleDarkMode()
  }
}
</script>
