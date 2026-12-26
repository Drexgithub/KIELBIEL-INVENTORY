<template>
  <div class="og-cost-page">
    <div class="og-page-header">
      <div class="og-page-title-box">
        <h1 class="og-page-title">Cost Ledger & Margins</h1>
        <p class="og-page-subtitle">Product purchase capital costs, profit margins per unit, and net revenue calculations.</p>
      </div>
      <div class="og-header-actions">
        <div class="og-badge active" style="padding: 6px 14px; font-size: 0.8rem;">
          <DollarSign style="width: 14px; height: 14px; color: var(--kb-green-text);" />
          <span>Average Margin: {{ averageMargin.toFixed(1) }}%</span>
        </div>
      </div>
    </div>

    <!-- Product Cost & Margin Table -->
    <div class="card kb-scroll-anchor">
      <div class="card-header" style="flex-wrap: wrap; gap: 1rem;">
        <h2 class="card-title">Product Purchase Price Ledger</h2>
        <div class="search-container" style="max-width: 320px;">
          <Search class="search-icon" />
          <input type="text" v-model="search" placeholder="Search product name, SKU..." />
        </div>
      </div>

      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Unit Cost (Capital)</th>
              <th>Selling Price</th>
              <th>Profit / Unit</th>
              <th>Margin (%)</th>
              <th>In Stock</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in pagedProducts" :key="p.id">
              <td><span style="font-weight: 700; color: var(--primary);">{{ p.sku }}</span></td>
              <td><strong style="color: var(--text-main);">{{ p.name }}</strong></td>
              <td><span class="user-pill" style="display: inline-block; font-size: 0.75rem; padding: 2px 10px;">{{ p.category }}</span></td>
              
              <!-- Editable Unit Cost Field -->
              <td>
                <div style="display: flex; align-items: center; gap: 4px;">
                  <span style="color: var(--text-muted); font-weight: 600;">₱</span>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0"
                    v-model.number="p.cost" 
                    class="form-input" 
                    style="width: 100px; padding: 4px 8px; height: 34px; font-weight: 700;"
                    @change="updateProductPricing(p)"
                  />
                </div>
              </td>

              <!-- Editable Selling Price Field -->
              <td>
                <div style="display: flex; align-items: center; gap: 4px;">
                  <span style="color: var(--text-muted); font-weight: 600;">₱</span>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0"
                    v-model.number="p.price" 
                    class="form-input" 
                    style="width: 100px; padding: 4px 8px; height: 34px; font-weight: 700; color: var(--primary);"
                    @change="updateProductPricing(p)"
                  />
                </div>
              </td>

              <!-- Profit per unit -->
              <td class="font-bold" :style="{ color: (p.price - p.cost) >= 0 ? 'var(--kb-green-text)' : 'var(--kb-red-text)' }">
                ₱{{ (p.price - p.cost).toFixed(2) }}
              </td>

              <!-- Margin % -->
              <td>
                <span class="status-badge" :class="(p.price - p.cost) >= 0 ? 'status-completed' : 'status-cancelled'">
                  {{ getMarginPercent(p).toFixed(1) }}%
                </span>
              </td>

              <!-- Stock Quantity -->
              <td>{{ p.quantity }}</td>

              <!-- Save Action Button -->
              <td style="text-align: right;">
                <button class="btn btn-mint btn-sm" @click="updateProductPricing(p)">
                  <Save style="width: 14px; height: 14px;" /> Save
                </button>
              </td>
            </tr>
            <tr v-if="!filteredProducts.length">
              <td colspan="9" class="text-center" style="padding: 3rem 0; color: var(--text-muted);">
                No products found matching your search.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <PaginationBar v-model:page="page" :total="filteredProducts.length" label="Cost ledger pages" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { store } from '../store/inventoryStore.js'
import { usePagination } from '../composables/usePagination.js'
import PaginationBar from '../components/PaginationBar.vue'
import { DollarSign, Search, Save } from 'lucide-vue-next'

const search = ref('')

const filteredProducts = computed(() => {
  if (!search.value.trim()) return store.products
  const q = search.value.toLowerCase().trim()
  return store.products.filter(p => 
    p.name.toLowerCase().includes(q) || 
    p.sku.toLowerCase().includes(q) || 
    p.category.toLowerCase().includes(q)
  )
})

const { page, pagedItems: pagedProducts } = usePagination(filteredProducts, search)

const averageMargin = computed(() => {
  if (!store.products.length) return 0
  const margins = store.products.map(p => getMarginPercent(p))
  return margins.reduce((a, b) => a + b, 0) / margins.length
})

function getMarginPercent(p) {
  if (!p.price || p.price <= 0) return 0
  return ((p.price - p.cost) / p.price) * 100
}

async function updateProductPricing(p) {
  if (p.cost === null || p.cost === undefined || isNaN(p.cost) || p.cost < 0) p.cost = 0
  if (p.price === null || p.price === undefined || isNaN(p.price) || p.price < 0) p.price = 0
  try {
    await store.updateProduct(p)
    alert(`Updated pricing for "${p.name}"!\nCost: ₱${Number(p.cost).toFixed(2)} | Selling Price: ₱${Number(p.price).toFixed(2)}`)
  } catch (err) {
    alert(`❌ Failed to update pricing for "${p.name}":\n${err.message || err}`)
  }
}
</script>
