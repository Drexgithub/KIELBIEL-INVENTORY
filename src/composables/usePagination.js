import { ref, computed, watch } from 'vue'

export const PAGE_SIZE = 100

/**
 * Splits a computed list into pages of PAGE_SIZE.
 * Going back to page 1 is tied to the filters, not to the list, so editing or
 * deleting a row keeps the user on the page they were on.
 */
export function usePagination(items, filters) {
  const requestedPage = ref(1)

  // Clamped so deleting the last row of the last page never leaves an empty page
  const page = computed({
    get: () => Math.min(requestedPage.value, Math.max(1, Math.ceil(items.value.length / PAGE_SIZE))),
    set: value => { requestedPage.value = value }
  })

  const pagedItems = computed(() => {
    const start = (page.value - 1) * PAGE_SIZE
    return items.value.slice(start, start + PAGE_SIZE)
  })

  watch(filters, () => { requestedPage.value = 1 })

  return { page, pagedItems }
}
