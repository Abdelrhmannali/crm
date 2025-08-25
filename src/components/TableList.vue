<template>
  <div class="data-table">
    <!-- Header with Title + Actions -->


    <!-- Table -->
    <CTable hover responsive bordered class="custom-table">
      <CTableHead>
        <CTableRow>
          <CTableHeaderCell>No.</CTableHeaderCell>
          <CTableHeaderCell v-for="col in columns" :key="col" class="sortable">
            <div class="d-flex align-items-center justify-content-between">
              <button type="button" class="btn btn-sm p-0 sort-btn d-flex align-items-center gap-2" @click="changeSort(col)">
                <span class="fw-semibold">{{ lang==='ar' ? translate[col] || col : col }}</span>
                <i
                  class="bi"
                  :class="{
                    'bi-caret-up-fill': sortKey===col && sortOrder==='asc',
                    'bi-caret-down-fill': sortKey===col && sortOrder==='desc',
                    'bi-caret-up': sortKey!==col
                  }"
                  aria-hidden="true"
                ></i>
              </button>
            </div>
          </CTableHeaderCell>
          <CTableHeaderCell>{{ lang==='ar' ? 'الإجراءات' : 'Action' }}</CTableHeaderCell>
        </CTableRow>
      </CTableHead>

      <CTableBody>
        <!-- استخدم الصفوف المترتبة محليًا -->
        <CTableRow v-for="(row, idx) in displayedRows" :key="row.id ?? idx">
          <CTableDataCell>{{ indexNumber(idx) }}</CTableDataCell>
         <CTableDataCell v-for="col in columns" :key="col">
  <!-- slot لكل عمود -->
  <slot :name="'cell-' + col" :row="row">
    <!-- fallback: عرض القيمة العادية -->
    <span v-if="col === 'status'" class="status-label">{{ row[col] }}</span>
    <span v-else-if="col === 'active'">
      {{ row.active == 1 || row.active === true ? (lang==='ar' ? 'نشط' : 'Active') : (lang==='ar' ? 'متوقف' : 'Inactive') }}
    </span>
    <span v-else>{{ row[col] }}</span>
  </slot>
</CTableDataCell>

          <CTableDataCell>
            <slot name="actions" :row="row"></slot>
          </CTableDataCell>
        </CTableRow>
      </CTableBody>
    </CTable>

    <!-- Pagination -->
    <div class="d-flex justify-content-between align-items-center mt-3">
      <div class="d-flex align-items-center gap-2">
        <span class="small text-muted">{{ lang==='ar' ? 'إظهار' : 'Show' }}</span>
        <select v-model="localPageSize" class="form-select form-select-sm w-auto">
          <option v-for="size in [10,20,50]" :key="size" :value="size">{{ size }}</option>
        </select>
        <span class="small text-muted">{{ lang==='ar' ? 'صف' : 'Row' }}</span>
      </div>

      <nav>
        <ul class="pagination mb-0">
          <li class="page-item" :class="{ disabled: page <= 1 }">
            <button class="page-link" @click="$emit('change-page', page-1)" :disabled="page<=1">&laquo;</button>
          </li>

          <li v-for="p in paginationRange" :key="p" class="page-item" :class="{ active: p === page, disabled: p==='...'}">
            <button v-if="p !== '...'" class="page-link" @click="$emit('change-page', p)">{{ p }}</button>
            <span v-else class="page-link">...</span>
          </li>

          <li class="page-item" :class="{ disabled: page >= totalPages }">
            <button class="page-link" @click="$emit('change-page', page+1)" :disabled="page>=totalPages">&raquo;</button>
          </li>
        </ul>
      </nav>
    </div>
  </div>
</template>

<script setup>
import {
  CTable, CTableHead, CTableRow, CTableHeaderCell, CTableBody, CTableDataCell, CButton
} from '@coreui/vue'
import { ref, watch, computed } from 'vue'

