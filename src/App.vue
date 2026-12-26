<template>
  <div v-if="isLoginPage">
    <router-view />
  </div>

  <div v-else class="og-app-layout">
    <!-- Full-Width Frosted Top Header -->
    <Navbar @toggle-sidebar="mobileSidebarOpen = !mobileSidebarOpen" />

    <!-- App Body: Floating Sidebar + Main Workspace -->
    <div class="og-main-layout">
      <Sidebar :mobile-open="mobileSidebarOpen" @close-mobile="mobileSidebarOpen = false" />

      <main class="og-viewport" @click="mobileSidebarOpen = false">
        <OfflineNotice />
        <router-view />
      </main>
    </div>

    <!-- Receipt Print & View Modal -->
    <ReceiptModal />

    <!-- Receipt Edit & Items Modal -->
    <EditReceiptModal />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { store } from './store/inventoryStore.js'
import Sidebar from './components/Sidebar.vue'
import Navbar from './components/Navbar.vue'
import ReceiptModal from './components/ReceiptModal.vue'
import EditReceiptModal from './components/EditReceiptModal.vue'
import OfflineNotice from './components/OfflineNotice.vue'

const route = useRoute()
const isLoginPage = computed(() => route.name === 'login')
const mobileSidebarOpen = ref(false)

onMounted(() => {
  if (store.darkMode) {
    document.documentElement.setAttribute('data-theme', 'dark')
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
})
</script>
