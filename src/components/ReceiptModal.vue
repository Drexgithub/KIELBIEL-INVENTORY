<template>
  <div v-if="store.activeReceiptModal" id="receiptModal" class="modal-overlay" @click.self="store.closeReceipt">
    <div class="receipt-card printable-a4-document">
      
      <!-- Single continuous receipt layout — browser handles page breaks naturally -->
      <div class="print-page">
        <!-- Page Content Wrapper -->
        <div class="page-content-wrapper">

          <!-- Company Official Header -->
          <div class="receipt-header">
            <h1 class="company-title">KIEL BIEL CONSUMER GOODS TRADING</h1>
            <p class="company-subtitle">Brgy.42 Rawis, Legazpi City</p>
            <p class="company-subtitle">Cp# 09985317204</p>
            <div class="official-invoice-tag">OFFICIAL RECEIPT / INVOICE</div>
          </div>

          <!-- Receipt Metadata Grid (Customer, Date, Receipt No) -->
          <div class="receipt-meta-grid">
            <div class="meta-column">
              <div><span class="meta-label">Customer Name:</span> <strong class="meta-val">{{ receipt.customer_name || 'Walk-in Customer' }}</strong></div>
              <div><span class="meta-label">Customer Address:</span> <span class="meta-val">{{ customerAddress }}</span></div>
              <div><span class="meta-label">Cashier:</span> <span class="meta-val">{{ receipt.cashier_name }}</span></div>
              <div><span class="meta-label">Payment Method:</span> <span class="meta-val">{{ receipt.payment_method }}</span></div>
            </div>
            <div class="meta-column text-right">
              <div><span class="meta-label">Receipt No:</span> <strong class="meta-val text-primary">{{ receipt.receipt_no }}</strong></div>
              <div><span class="meta-label">Invoice Ref:</span> <span class="meta-val">{{ receipt.invoice_no }}</span></div>
              <div><span class="meta-label">Date & Time:</span> <span class="meta-val">{{ receipt.created_at }}</span></div>
            </div>
          </div>

          <!-- Itemized Table (Frameless / No Lines between items) -->
          <table class="receipt-items-table">
            <thead>
              <tr>
                <th style="width: 46%; text-align: left;">ITEM DESCRIPTION</th>
                <th style="width: 14%; text-align: center;">QTY</th>
                <th style="width: 20%; text-align: right;">UNIT PRICE</th>
                <th style="width: 20%; text-align: right;">LINE TOTAL</th>
              </tr>
            </thead>
            <tbody v-if="receiptItems.length">
              <tr v-for="(item, idx) in receiptItems" :key="idx" class="receipt-item-row">
                <td style="width: 46%; text-align: left;" class="col-desc">
                  <strong class="item-name">{{ item.item_desc }}</strong>
                </td>
                <td style="width: 14%; text-align: center;" class="col-qty item-qty">{{ item.quantity }}</td>
                <td style="width: 20%; text-align: right;" class="col-price item-price">₱{{ Number(item.unit_price).toFixed(2) }}</td>
                <td style="width: 20%; text-align: right;" class="col-total item-total">₱{{ Number(item.line_total).toFixed(2) }}</td>
              </tr>
            </tbody>

            <!-- Fallback if receipt has zero items recorded -->
            <tbody v-else>
              <tr>
                <td colspan="4" style="text-align: center; padding: 1.5rem; color: var(--text-muted);">No items recorded for this receipt.</td>
              </tr>
            </tbody>
          </table>

        </div>

        <!-- Spacer: pushes footer to bottom of the last printed page -->
        <div class="print-spacer"></div>

        <!-- Totals and Signatures — anchored to bottom of last page -->
        <div class="page-bottom-anchor">
          <!-- Totals Breakdown -->
          <div class="receipt-totals-container">
            <div class="receipt-totals-box">
              <div class="total-row">
                <span>Subtotal:</span>
                <span class="total-val">₱{{ Number(computedSubtotal).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
              </div>
              <div class="total-row" v-if="receipt.discount > 0">
                <span>Discount:</span>
                <span class="total-val text-discount">-₱{{ Number(receipt.discount).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
              </div>
              <div class="total-row" v-if="receipt.tax > 0">
                <span>VAT / Tax:</span>
                <span class="total-val">₱{{ Number(receipt.tax).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
              </div>
              <div class="total-row grand-total">
                <span>GRAND TOTAL:</span>
                <span class="grand-total-val">₱{{ Number(computedGrandTotal).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
              </div>
            </div>
          </div>

          <!-- Official Footer Signatures -->
          <div class="receipt-footer">
            <div class="signature-section">
              <div class="sig-box">
                <div class="sig-line"></div>
                <span>Authorized Signature</span>
              </div>
              <div class="sig-box">
                <div class="sig-line"></div>
                <span>Received By (Customer Signature)</span>
              </div>
            </div>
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
import { ref, computed, nextTick } from 'vue'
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

function printReceipt() {
  const card = document.querySelector('.receipt-card')
  if (card) card.scrollTop = 0
  window.scrollTo(0, 0)

  // Reset spacer before measuring
  const spacerEl = document.querySelector('.print-spacer')
  if (spacerEl) spacerEl.style.minHeight = '0px'

  nextTick(() => {
    calculatePrintSpacer()
    setTimeout(() => {
      window.print()
      // Clean up spacer after print dialog closes
      const sp = document.querySelector('.print-spacer')
      if (sp) sp.style.minHeight = '0px'
    }, 200)
  })
}

/**
 * Calculates the spacer height needed to push the footer (totals + signatures)
 * to the bottom of the last printed A4 page.
 *
 * For single-page receipts: CSS flex: 1 on the spacer handles it automatically.
 * For multi-page receipts: we estimate print-mode content height in mm,
 * compute how much empty space remains on the last page, and set the spacer.
 */
function calculatePrintSpacer() {
  const spacerEl = document.querySelector('.print-spacer')
  if (!spacerEl) return

  const items = receiptItems.value

  // A4 printable height with @page margins 12mm top + 12mm bottom
  // A4 = 297mm total, printable = 297 - 24 = 273mm
  const PAGE_H_MM = 273

  // Estimated print-mode section heights (mm) at 9pt font
  const HEADER_H_MM = 28    // Company name, subtitles, invoice tag
  const META_GRID_H_MM = 28 // Customer info grid
  const TABLE_HEAD_H_MM = 8 // Table column headers
  const FOOTER_H_MM = 50    // Totals box + signature lines + margins

  // Each item row: 12px font, line-height 1.3 → ~15.6px text height,
  // plus ~8px vertical padding = ~7mm per single-line row
  const BASE_ROW_MM = 7
  const EXTRA_LINE_MM = 5 // each additional wrapped line

  let totalItemsMM = 0
  for (const item of items) {
    const desc = (item.item_desc || '').trim()
    // At 12px in a ~83mm wide column, roughly 34 chars per line
    const lines = Math.max(1, Math.ceil(desc.length / 34))
    totalItemsMM += BASE_ROW_MM + (lines - 1) * EXTRA_LINE_MM
  }

  const contentMM = HEADER_H_MM + META_GRID_H_MM + TABLE_HEAD_H_MM + totalItemsMM
  const totalMM = contentMM + FOOTER_H_MM

  if (totalMM > PAGE_H_MM) {
    // Multi-page: calculate remaining space on the last page
    const totalPages = Math.ceil(totalMM / PAGE_H_MM)
    const totalAvailMM = totalPages * PAGE_H_MM
    // Subtract a small safety buffer so footer doesn't accidentally spill to an extra page
    const spacerMM = Math.max(0, totalAvailMM - totalMM - 5)
    // Convert mm to CSS px (1mm = 96/25.4 ≈ 3.7795px)
    spacerEl.style.minHeight = (spacerMM * 3.7795) + 'px'
  } else {
    // Single page: CSS flex: 1 on spacer handles pushing footer to bottom
    spacerEl.style.minHeight = '0px'
  }
}
</script>

<style scoped>
/* ==================================================================== */
/* SCREEN MODAL STYLING                                                 */
/* ==================================================================== */
.receipt-card {
  background: #FFFFFF !important;
  color: #111827 !important;
  --text-main: #111827 !important;
  --text-muted: #4B5563 !important;
  --border: #E5E7EB !important;
  --bg-main: #F3F4F6 !important;
  --input-bg: #F9FAFB !important;
  border-radius: var(--radius-lg);
  padding: 1.5rem 2rem;
  max-width: 760px;
  width: 95%;
  max-height: 90vh;
  overflow-y: auto;
  margin: auto;
  border: 1px solid #E5E7EB;
  box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.7);
}

.print-page {
  display: flex;
  flex-direction: column;
}

.page-content-wrapper {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
}

.page-screen-divider {
  border-top: 2px dashed #94A3B8;
  margin: 2rem 0 1.5rem;
  text-align: center;
  font-size: 0.85rem;
  font-weight: 800;
  color: #475569;
  letter-spacing: 0.06em;
}

.receipt-header {
  text-align: center;
  border-bottom: 2px solid #111827;
  padding-bottom: 0.75rem;
  margin-bottom: 0.85rem;
}

.company-title {
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.3px;
  color: var(--text-main);
  margin: 0;
  line-height: 1.2;
}

.company-subtitle {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-top: 2px;
  line-height: 1.3;
}

.official-invoice-tag {
  display: inline-block;
  margin-top: 0.45rem;
  padding: 0.25rem 0.9rem;
  background: var(--primary-light);
  color: var(--primary);
  font-weight: 800;
  font-size: 0.8rem;
  border-radius: 999px;
  letter-spacing: 0.05em;
  border: 1px solid rgba(37, 99, 235, 0.3);
}

.receipt-meta-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem 1.25rem;
  font-size: 0.82rem;
  padding: 0.75rem 1rem;
  background: var(--input-bg);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  margin-bottom: 0.85rem;
  line-height: 1.5;
}

.meta-label { color: var(--text-muted); font-size: 0.8rem; font-weight: 600; }
.meta-val { color: var(--text-main); font-size: 0.84rem; font-weight: 700; }

/* Frameless Clean Table with Generous Row Spacing */
.receipt-items-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  margin-bottom: 0.75rem;
  border: none !important;
}

.receipt-items-table th {
  padding: 0.6rem 0.6rem;
  background: transparent;
  border-top: 1.5px solid #111827;
  border-bottom: 1.5px solid #111827;
  border-left: none !important;
  border-right: none !important;
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-main);
  font-weight: 800;
}

.receipt-items-table td {
  padding: 0.40rem 0.4rem;
  font-size: 12.5px;
  color: var(--text-main);
  line-height: 1;
  border: none !important;
  vertical-align: middle;
}

.item-name {
  color: var(--text-main);
  font-weight: 700;
  font-size: 12.5px;
  display: block;
}

.item-qty {
  color: var(--text-main);
  font-weight: 700;
  font-size: 12.5px;
}

.item-price {
  color: var(--text-main);
  font-weight: 600;
  font-size: 12.5px;
}

.item-total {
  color: var(--text-main);
  font-weight: 700;
  font-size: 12.5px;
}

.page-bottom-anchor {
  margin-top: 1rem;
}

/* Spacer — hidden on screen, flex-grows in print to push footer to bottom */
.print-spacer {
  display: none;
}

.receipt-totals-container {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 0.75rem;
}

.receipt-totals-box {
  width: 280px;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.88rem;
  background: transparent;
  padding: 0;
  border: none;
}

.total-row { 
  display: flex; 
  justify-content: space-between; 
  color: var(--text-muted); 
  font-weight: 600;
}

.total-val {
  color: var(--text-main);
  font-weight: 700;
}

.text-discount {
  color: var(--red-600) !important;
}

.total-row.grand-total {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--text-main);
  border-top: 1.5px solid #111827;
  padding-top: 0.45rem;
  margin-top: 0.25rem;
}

.grand-total-val {
  color: var(--text-main);
  font-weight: 800;
}

.receipt-footer {
  text-align: center;
  border-top: none;
  padding-top: 0;
  margin-top: 0.75rem;
}

.signature-section {
  display: flex;
  justify-content: space-between;
  margin-top: 24px;
}

.sig-box {
  width: 44%;
  text-align: center;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-main);
}

.sig-line {
  border-top: 1.5px solid var(--text-main);
  margin-bottom: 5px;
}

/* ==================================================================== */
/* EXACT FULL A4 PRINT STYLES — Fixed font, natural page breaks        */
/* ==================================================================== */
@media print {
  @page {
    size: A4 portrait;
    margin: 12mm 15mm 12mm 15mm !important;
  }

  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    /* Prevent browser from shrinking content to fit */
    width: 100% !important;
    height: auto !important;
    overflow: visible !important;
  }

  body * {
    visibility: hidden !important;
  }

  #receiptModal,
  #receiptModal * {
    visibility: visible !important;
    box-sizing: border-box !important;
  }

  #receiptModal {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    height: auto !important;
    min-height: auto !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    backdrop-filter: none !important;
    border: none !important;
    box-shadow: none !important;
    display: block !important;
    overflow: visible !important;
    z-index: 999999 !important;
  }

  .receipt-card {
    max-width: 100% !important;
    width: 100% !important;
    height: auto !important;
    max-height: none !important;
    box-shadow: none !important;
    border: none !important;
    outline: none !important;
    padding: 0 !important;
    margin: 0 !important;
    background: #ffffff !important;
    color: #000000 !important;
    overflow: visible !important;
  }

  .print-page {
    width: 100% !important;
    height: auto !important;
    min-height: 100vh !important; /* Fill at least one full page */
    display: flex !important;
    flex-direction: column !important;
    box-sizing: border-box !important;
    padding: 0 !important;
    margin: 0 !important;
    position: relative !important;
    page-break-after: auto !important;
    break-after: auto !important;
  }

  .page-content-wrapper {
    flex: 0 0 auto !important;
    display: block !important;
  }

  /* Spacer grows to fill remaining space on the last page */
  .print-spacer {
    display: block !important;
    flex: 1 1 auto !important;
    min-height: 0 !important;
  }

  .page-bottom-anchor {
    flex: 0 0 auto !important;
    margin-top: 0 !important;
    padding-top: 0.5rem !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  /* Company Header */
  .receipt-header {
    text-align: center !important;
    border-bottom: 2px solid #000000 !important;
    padding-bottom: 0.75rem !important;
    margin-bottom: 0.75rem !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    page-break-after: avoid !important;
    break-after: avoid !important;
  }

  .company-title {
    color: #000000 !important;
    font-size: 20pt !important;
    font-weight: 800 !important;
    letter-spacing: -0.3px !important;
    margin: 0 0 4px 0 !important;
    line-height: 1.15 !important;
  }

  .company-subtitle {
    color: #222222 !important;
    font-size: 10.5pt !important;
    margin: 1px 0 !important;
    line-height: 1.3 !important;
  }

  .official-invoice-tag {
    display: inline-block !important;
    background: #f1f5f9 !important;
    color: #000000 !important;
    border: 1.5px solid #000000 !important;
    font-size: 10pt !important;
    font-weight: 800 !important;
    padding: 3px 16px !important;
    margin-top: 6px !important;
    border-radius: 999px !important;
    letter-spacing: 0.05em !important;
  }

  /* Metadata Grid */
  .receipt-meta-grid {
    display: grid !important;
    grid-template-columns: 1.15fr 0.85fr !important;
    gap: 0.5rem 1.5rem !important;
    background: #f8fafc !important;
    border: 1px solid #94a3b8 !important;
    color: #000000 !important;
    padding: 0.75rem 1rem !important;
    margin-bottom: 0.85rem !important;
    font-size: 10.5pt !important;
    line-height: 1.4 !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    page-break-after: avoid !important;
    break-after: avoid !important;
  }

  .meta-label {
    color: #334155 !important;
    font-size: 10pt !important;
    font-weight: 600 !important;
  }

  .meta-val {
    color: #000000 !important;
    font-size: 10.5pt !important;
    font-weight: 700 !important;
  }

  /* Clean, Frameless Table — consistent 12px font for print */
  .receipt-items-table {
    width: 100% !important;
    table-layout: fixed !important;
    border-collapse: collapse !important;
    margin-bottom: 0.5rem !important;
    border: none !important;
  }

  .receipt-items-table thead {
    display: table-header-group !important;
  }

  .receipt-items-table th {
    background: transparent !important;
    color: #000000 !important;
    border-top: 1.5px solid #000000 !important;
    border-bottom: 1.5px solid #000000 !important;
    border-left: none !important;
    border-right: none !important;
    padding: 0.5rem 0.4rem !important;
    font-size: 12px !important;
    text-transform: uppercase !important;
    font-weight: 800 !important;
    letter-spacing: 0.04em !important;
  }

  .receipt-items-table td {
    padding: 4px 4px !important;
    font-size: 12px !important;
    color: #000000 !important;
    border: none !important;
    border-top: none !important;
    border-bottom: none !important;
    border-left: none !important;
    border-right: none !important;
    line-height: 1.3 !important;
    vertical-align: middle !important;
  }

  .item-name {
    color: #000000 !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    display: block !important;
  }

  .item-qty {
    font-size: 12px !important;
    font-weight: 700 !important;
  }

  .item-price {
    font-size: 12px !important;
    font-weight: 600 !important;
  }

  .item-total {
    font-size: 12px !important;
    font-weight: 700 !important;
  }

  /* Allow rows to break across pages naturally, but avoid orphaned single rows */
  .receipt-items-table tr {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  /* Totals Container (Clean, Frameless) */
  .receipt-totals-container {
    display: flex !important;
    justify-content: flex-end !important;
    margin-top: 0.5rem !important;
    margin-bottom: 0.6rem !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  .receipt-totals-box {
    width: 290px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 0.35rem !important;
    font-size: 11pt !important;
    background: transparent !important;
    border: none !important;
    padding: 0 !important;
  }

  .total-row {
    display: flex !important;
    justify-content: space-between !important;
    color: #334155 !important;
    font-weight: 600 !important;
  }

  .total-val {
    color: #000000 !important;
    font-weight: 700 !important;
  }

  .total-row.grand-total {
    font-size: 13pt !important;
    padding-top: 0.45rem !important;
    margin-top: 0.25rem !important;
    border-top: 1.5px solid #000000 !important;
  }

  .total-row.grand-total span,
  .grand-total-val {
    color: #000000 !important;
    font-weight: 800 !important;
  }

  /* Signatures */
  .receipt-footer {
    border-top: none !important;
    padding-top: 0 !important;
    margin-top: 0 !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  .signature-section {
    display: flex !important;
    justify-content: space-between !important;
    margin-top: 1.8rem !important;
    padding-top: 0.5rem !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  .sig-box {
    width: 44% !important;
    text-align: center !important;
    font-size: 10.5pt !important;
    font-weight: 700 !important;
    color: #000000 !important;
  }

  .sig-line {
    border-top: 1.5px solid #000000 !important;
    margin-bottom: 6px !important;
  }

  .no-print-controls,
  .modal-footer,
  .page-screen-divider,
  button,
  .btn {
    display: none !important;
  }
}
</style>
