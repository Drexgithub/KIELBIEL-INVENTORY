<template>
  <div v-if="store.activeReceiptModal" id="receiptModal" class="modal-overlay" @click.self="store.closeReceipt">
    <div class="receipt-card printable-a4-document">
      <!-- The A4 sheet: the same layout on screen and on paper -->
      <div class="rc-sheet" ref="sheet">
        <header class="rc-head">
          <div>
            <h1 class="rc-company">KIEL BIEL CONSUMER GOODS TRADING</h1>
            <p class="rc-contact">Brgy.42 Rawis, Legazpi City</p>
            <p class="rc-contact">Cp# 09985317204</p>
          </div>
          <div class="rc-doc">
            <div class="rc-label">OFFICIAL RECEIPT / INVOICE</div>
            <div class="rc-number">{{ receipt.receipt_no }}</div>
          </div>
        </header>

        <dl class="rc-meta">
          <div><dt class="rc-label">Customer Name</dt><dd>{{ receipt.customer_name || 'Walk-in Customer' }}</dd></div>
          <div><dt class="rc-label">Customer Address</dt><dd>{{ customerAddress }}</dd></div>
          <div><dt class="rc-label">Date &amp; Time</dt><dd>{{ receipt.created_at }}</dd></div>
          <div><dt class="rc-label">Cashier</dt><dd>{{ receipt.cashier_name }}</dd></div>
          <div><dt class="rc-label">Payment Method</dt><dd>{{ receipt.payment_method }}</dd></div>
          <div><dt class="rc-label">Invoice Ref</dt><dd>{{ receipt.invoice_no }}</dd></div>
        </dl>

        <table class="rc-items">
          <colgroup>
            <col style="width: 50%;" /><col style="width: 10%;" /><col style="width: 20%;" /><col style="width: 20%;" />
          </colgroup>
          <thead>
            <tr>
              <th class="rc-label">Item Description</th>
              <th class="rc-label rc-num">Qty</th>
              <th class="rc-label rc-num">Unit Price</th>
              <th class="rc-label rc-num">Line Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in receiptItems" :key="idx">
              <td>{{ item.item_desc }}</td>
              <td class="rc-num">{{ item.quantity }}</td>
              <td class="rc-num">{{ peso(item.unit_price) }}</td>
              <td class="rc-num">{{ peso(item.line_total) }}</td>
            </tr>
            <!-- Fallback if receipt has zero items recorded -->
            <tr v-if="!receiptItems.length">
              <td colspan="4" class="rc-empty">No items recorded for this receipt.</td>
            </tr>
          </tbody>
        </table>

        <!-- Sized just before printing so the totals sit at the bottom of the last page -->
        <div class="rc-spacer"></div>

        <div class="rc-foot">
          <div class="rc-totals">
            <div><span>Subtotal</span><span>{{ peso(computedSubtotal) }}</span></div>
            <div v-if="receipt.discount > 0"><span>Discount</span><span>-{{ peso(receipt.discount) }}</span></div>
            <div v-if="receipt.tax > 0"><span>VAT / Tax</span><span>{{ peso(receipt.tax) }}</span></div>
            <div class="rc-grand"><span>Grand Total</span><span>{{ peso(computedGrandTotal) }}</span></div>
          </div>
          <div class="rc-signatures">
            <div>Authorized Signature</div>
            <div>Received By (Customer Signature)</div>
          </div>
        </div>
      </div>

      <!-- Action Buttons (Hidden on Print) -->
      <div class="modal-footer no-print-controls" style="margin-top: 1.5rem; justify-content: center; gap: 1rem; flex-wrap: wrap;">
        <button class="btn btn-outline" @click="store.closeReceipt">
          <X style="width: 16px; height: 16px;" /> Close
        </button>
        <button class="btn btn-primary" @click="printReceipt">
          <Printer style="width: 16px; height: 16px;" /> Print Full A4 Receipt
        </button>
        <button class="btn btn-outline" style="color: #3B82F6; border-color: rgba(59, 130, 246, 0.4);" @click="editReceiptFromModal">
          <Edit3 style="width: 16px; height: 16px;" /> Edit Receipt
        </button>
        <button class="btn btn-mint" @click="goToReceipts">
          <ArrowRight style="width: 16px; height: 16px;" /> View in Receipts Ledger
        </button>
        <button class="btn btn-outline" style="color: #EF4444; border-color: rgba(239, 68, 68, 0.4);" @click="deleteFromModal" :disabled="isDeletingModal">
          <Trash2 style="width: 16px; height: 16px;" /> {{ isDeletingModal ? 'Deleting...' : 'Delete Receipt' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store/inventoryStore.js'
import { Printer, X, ArrowRight, Trash2, Edit3 } from 'lucide-vue-next'

const router = useRouter()
const isDeletingModal = ref(false)

function editReceiptFromModal() {
  const currentRec = receipt.value
  store.closeReceipt()
  store.openEditReceipt(currentRec)
}

function goToReceipts() {
  store.closeReceipt()
  router.push('/receipts')
}

async function deleteFromModal() {
  if (!receipt.value?.receipt_no || isDeletingModal.value) return
  const recNo = receipt.value.receipt_no
  if (confirm(`Are you sure you want to delete receipt ${recNo}?`)) {
    isDeletingModal.value = true
    try {
      await store.deleteReceipt(recNo)
      store.closeReceipt()
    } catch (err) {
      alert('Failed to delete receipt: ' + (err.message || err))
    } finally {
      isDeletingModal.value = false
    }
  }
}

const receipt = computed(() => store.activeReceiptModal || {})

const computedSubtotal = computed(() => {
  const items = receipt.value.items || []
  if (items.length > 0) {
    return items.reduce((sum, item) => sum + Number(item.line_total || 0), 0)
  }
  return Number(receipt.value.subtotal || 0)
})

const computedGrandTotal = computed(() => {
  const sub = computedSubtotal.value
  const disc = Number(receipt.value.discount || 0)
  const tax = Number(receipt.value.tax || 0)
  return Math.max(0, sub - disc + tax)
})

const customerAddress = computed(() => {
  if (receipt.value.customer_address) return receipt.value.customer_address
  const custName = (receipt.value.customer_name || '').toLowerCase()
  if (!custName || custName === 'walk-in customer') return 'Store Direct'
  const found = store.customers.find(c => c.name.toLowerCase() === custName)
  return found ? (found.address || 'Store Direct') : 'Store Direct'
})

const receiptItems = computed(() => receipt.value.items || [])

function peso(value) {
  return '₱' + Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function printReceipt() {
  window.print()
}

const sheet = ref(null)

const PAGE_HEIGHT_MM = 297 - 14 - 14 // A4 minus the top and bottom white space set in the print styles
const ROWS_KEPT_WITH_TOTALS = 3

/**
 * Runs before every print, whichever button (or Ctrl+P) started it.
 * Measures the real sheet at paper width, works out where the pages break, and
 * sizes the spacer so totals and signatures land at the bottom of the last page.
 */
function preparePrint() {
  const el = sheet.value
  if (!el) return
  resetPrint()
  el.classList.add('rc-measuring')

  const height = node => node.getBoundingClientRect().height
  const mm = height(el.querySelector('.rc-ruler') || el.appendChild(makeRuler())) / 100
  const page = PAGE_HEIGHT_MM * mm - 2 // 2px of slack for rounding
  const headRow = height(el.querySelector('.rc-items thead'))
  const foot = height(el.querySelector('.rc-foot'))
  const rows = [...el.querySelectorAll('.rc-items tbody tr')]
  const rowHeights = rows.map(height)

  // Height already used on the page once the rows are laid out (headings repeat on each page)
  let used = el.querySelector('.rc-items').getBoundingClientRect().top - el.getBoundingClientRect().top + headRow
  for (const h of rowHeights) {
    if (used + h > page) used = headRow
    used += h
  }

  // No room left for the totals: move the last rows over too, so they never sit alone on a page
  if (used + foot > page && rows.length > ROWS_KEPT_WITH_TOTALS) {
    rows[rows.length - ROWS_KEPT_WITH_TOTALS].classList.add('rc-new-page')
    used = headRow + rowHeights.slice(-ROWS_KEPT_WITH_TOTALS).reduce((sum, h) => sum + h, 0)
  }

  el.querySelector('.rc-spacer').style.height = Math.max(0, page - used - foot) + 'px'
  el.querySelector('.rc-ruler').remove()
  el.classList.remove('rc-measuring')
}

function makeRuler() {
  const ruler = document.createElement('div')
  ruler.className = 'rc-ruler'
  ruler.style.cssText = 'position:absolute;visibility:hidden;height:100mm;width:0'
  return ruler
}

function resetPrint() {
  const el = sheet.value
  if (!el) return
  el.querySelector('.rc-spacer').style.height = ''
  el.querySelectorAll('.rc-new-page').forEach(row => row.classList.remove('rc-new-page'))
}

onMounted(() => {
  window.addEventListener('beforeprint', preparePrint)
  window.addEventListener('afterprint', resetPrint)
})
onBeforeUnmount(() => {
  window.removeEventListener('beforeprint', preparePrint)
  window.removeEventListener('afterprint', resetPrint)
})
</script>

<style scoped>
/* The receipt is a sheet of white paper in both themes. Sizes are in mm/pt so
   the preview and the printed page match. */
.receipt-card {
  width: 95%;
  max-width: 210mm;
  max-height: 90vh;
  margin: auto;
  padding: 14mm 15mm 0;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: var(--radius-lg);
  box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.7);
}

.rc-sheet {
  position: relative;
  color: #111;
  font-family: 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif;
  font-size: 9pt;
  font-weight: 500;
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
}

.rc-measuring {
  width: 180mm;
}

.rc-label {
  color: #666;
  font-size: 7.5pt;
  font-weight: 500;
  letter-spacing: 0.02em;
  text-transform: none;
}

/* Header */
.rc-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10mm;
  padding-bottom: 5mm;
  border-bottom: 0.3mm solid #111;
}

.rc-company {
  margin: 0 0 1.5mm;
  color: #111;
  font-size: 13pt;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.25;
}

.rc-contact {
  margin: 0;
  color: #555;
  font-size: 8.5pt;
}

.rc-doc {
  flex-shrink: 0;
  text-align: right;
}

.rc-number {
  margin-top: 1mm;
  font-size: 11pt;
  font-weight: 700;
}

/* Customer and receipt details */
.rc-meta {
  display: grid;
  grid-template-columns: 1fr 1.25fr 1fr;
  gap: 3mm 8mm;
  margin: 0;
  padding: 5mm 0 7mm;
}

.rc-meta dd {
  margin: 0.5mm 0 0;
  overflow-wrap: anywhere;
}

/* Items */
.rc-items {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}

.rc-items th {
  padding: 0 0 2mm;
  border-bottom: 0.2mm solid #bbb;
  text-align: left;
}

.rc-items td {
  padding: 0.85mm 0;
  vertical-align: top;
  overflow-wrap: anywhere;
}

.rc-items tbody tr:first-child td {
  padding-top: 2mm;
}

.rc-items td:first-child {
  padding-right: 6mm;
}

.rc-items .rc-num {
  text-align: right;
  white-space: nowrap;
}

.rc-items .rc-empty {
  padding: 8mm 0;
  color: #666;
  text-align: center;
}

/* Totals and signatures */
.rc-foot {
  padding-top: 5mm;
}

.rc-totals {
  width: 72mm;
  margin-left: auto;
}

.rc-totals > div {
  display: flex;
  justify-content: space-between;
  padding: 0.8mm 0;
}

.rc-totals > div > span:first-child {
  color: #666;
}

.rc-totals > .rc-grand {
  margin-top: 1.5mm;
  padding-top: 2.5mm;
  border-top: 0.3mm solid #111;
  font-size: 12pt;
  font-weight: 700;
}

.rc-totals > .rc-grand > span:first-child {
  color: #111;
}

.rc-signatures {
  display: flex;
  justify-content: space-between;
  margin-top: 15mm;
}

.rc-signatures > div {
  width: 68mm;
  padding-top: 1.5mm;
  border-top: 0.2mm solid #111;
  color: #666;
  font-size: 8pt;
  text-align: center;
}

@media print {
  .receipt-card {
    width: 100% !important;
    max-width: none !important;
    max-height: none !important;
    padding: 0 !important;
    overflow: visible !important;
    border: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }

  /* The page margins live here instead of in @page, and are
     repeated on every page (see the @page note below) */
  .rc-sheet {
    padding: 14mm 15mm;
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
  }

  .rc-items thead {
    display: table-header-group;
  }

  .rc-items tr,
  .rc-head,
  .rc-meta,
  .rc-foot {
    break-inside: avoid;
  }

  .rc-new-page {
    break-before: page;
  }

  .no-print-controls {
    display: none !important;
  }
}
</style>

<!-- Page setup reaches outside this component, so it cannot be scoped -->
<style>
@media print {
  /* No page margin: that is where browsers print the date, page title,
     web address and page number */
  @page {
    size: A4 portrait;
    margin: 0;
  }

  /* Only the receipt takes up space; anything else would print as blank pages */
  body:has(#receiptModal) .og-app-layout > :not(#receiptModal) {
    display: none !important;
  }

  html:has(#receiptModal),
  body:has(#receiptModal),
  body:has(#receiptModal) .og-app-layout {
    display: block !important;
    height: auto !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    background: #fff !important;
  }

  body #receiptModal {
    position: static !important;
    display: block !important;
    height: auto !important;
    min-height: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    background: #fff !important;
    backdrop-filter: none !important;
    animation: none !important;
  }
}
</style>
