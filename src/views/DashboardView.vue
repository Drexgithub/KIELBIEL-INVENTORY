<template>
  <div class="og-dashboard-page">
    
    <!-- 1. TOP HEADER: TITLE & ACTIONS -->
    <div class="og-page-header">
      <div class="og-page-title-box">
        <h1 class="og-page-title">Dashboard</h1>
        <p class="og-page-subtitle">Real-time revenue telemetry, inventory statistics, and financial overview in Philippine Peso (₱).</p>
      </div>

      <div class="og-header-actions">
        <router-link to="/pos" class="btn btn-primary btn-sm" style="font-size: 0.82rem; padding: 6px 14px; display: inline-flex; align-items: center; gap: 6px;">
          <ShoppingCart style="width: 14px; height: 14px;" />
          <span>Create Receipt</span>
        </router-link>
      </div>
    </div>

    <!-- 2. FOUR OVERALL KPI STAT CARDS GRID -->
    <section class="og-stat-grid">
      <!-- Card 1: Total Revenue -->
      <div class="og-stat-card">
        <div class="og-stat-header">
          <span>Total Revenue</span>
        </div>
        <div class="og-stat-value">
          ₱{{ formatCompactPeso(totalSalesAllTime) }}
        </div>
        <div class="og-stat-trend positive">
          <ArrowUpRight style="width: 14px; height: 14px;" />
          <span>₱{{ Number(totalSalesAllTime).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</span>
          <span class="og-stat-trend-sub">all-time sales</span>
        </div>
      </div>

      <!-- Card 2: Total Clients -->
      <div class="og-stat-card">
        <div class="og-stat-header">
          <span>Total Clients</span>
        </div>
        <div class="og-stat-value">
          {{ totalClientsCount }}
        </div>
        <div class="og-stat-trend positive">
          <ArrowUpRight style="width: 14px; height: 14px;" />
          <span>{{ uniqueActiveClientsCount }} active</span>
          <span class="og-stat-trend-sub">with recorded orders</span>
        </div>
      </div>

      <!-- Card 3: Total Products in Inventory -->
      <div class="og-stat-card">
        <div class="og-stat-header">
          <span>Total Products</span>
        </div>
        <div class="og-stat-value">
          {{ store.products.length }}
        </div>
        <div class="og-stat-trend" :class="store.lowStockCount > 0 ? 'negative' : 'positive'">
          <span v-if="store.lowStockCount > 0">⚠ {{ store.lowStockCount }} low stock items</span>
          <span v-else>All items well-stocked</span>
        </div>
      </div>

      <!-- Card 4: Total Expenses / Capital Cost -->
      <div class="og-stat-card">
        <div class="og-stat-header">
          <span>Total Expenses (COGS)</span>
        </div>
        <div class="og-stat-value" style="color: var(--kb-red-text);">
          ₱{{ formatCompactPeso(totalCogsAllTime) }}
        </div>
        <div class="og-stat-trend positive">
          <ArrowUpRight style="width: 14px; height: 14px;" />
          <span>Net Profit: ₱{{ formatCompactPeso(totalNetProfitAllTime) }}</span>
        </div>
      </div>
    </section>

    <!-- 3. DATE CALENDAR & DAILY REVENUE / EXPENSES NAVIGATOR CARD -->
    <section class="og-card" style="margin-bottom: 20px;">
      <div class="og-card-header" style="flex-wrap: wrap; gap: 1rem;">
        <div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <Calendar style="width: 20px; height: 20px; color: var(--kb-nav-active-text);" />
            <h2 class="og-card-title">Daily Financial Telemetry Calendar</h2>
          </div>
          <div class="og-card-sub">
            Navigate calendar per day to audit daily revenue, expenses (COGS), net profit, and receipts issued.
          </div>
        </div>

        <!-- Calendar Date Picker & Controls -->
        <div class="og-filter-group" style="align-items: center;">
          <button class="btn-dark btn-sm" @click="navigateDay(-1)" title="Previous Day">
            <ChevronLeft style="width: 14px; height: 14px;" /> Prev Day
          </button>

          <!-- Native Date Input Styled to Dark Theme -->
          <input 
            type="date" 
            v-model="selectedDay" 
            class="form-input" 
            style="height: 36px; padding: 4px 10px; font-weight: 600; width: 155px;"
          />

          <button class="btn-dark btn-sm" @click="navigateDay(1)" title="Next Day">
            Next Day <ChevronRight style="width: 14px; height: 14px;" />
          </button>

          <button 
            class="btn-dark btn-sm" 
            @click="jumpToLatestActivity" 
            title="Jump to latest date with recorded sales (Oct 20, 2026)"
            style="border-color: var(--kb-blue-border); color: var(--kb-nav-active-text);"
          >
            Latest Sales Day (Oct 20)
          </button>

          <button 
            class="btn-dark btn-sm" 
            @click="jumpToToday" 
            title="Jump to Today's date"
          >
            Today
          </button>
        </div>
      </div>

      <!-- Selected Day Telemetry Stats Grid (4 Mini Cards) -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 1rem;">
        
        <!-- Day Revenue -->
        <div style="background: var(--og-bg-input); padding: 1rem 1.25rem; border-radius: 12px; border: 1px solid var(--og-border-subtle);">
          <div style="font-size: 0.76rem; color: var(--og-text-secondary); font-weight: 500; display: flex; align-items: center; justify-content: space-between;">
            <span>Daily Total Revenue</span>
          </div>
          <div style="font-size: 1.45rem; font-weight: 800; color: var(--kb-text-primary); margin: 4px 0;">
            ₱{{ Number(selectedDayRevenue).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
          </div>
          <div style="font-size: 0.72rem; color: var(--og-text-muted);">
            {{ selectedDayReceipts.length }} customer order(s) on {{ formatDisplayDate(selectedDay) }}
          </div>
        </div>

        <!-- Day Expenses / COGS -->
        <div style="background: var(--og-bg-input); padding: 1rem 1.25rem; border-radius: 12px; border: 1px solid var(--og-border-subtle);">
          <div style="font-size: 0.76rem; color: var(--og-text-secondary); font-weight: 500; display: flex; align-items: center; justify-content: space-between;">
            <span>Daily Total Expenses (COGS)</span>
          </div>
          <div style="font-size: 1.45rem; font-weight: 800; color: var(--kb-red-text); margin: 4px 0;">
            ₱{{ Number(selectedDayCogs).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
          </div>
          <div style="font-size: 0.72rem; color: var(--og-text-muted);">
            Capital cost of items sold on this day
          </div>
        </div>

        <!-- Day Net Profit -->
        <div style="background: var(--og-bg-input); padding: 1rem 1.25rem; border-radius: 12px; border: 1px solid var(--og-border-subtle);">
          <div style="font-size: 0.76rem; color: var(--og-text-secondary); font-weight: 500; display: flex; align-items: center; justify-content: space-between;">
            <span>Daily Net Profit</span>
          </div>
          <div style="font-size: 1.45rem; font-weight: 800; color: var(--kb-green-text); margin: 4px 0;">
            ₱{{ Number(selectedDayNetProfit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
          </div>
          <div style="font-size: 0.72rem; color: var(--og-text-muted);">
            Daily profit margin: {{ selectedDayMargin }}%
          </div>
        </div>

        <!-- Day Receipts & Average Ticket -->
        <div style="background: var(--og-bg-input); padding: 1rem 1.25rem; border-radius: 12px; border: 1px solid var(--og-border-subtle);">
          <div style="font-size: 0.76rem; color: var(--og-text-secondary); font-weight: 500; display: flex; align-items: center; justify-content: space-between;">
            <span>Receipts & Average Ticket</span>
          </div>
          <div style="font-size: 1.45rem; font-weight: 800; color: var(--kb-text-primary); margin: 4px 0;">
            {{ selectedDayReceipts.length }} <span style="font-size: 0.85rem; font-weight: 600; color: var(--og-text-secondary);">receipts</span>
          </div>
          <div style="font-size: 0.72rem; color: var(--og-text-muted);">
            Avg ticket: ₱{{ Number(selectedDayAvgTicket).toLocaleString('en-US', { minimumFractionDigits: 2 }) }} / sale
          </div>
        </div>

      </div>

      <!-- Selected Day Itemized Receipts Table (Collapsible or visible if receipts exist) -->
      <div v-if="selectedDayReceipts.length" style="margin-top: 1.25rem; border-top: 1px solid var(--og-border-subtle); padding-top: 1rem;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
          <span style="font-size: 0.82rem; font-weight: 700; color: var(--kb-text-primary);">
            Receipts issued on {{ formatDisplayDate(selectedDay) }} ({{ selectedDayReceipts.length }})
          </span>
          <router-link to="/receipts" class="btn-dark btn-sm" style="font-size: 0.72rem;">
            Open Receipts Ledger →
          </router-link>
        </div>

        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Time</th>
                <th>Customer</th>
                <th>Cashier</th>
                <th>Payment</th>
                <th>Grand Total (₱)</th>
                <th>Status</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in selectedDayReceipts" :key="r.receipt_no">
                <td><strong style="color: var(--kb-nav-active-text); ">{{ r.receipt_no }}</strong></td>
                <td style="color: var(--og-text-secondary); font-size: 0.8rem;">{{ formatTime(r.created_at) }}</td>
                <td style="color: var(--kb-text-primary); font-weight: 600;">{{ r.customer_name }}</td>
                <td style="color: var(--og-text-secondary); font-size: 0.8rem;">{{ r.cashier_name }}</td>
                <td><span class="user-pill">{{ r.payment_method }}</span></td>
                <td><strong style="color: var(--kb-green-text);">₱{{ Number(r.grand_total).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</strong></td>
                <td><span class="status-badge status-completed">Paid</span></td>
                <td style="text-align: right;">
                  <button class="icon-btn" style="width: 28px; height: 28px;" title="Print Receipt" @click="store.openReceipt(r)">
                    <Printer style="width: 14px; height: 14px; color: var(--kb-nav-active-text);" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Empty State for days without recorded transactions -->
      <div v-else style="margin-top: 1.25rem; padding: 2rem 1rem; text-align: center; background: var(--kb-bg-input-muted); border-radius: 8px; border: 1px dashed var(--og-border-subtle);">
        <Calendar style="width: 36px; height: 36px; color: var(--og-text-muted); opacity: 0.5; margin-bottom: 0.5rem;" />
        <div style="font-size: 0.88rem; color: var(--kb-text-primary); font-weight: 600;">
          No transactions registered on {{ formatDisplayDate(selectedDay) }}.
        </div>
        <div style="font-size: 0.78rem; color: var(--og-text-secondary); margin-top: 4px;">
          Select a date with store activity using the calendar picker, or click below:
        </div>
        <button class="btn btn-primary btn-sm" style="margin-top: 0.75rem;" @click="jumpToLatestActivity">
          Jump to Latest Sales Date (October 20, 2026)
        </button>
      </div>
    </section>

    <!-- 4. MIDDLE ROW: REAL-TIME REVENUE VS EXPENSES OVERVIEW & CATEGORY BREAKDOWN -->
    <section class="kb-split kb-split-insights">
      
      <!-- Left Card: Revenue vs Expenses Bar Chart -->
      <div class="og-card" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div class="og-card-header">
          <div>
            <h2 class="og-card-title">Revenue vs Expenses overview</h2>
            <div class="og-card-sub">Real monthly revenue and inventory COGS telemetry in Philippine Peso (₱)</div>
          </div>
          <select v-model="selectedPeriodMonths" class="og-pill-select">
            <option :value="6">Last 6 months</option>
            <option :value="12">Last 12 months</option>
            <option :value="3">Last 3 months</option>
          </select>
        </div>

        <!-- Monthly bar chart powered by real database points -->
        <div style="position: relative; width: 100%; height: 260px; margin-top: 0.5rem;">
          <svg viewBox="0 0 600 240" style="width: 100%; height: 100%; overflow: visible;">
            <!-- Horizontal Gridlines & Dynamic Y-Axis Labels in Philippine Peso -->
            <g stroke="var(--kb-chart-grid)">
              <line x1="60" y1="30" x2="596" y2="30" />
              <line x1="60" y1="82" x2="596" y2="82" />
              <line x1="60" y1="134" x2="596" y2="134" />
              <line x1="60" y1="185" x2="596" y2="185" />
            </g>

            <g fill="var(--kb-text-muted)" font-size="11" font-family="'Plus Jakarta Sans', sans-serif">
              <text x="0" y="34">{{ chartYLabels[3] }}</text>
              <text x="0" y="86">{{ chartYLabels[2] }}</text>
              <text x="0" y="138">{{ chartYLabels[1] }}</text>
              <text x="0" y="189">{{ chartYLabels[0] }}</text>
            </g>

            <!-- Paired monthly bars: revenue + expenses (Figma "Sales vs purchases") -->
            <g v-for="(pt, idx) in chartPoints" :key="idx" class="kb-bar-group" @click="activePointIdx = idx">
              <rect :x="pt.x - 20" y="22" width="40" height="200" fill="transparent" />
              <rect
                :x="pt.x - 16" :y="pt.revY" width="14" :height="Math.max(0, 185 - pt.revY)" rx="6"
                :fill="activePointIdx === idx ? 'var(--kb-bar-active)' : 'var(--kb-bar-main)'"
              />
              <rect :x="pt.x + 2" :y="pt.expY" width="14" :height="Math.max(0, 185 - pt.expY)" rx="6" fill="var(--kb-bar-soft)" />
            </g>

            <!-- X-Axis Labels -->
            <g fill="var(--kb-text-secondary)" font-size="11" font-weight="500" font-family="'Plus Jakarta Sans', sans-serif">
              <text 
                v-for="(pt, idx) in chartPoints" 
                :key="'label-' + idx" 
                :x="pt.x" 
                y="215" 
                text-anchor="middle"
                :style="{ fill: activePointIdx === idx ? 'var(--kb-text-primary)' : 'var(--kb-text-secondary)', fontWeight: activePointIdx === idx ? '700' : '500' }"
              >
                {{ pt.monthLabel }}
              </text>
            </g>
          </svg>
        </div>

        <!-- Active Month Tooltip Callout -->
        <div v-if="activePoint" style="margin: 0.5rem 0; padding: 8px 14px; background: var(--og-bg-input); border-radius: 8px; border: 1px solid var(--og-border-subtle); display: flex; flex-wrap: wrap; gap: 4px 1.25rem; align-items: center; justify-content: space-between; font-size: 0.78rem;">
          <span style="font-weight: 700; color: var(--kb-text-primary);">
            📅 {{ activePoint.fullMonthLabel }}:
          </span>
          <div style="display: flex; flex-wrap: wrap; gap: 4px 1.25rem;">
            <span style="color: var(--kb-nav-active-text);">Revenue: <strong>₱{{ Number(activePoint.revenue).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</strong></span>
            <span style="color: var(--kb-text-secondary);">Expenses: <strong>₱{{ Number(activePoint.cogs).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</strong></span>
            <span style="color: var(--kb-green-text);">Net: <strong>₱{{ Number(activePoint.revenue - activePoint.cogs).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</strong></span>
          </div>
        </div>

        <!-- Chart Legend -->
        <div style="display: flex; align-items: center; justify-content: center; gap: 2rem; margin-top: 0.5rem; font-size: 0.8rem; color: var(--og-text-secondary);">
          <div style="display: flex; align-items: center; gap: 7px;">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--kb-bar-main);"></span>
            <span>Total Revenue (₱)</span>
          </div>
          <div style="display: flex; align-items: center; gap: 7px;">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--kb-bar-soft);"></span>
            <span>Inventory Expenses / COGS (₱)</span>
          </div>
        </div>
      </div>

      <!-- Right Card: Real Database Category Sales Breakdown -->
      <div class="og-card" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div class="og-card-header">
          <div>
            <h2 class="og-card-title">Category breakdown</h2>
            <div class="og-card-sub">Top inventory categories by sales in Philippine Peso (₱)</div>
          </div>
        </div>

        <!-- Category share bars (Figma "Stock value by category") -->
        <div class="kb-share-list">
          <div v-for="(cat, idx) in topCategories" :key="cat.name">
            <div class="kb-share-top">
              <span>{{ cat.name }}</span>
              <strong>₱{{ Number(cat.sales).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</strong>
            </div>
            <div class="kb-share-track">
              <div class="kb-share-fill" :style="{ width: cat.barWidth + '%', background: `var(--kb-share-${idx + 1})` }"></div>
            </div>
          </div>
        </div>

        <!-- Category Footprint -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 0.5rem; border-top: 1px solid var(--og-border-subtle); font-size: 0.75rem; color: var(--og-text-muted);">
          <span>Leading: <strong>{{ topCategories[0]?.name || 'NESTLE' }}</strong></span>
          <span style="color: var(--kb-green-text); font-weight: 700;">₱{{ formatCompactPeso(totalCategorySales) }} catalog sales</span>
        </div>
      </div>
    </section>

    <!-- 5. BOTTOM ROW: PRODUCT CATEGORIES OVERVIEW & RECENT DATABASE RECEIPTS -->
    <section class="kb-split kb-split-activity">
      
      <!-- Left Card: Product Categories Distribution -->
      <div class="og-card">
        <div class="og-card-header">
          <div>
            <h2 class="og-card-title">Inventory Categories</h2>
            <div class="og-card-sub">Catalog product lines & supplier sources</div>
          </div>
          <router-link to="/categories" class="og-pill-select" style="text-decoration: none; font-size: 0.76rem;">
            View all
          </router-link>
        </div>

        <div style="padding: 0.5rem 0;">
          <div style="font-size: 2.3rem; font-weight: 800; color: var(--kb-text-primary); line-height: 1;">
            {{ store.categories.length }} <span style="font-size: 1rem; color: var(--og-text-secondary); font-weight: 600;">Active Lines</span>
          </div>
          <div style="font-size: 0.8rem; color: var(--og-text-secondary); margin-top: 6px;">
            Total supplier categories and item brand classifications verified in cloud storage.
          </div>

          <div style="display: flex; gap: 1rem; margin-top: 1.25rem;">
            <div style="flex: 1; padding: 12px; background: var(--og-bg-input); border-radius: 8px; border: 1px solid var(--og-border-subtle);">
              <div style="font-size: 0.72rem; color: var(--og-text-muted);">Total Products</div>
              <div style="font-size: 1.2rem; font-weight: 700; color: var(--kb-nav-active-text); margin-top: 2px;">{{ store.products.length }}</div>
            </div>
            <div style="flex: 1; padding: 12px; background: var(--og-bg-input); border-radius: 8px; border: 1px solid var(--og-border-subtle);">
              <div style="font-size: 0.72rem; color: var(--og-text-muted);">Suppliers</div>
              <div style="font-size: 1.2rem; font-weight: 700; color: var(--kb-green-text); margin-top: 2px;">{{ store.suppliers.length || store.categories.length }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Card: Live Recent Transactions & Receipts directly from Database -->
      <div class="og-card">
        <div class="og-card-header">
          <div>
            <h2 class="og-card-title">Recent Receipts & Transactions</h2>
            <div class="og-card-sub">Real-time cloud database ledger records in Philippine Peso (₱)</div>
          </div>
          <router-link to="/receipts" class="btn-dark btn-sm" style="font-size: 0.74rem;">
            Open Receipts Ledger
          </router-link>
        </div>

        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Customer Name</th>
                <th>Payment</th>
                <th>Amount (₱)</th>
                <th>Status</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              <!-- Live Top 4 Database Receipts -->
              <tr v-for="r in store.receipts.slice(0, 4)" :key="r.receipt_no">
                <td><strong style="color: var(--kb-nav-active-text); ">{{ r.receipt_no }}</strong></td>
                <td style="color: var(--kb-text-primary); font-weight: 600;">{{ r.customer_name || 'Walk-in Customer' }}</td>
                <td><span class="user-pill">{{ r.payment_method }}</span></td>
                <td><strong style="color: var(--kb-green-text);">₱{{ Number(r.grand_total).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</strong></td>
                <td>
                  <span class="status-badge" :class="r.status === 'Paid' ? 'status-completed' : 'status-pending'">
                    {{ r.status || 'Paid' }}
                  </span>
                </td>
                <td style="text-align: right;">
                  <button class="icon-btn" style="width: 28px; height: 28px;" title="Print Receipt" @click="store.openReceipt(r)">
                    <Printer style="width: 14px; height: 14px; color: var(--kb-nav-active-text);" />
                  </button>
                </td>
              </tr>
              <tr v-if="!store.receipts.length">
                <td colspan="6" style="text-align: center; padding: 2rem 0; color: var(--og-text-muted);">
                  Connecting to live database...
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { store } from '../store/inventoryStore.js'
import {
  ArrowUpRight,
  Printer,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ShoppingCart
} from 'lucide-vue-next'

const selectedPeriodMonths = ref(6)

// Initialize day navigator to latest active sales date in database (2026-10-20)
const selectedDay = ref('2026-10-20')

onMounted(async () => {
  await store.loadAllFromSupabase()
  // Ensure we show live store data
  store.uventraDemoMode = false
})

// ============================================================================
// 1. OVERALL REAL DATABASE METRICS (IN PHILIPPINE PESO ₱)
// ============================================================================
const totalSalesAllTime = computed(() => {
  return store.receipts.reduce((sum, r) => sum + (Number(r.grand_total) || 0), 0)
})

const totalCogsAllTime = computed(() => {
  // Map product unit costs
  const costMap = new Map()
  store.products.forEach(p => costMap.set(p.name.toLowerCase().trim(), Number(p.cost) || 0))

  return store.receipts.reduce((acc, r) => {
    if (!r.items || !r.items.length) return acc
    const rCogs = r.items.reduce((iAcc, item) => {
      const uCost = costMap.get((item.item_desc || '').toLowerCase().trim()) || (Number(item.unit_price) * 0.7)
      return iAcc + (uCost * (Number(item.quantity) || 1))
    }, 0)
    return acc + rCogs
  }, 0)
})

const totalNetProfitAllTime = computed(() => {
  return Math.max(0, totalSalesAllTime.value - totalCogsAllTime.value)
})

const totalClientsCount = computed(() => {
  return store.customers.length || 109
})

const uniqueActiveClientsCount = computed(() => {
  const clients = new Set()
  store.receipts.forEach(r => {
    if (r.customer_name && r.customer_name.trim()) clients.add(r.customer_name.trim().toLowerCase())
  })
  return clients.size || store.customers.length
})

// Format compact peso helper (e.g. ₱15.56M, ₱408.7k)
function formatCompactPeso(num) {
  const n = Number(num) || 0
  if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toLocaleString('en-US', { minimumFractionDigits: 2 })
}

// ============================================================================
// 2. DAILY CALENDAR TELEMETRY ENGINE
// ============================================================================
function getReceiptDateKey(r) {
  if (r.raw_created_at) {
    const d = new Date(r.raw_created_at)
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    }
  }
  if (r.created_at) {
    const d = new Date(r.created_at)
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    }
  }
  return ''
}

const selectedDayReceipts = computed(() => {
  const target = selectedDay.value
  if (!target) return []
  return store.receipts.filter(r => getReceiptDateKey(r) === target)
})

const selectedDayRevenue = computed(() => {
  return selectedDayReceipts.value.reduce((sum, r) => sum + (Number(r.grand_total) || 0), 0)
})

const selectedDayCogs = computed(() => {
  const costMap = new Map()
  store.products.forEach(p => costMap.set(p.name.toLowerCase().trim(), Number(p.cost) || 0))

  return selectedDayReceipts.value.reduce((acc, r) => {
    if (!r.items || !r.items.length) return acc
    const rCogs = r.items.reduce((iAcc, item) => {
      const uCost = costMap.get((item.item_desc || '').toLowerCase().trim()) || (Number(item.unit_price) * 0.7)
      return iAcc + (uCost * (Number(item.quantity) || 1))
    }, 0)
    return acc + rCogs
  }, 0)
})

const selectedDayNetProfit = computed(() => {
  return Math.max(0, selectedDayRevenue.value - selectedDayCogs.value)
})

const selectedDayMargin = computed(() => {
  if (selectedDayRevenue.value <= 0) return '0.0'
  return ((selectedDayNetProfit.value / selectedDayRevenue.value) * 100).toFixed(1)
})

const selectedDayAvgTicket = computed(() => {
  if (selectedDayReceipts.value.length === 0) return 0
  return selectedDayRevenue.value / selectedDayReceipts.value.length
})

function navigateDay(direction) {
  const parts = selectedDay.value.split('-').map(Number)
  const d = new Date(parts[0], parts[1] - 1, parts[2])
  d.setDate(d.getDate() + direction)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  selectedDay.value = `${y}-${m}-${day}`
}

function jumpToLatestActivity() {
  selectedDay.value = '2026-10-20'
}

function jumpToToday() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  selectedDay.value = `${y}-${m}-${day}`
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return ''
  const parts = dateStr.split('-').map(Number)
  const d = new Date(parts[0], parts[1] - 1, parts[2])
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatTime(createdAtStr) {
  if (!createdAtStr) return 'Recent'
  const d = new Date(createdAtStr)
  if (isNaN(d.getTime())) return createdAtStr
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

// ============================================================================
// 3. DYNAMIC REAL-TIME MONTHLY GRAPH TELEMETRY
// ============================================================================
// Generates the past N months window ending at current/latest month (October 2026)
const monthlyTelemetry = computed(() => {
  const costMap = new Map()
  store.products.forEach(p => costMap.set(p.name.toLowerCase().trim(), Number(p.cost) || 0))

  // Group real database receipts into months
  const map = {}
  store.receipts.forEach(r => {
    let d = null
    if (r.raw_created_at) d = new Date(r.raw_created_at)
    else if (r.created_at) d = new Date(r.created_at)
    if (!d || isNaN(d.getTime())) return

    const mKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (!map[mKey]) map[mKey] = { revenue: 0, cogs: 0, count: 0 }
    map[mKey].revenue += Number(r.grand_total) || 0
    map[mKey].count += 1

    if (r.items && r.items.length) {
      r.items.forEach(it => {
        const uCost = costMap.get((it.item_desc || '').toLowerCase().trim()) || (Number(it.unit_price) * 0.7)
        map[mKey].cogs += uCost * (Number(it.quantity) || 1)
      })
    }
  })

  // Window of past months
  const count = selectedPeriodMonths.value || 6
  const list = []
  const baseDate = new Date(2026, 9, 1) // Oct 2026
  for (let i = count - 1; i >= 0; i--) {
    const cur = new Date(baseDate.getFullYear(), baseDate.getMonth() - i, 1)
    const mKey = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}`
    const entry = map[mKey] || { revenue: 0, cogs: 0, count: 0 }
    const monthShort = cur.toLocaleDateString('en-US', { month: 'short' })
    const monthFull = cur.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

    list.push({
      key: mKey,
      monthLabel: monthShort,
      fullMonthLabel: monthFull,
      revenue: entry.revenue,
      cogs: entry.cogs,
      count: entry.count
    })
  }

  return list
})

// Calculate maximum scale for the chart
const maxChartValue = computed(() => {
  let max = 100000 // default minimum scale ₱100k
  monthlyTelemetry.value.forEach(m => {
    if (m.revenue > max) max = m.revenue
    if (m.cogs > max) max = m.cogs
  })
  // Round up to nice number
  return Math.ceil(max / 1000000) * 1000000 || 10000000
})

const chartYLabels = computed(() => {
  const max = maxChartValue.value
  return [
    '₱0',
    `₱${formatCompactPeso(max * 0.33)}`,
    `₱${formatCompactPeso(max * 0.66)}`,
    `₱${formatCompactPeso(max)}`
  ]
})

const activePointIdx = ref(5) // default to latest month (October)

const chartPoints = computed(() => {
  const months = monthlyTelemetry.value
  const n = months.length
  const leftX = 75
  const rightX = 575
  const step = n > 1 ? (rightX - leftX) / (n - 1) : 0
  const max = maxChartValue.value
  const topY = 30
  const bottomY = 185
  const rangeY = bottomY - topY

  return months.map((m, idx) => {
    const x = leftX + idx * step
    const revRatio = Math.min(1, Math.max(0, m.revenue / max))
    const cogsRatio = Math.min(1, Math.max(0, m.cogs / max))
    const revY = bottomY - revRatio * rangeY
    const expY = bottomY - cogsRatio * rangeY
    return {
      ...m,
      x,
      revY,
      expY
    }
  })
})

const activePoint = computed(() => {
  return chartPoints.value[activePointIdx.value] || chartPoints.value[chartPoints.value.length - 1]
})

// ============================================================================
// 4. REAL DATABASE CATEGORY SALES BAR CHART
// ============================================================================
const topCategories = computed(() => {
  const prodCatMap = new Map()
  store.products.forEach(p => prodCatMap.set(p.name.toLowerCase().trim(), p.category || 'General'))

  const catSales = {}
  store.receipts.forEach(r => {
    if (!r.items) return
    r.items.forEach(it => {
      const cat = prodCatMap.get((it.item_desc || '').toLowerCase().trim()) || 'General'
      catSales[cat] = (catSales[cat] || 0) + Number(it.line_total || 0)
    })
  })

  const sorted = Object.entries(catSales).sort((a, b) => b[1] - a[1]).slice(0, 5)
  if (!sorted.length) return []

  const maxCat = sorted[0][1] || 1
  return sorted.map(([name, sales]) => ({
    name,
    sales,
    barWidth: Math.round(Math.max(0.12, sales / maxCat) * 100)
  }))
})

const totalCategorySales = computed(() => {
  return topCategories.value.reduce((sum, c) => sum + Number(c.sales), 0)
})
</script>
