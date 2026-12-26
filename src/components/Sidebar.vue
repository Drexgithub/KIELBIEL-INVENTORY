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
      <div class="og-surprise-box" @click="showHelp = true" title="System Quick Guide">
        <div class="kb-warehouse-icon">
          <Home style="width: 16px; height: 16px;" />
        </div>
        <div style="flex: 1; min-width: 0;">
          <div class="kb-warehouse-title">KielBiel Main Store</div>
          <div class="kb-warehouse-sub">Rawis, Legazpi City</div>
        </div>
      </div>

      <div class="kb-sidebar-divider"></div>

      <a href="javascript:void(0)" class="og-nav-item" @click="showHelp = true" title="System Guide">
        <HelpCircle class="og-nav-icon" />
        <span>System Guide</span>
      </a>

      <a href="javascript:void(0)" class="og-nav-item" @click="handleLogout" title="Log out">
        <LogOut class="og-nav-icon" />
        <span>Log out</span>
      </a>
    </div>

    <!-- Help Modal -->
    <Teleport to="body">
    <div v-if="showHelp" class="modal-overlay" @click.self="showHelp = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>KIELBIEL CONSUMER Receipt &amp; Inventory Guide</h3>
          <button class="icon-btn" @click="showHelp = false">
            <X style="width: 16px; height: 16px;" />
          </button>
        </div>
        <div class="modal-body" style="font-size: 0.88rem; line-height: 1.65; color: var(--kb-text-secondary);">
          <p style="color: var(--kb-text-primary); font-weight: 700; margin-top: 0;">
            Welcome to KIELBIEL CONSUMER GOODS TRADING Receipt &amp; Inventory System.
          </p>
          <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 10px; margin: 12px 0;">
            <li><strong style="color: var(--kb-text-primary);">Dashboard:</strong> Visual telemetry showing live revenue vs expense spline curves, category breakdowns, daily calendar navigator, and key KPI cards in Philippine Peso (₱).</li>
            <li><strong style="color: var(--kb-text-primary);">Receipts:</strong> Comprehensive receipts ledger auditing all sales transactions, payment methods, and live database sync.</li>
            <li><strong style="color: var(--kb-text-primary);">Create Receipt:</strong> High-speed sales entry with real-time barcode/item search, cart calculation, and instant A4 official receipt printing.</li>
            <li><strong style="color: var(--kb-text-primary);">Customers:</strong> Customer directory with tiering (VIP, Wholesale, Regular) and spending history.</li>
            <li><strong style="color: var(--kb-text-primary);">Products:</strong> Product inventory catalog with live stock tracking, stock replenishment (Add Stock), and costing.</li>
            <li><strong style="color: var(--kb-text-primary);">Categories:</strong> Departmental category lines and product segmentation.</li>
            <li><strong style="color: var(--kb-text-primary);">Suppliers:</strong> Supplier accounts, replenishment purchase orders, and expenditure analytics.</li>
          </ul>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="showHelp = false">Close Guide</button>
        </div>
      </div>
    </div>
    </Teleport>
  </aside>
</template>

<script setup>
import { ref } from 'vue'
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
  HelpCircle,
  LogOut,
  X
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
const showHelp = ref(false)

function handleLogout() {
  store.logout()
  router.push('/login')
}
</script>
