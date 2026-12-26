<template>
  <div ref="bar" class="og-pagination-bar">
    <span>Showing {{ total ? `${firstRow}–${lastRow}` : 0 }} of {{ total }} row(s)</span>
    <nav class="og-pagination-controls" :aria-label="label">
      <button type="button" class="og-page-btn" :disabled="page === 1" @click="goToPage(page - 1)">&lt; Previous</button>
      <template v-for="item in pageItems" :key="item.key">
        <span v-if="item.gap" class="kb-page-gap" aria-hidden="true">…</span>
        <button
          v-else
          type="button"
          class="og-page-btn"
          :class="{ active: item.page === page }"
          :aria-current="item.page === page ? 'page' : undefined"
          @click="goToPage(item.page)"
        >{{ item.page }}</button>
      </template>
      <button type="button" class="og-page-btn" :disabled="page === totalPages" @click="goToPage(page + 1)">Next &gt;</button>
    </nav>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { PAGE_SIZE } from '../composables/usePagination.js'

const props = defineProps({
  page: { type: Number, required: true },
  total: { type: Number, required: true },
  label: { type: String, required: true }
})
const emit = defineEmits(['update:page'])

const bar = ref(null)

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / PAGE_SIZE)))
const firstRow = computed(() => (props.page - 1) * PAGE_SIZE + 1)
const lastRow = computed(() => Math.min(props.page * PAGE_SIZE, props.total))

// First, last, and the pages around the current one, with … for the gaps
const pageItems = computed(() => {
  const total = totalPages.value
  const items = []
  let previous = 0
  for (let page = 1; page <= total; page++) {
    const nearCurrent = Math.abs(page - props.page) <= 1
    if (total > 7 && page !== 1 && page !== total && !nearCurrent) continue
    if (page - previous > 1) items.push({ gap: true, key: `gap-${page}` })
    items.push({ page, key: page })
    previous = page
  }
  return items
})

function goToPage(page) {
  emit('update:page', page)
  // Back to the top of the table this bar belongs to: the table's own scroll
  // area inside a pop-up, or the page when the table sits in a card
  const table = bar.value?.previousElementSibling
  if (table) table.scrollTop = 0
  bar.value?.closest('.og-card, .card')?.scrollIntoView({ block: 'start' })
}
</script>
