<template>
  <aside class="og-sidebar" :class="{ 'is-open': mobileOpen }">
    <!-- Main Navigation List -->
    <div>
      <div class="kb-menu-label">MAIN MENU</div>

      <nav class="og-sidebar-nav" @click="$emit('close-mobile')">
        <!-- 1. Dashboard -->
        <router-link
          to="/dashboard"
          class="og-nav-item"
          :class="{ active: route.name === 'dashboard' }"
          title="Dashboard"
        >
          <LayoutGrid class="og-nav-icon" />
          <span>Dashboard</span>
        </router-link>

        <!-- 2. Create Receipt -->
        <router-link
          to="/pos"
          class="og-nav-item"
          :class="{ active: route.name === 'pos' }"
          title="Create Receipt"
        >
          <CreditCard class="og-nav-icon" />
          <span>Create Receipt</span>
        </router-link>

        <!-- 3. Receipts -->
        <router-link
          to="/receipts"
          class="og-nav-item"
          :class="{ active: route.name === 'receipts' }"
          title="Receipts Ledger"
        >
          <Receipt class="og-nav-icon" />
          <span>Receipts</span>
          <span v-if="store.receipts.length" class="og-nav-badge">{{ store.receipts.length }}</span>
        </router-link>

        <!-- 4. Products -->
        <router-link
          to="/products"
          class="og-nav-item"
          :class="{ active: route.name === 'products' }"
          title="Products Inventory"
        >
          <Package class="og-nav-icon" />
          <span>Products</span>
        </router-link>

        <!-- 5. Cost Ledger (Accounting) -->
        <router-link
          to="/cost-ledger"
          class="og-nav-item"
          :class="{ active: route.name === 'cost-ledger' }"
          title="Cost Ledger & COGS"
        >
          <BarChart3 class="og-nav-icon" />
          <span>Cost ledger</span>
        </router-link>

        <!-- 6. Clients Management (Customers) -->
        <router-link
          to="/customers"
          class="og-nav-item"
          :class="{ active: route.name === 'customers' }"
          title="Clients management"
        >
          <Users class="og-nav-icon" />
          <span>Clients</span>
        </router-link>

        <!-- 7. Categories -->
        <router-link
          to="/categories"
          class="og-nav-item"
          :class="{ active: route.name === 'categories' }"
          title="Categories"
        >
          <Layers class="og-nav-icon" />
          <span>Categories</span>
        </router-link>

        <!-- 8. Suppliers -->
        <router-link
          to="/suppliers"
          class="og-nav-item"
          :class="{ active: route.name === 'suppliers' }"
          title="Suppliers"
        >
          <Truck class="og-nav-icon" />
          <span>Suppliers</span>
        </router-link>
      </nav>
    </div>

    <!-- Sidebar Footer: Store Card & Utility Links -->
    <div class="og-sidebar-bottom">
      <div class="og-surprise-box">
        <div class="kb-warehouse-icon">
          <Home style="width: 16px; height: 16px;" />
        </div>
        <div style="flex: 1; min-width: 0;">
          <div class="kb-warehouse-title">KielBiel Main Store</div>
          <div class="kb-warehouse-sub">Rawis, Legazpi City</div>
        </div>
      </div>

      <div class="kb-sidebar-divider"></div>

      <a href="javascript:void(0)" class="og-nav-item" @click="handleLogout" title="Log out">
        <LogOut class="og-nav-icon" />
        <span>Log out</span>
      </a>
    </div>
  </aside>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { store } from '../store/inventoryStore.js'
import {
  LayoutGrid,
  Receipt,
  Users,
  Package,
  Layers,
  CreditCard,
  Truck,
  BarChart3,
  Home,
  LogOut
} from 'lucide-vue-next'

defineProps({
  mobileOpen: {
    type: Boolean,
    default: false
  }
})

defineEmits(['close-mobile'])

const route = useRoute()
const router = useRouter()

function handleLogout() {
  store.logout()
  router.push('/login')
}
</script>