/* props */
const props = defineProps({
  lang: String,
  rows: { type: Array, default: () => [] },
  columns: { type: Array, default: () => [] },
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 10 },
  total: Number,
  totalPages: { type: Number, default: 1 },
  translate: { type: Object, default: () => ({}) }
})

/* emits */
const emit = defineEmits(['change-page','change-size','change-sort'])

/* sorting state */
const sortKey = ref(null)
const sortOrder = ref('asc')

// إعادة تعيين الفرز عند تغير البيانات
watch(() => [props.rows, props.columns], () => {
  sortKey.value = null
  sortOrder.value = 'asc'
})

function changeSort(col) {
  if (sortKey.value === col) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = col
    sortOrder.value = 'asc'
  }
  // لو محتاج سيرفر سايد، اسمع الحدث في الـ parent
  emit('change-sort', { key: sortKey.value, order: sortOrder.value })
}

/* helpers للفرز */
function isNumericLike(v) {
  return typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v)))
}
function isDateLike(v) {
  return (typeof v === 'string' || v instanceof Date) && !isNaN(new Date(v).getTime())
}
function normalize(v) {
  if (v === null || v === undefined) return ''
  return v
}

/* صفوف مع فرز محلي */
const displayedRows = computed(() => {
  const data = Array.isArray(props.rows) ? [...props.rows] : []
  if (!sortKey.value) return data

  const key = sortKey.value
  data.sort((a, b) => {
    let va = normalize(a?.[key])
    let vb = normalize(b?.[key])

    // معالجة خاصة لـ active (0/1 أو boolean)
    if (key === 'active') {
      va = va === true || va === 1 || va === '1' ? 1 : 0
      vb = vb === true || vb === 1 || vb === '1' ? 1 : 0
      return sortOrder.value === 'asc' ? va - vb : vb - va
    }

    // أرقام
    if (isNumericLike(va) && isNumericLike(vb)) {
      const diff = Number(va) - Number(vb)
      return sortOrder.value === 'asc' ? diff : -diff
    }

    // تواريخ
    if (isDateLike(va) && isDateLike(vb)) {
      const diff = new Date(va).getTime() - new Date(vb).getTime()
      return sortOrder.value === 'asc' ? diff : -diff
    }

    // نصوص (case-insensitive + numeric aware)
    const diff = String(va).localeCompare(String(vb), undefined, { sensitivity: 'base', numeric: true })
    return sortOrder.value === 'asc' ? diff : -diff
  })

  return data
})

/* pagination size */
const localPageSize = ref(props.pageSize)
watch(localPageSize, (val) => {
  emit('change-size', val)
})

/* pagination range */
const paginationRange = computed(() => {
  const total = props.totalPages
  const current = props.page
  const delta = 2
  const range = []
  const rangeWithDots = []
  let l

  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
      range.push(i)
    }
  }

  for (const i of range) {
    if (l) {
      if (i - l === 2) rangeWithDots.push(l + 1)
      else if (i - l !== 1) rangeWithDots.push('...')
    }
    rangeWithDots.push(i)
    l = i
  }
  return rangeWithDots
})

function indexNumber(idx) {
  return (props.page - 1) * props.pageSize + idx + 1
}
</script>

<style scoped>
.data-table {
  background: #fff;
  padding: 16px;
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(16, 24, 40, 0.08);
}
.custom-table { border-radius: 12px; overflow: hidden; }
.custom-table th {
  background: #f9fafb;
  font-weight: 600; font-size: 14px; color: #475467;
}
.custom-table td { font-size: 14px; vertical-align: middle; }
.status-label {
  background: #e8f1ff; color:#44436C; font-size: 13px; font-weight: 500;
  padding: 4px 10px; border-radius: 8px;
}
.pagination .page-link { color: #475467; border-radius: 8px; margin: 0 2px; }
.pagination .page-item.active .page-link {
  background:#44436C; border-color: #44436C; color: #fff;
}
.sort-btn { background: none; border: none; cursor: pointer; color: #475467; }
.sortable { user-select: none; }

</style>
