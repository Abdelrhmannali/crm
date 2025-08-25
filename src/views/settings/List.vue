<template>
  <div class="list-page p-4 scrollable-content" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
    <div class="fixed-top-section">
      <CRow class="mb-4 d-flex justify-content-end align-items-center gap-3">
        <CCol md="4">
          <CInputGroup class="shadow-sm rounded-lg overflow-hidden">
            <CFormInput
              v-model="search"
              :placeholder="lang === 'ar' ? 'ابحث...' : 'Search...'"
              class="border-0 focus:ring-0"
            />
            <CButton @click="applyFilters" class="btncolor px-4">
              <CIcon :icon="iconSearch" />
            </CButton>
          </CInputGroup>
        </CCol>

        <CCol md="2">
          <CButton class="btncolor px-4 py-2 rounded-lg shadow-sm" @click="goToAdd">
            <CIcon :icon="iconPlus" class="me-2" />
            {{ config.addButtonText }}
          </CButton>
        </CCol>
      </CRow>

      <CAlert v-if="flash.message" :color="flash.type" class="mb-4 rounded-lg shadow-sm">
        {{ flash.message }}
      </CAlert>

      <!-- Filters (if entity has filters, like countries) -->
      <div v-if="config.hasFilters" class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold m-0">{{ config.allText }}</h5>
        <div class="d-flex gap-2">
          <CButton color="light" class="btn-sm shadow-sm" @click="isGrid = true">
            <i class="bi bi-grid"></i>
          </CButton>
          <CButton color="light" class="btn-sm shadow-sm" @click="isGrid = false">
            <i class="bi bi-list"></i>
          </CButton>
          <CButton color="light" class="btn-sm shadow-sm" @click="showFilters = !showFilters">
            <i class="bi bi-funnel"></i> {{ lang === 'ar' ? 'تصفية' : 'Filter' }}
          </CButton>
        </div>
      </div>
    </div>
    
    <div class="content-spacer"></div>

    <!-- Filters Offcanvas (for entities like countries) -->
    <COffcanvas v-if="config.hasFilters" :visible="showFilters" @hide="showFilters = false" placement="end">
      <COffcanvasHeader>
        <h5>{{ lang === 'ar' ? 'تصفية' : 'Filters' }}</h5>
        <CCloseButton @click="showFilters = false" />
      </COffcanvasHeader>
      <COffcanvasBody>
        <CForm>
          <div class="mb-3">
            <label>{{ lang === 'ar' ? 'الحالة' : 'Status' }}</label>
            <div>
              <CFormCheck
                v-for="status in uniqueStatuses"
                :key="status"
                :label="status"
                :checked="selectedStatuses.includes(status)"
                @change="toggleSelection('statuses', status)"
                :class="{ 'btncolor-selected': selectedStatuses.includes(status) }"
              />
            </div>
          </div>

          <div class="mb-3">
            <label>{{ lang === 'ar' ? 'الاسم' : 'Name' }}</label>
            <CFormInput
              v-model="nameInput"
              type="text"
              :placeholder="lang === 'ar' ? 'اكتب الاسم' : 'Enter name'"
            />
          </div>

          <div v-if="config.hasTimezoneFilter" class="mb-3">
            <label>{{ lang === 'ar' ? 'التوقيت' : 'Timezone' }}</label>
            <div>
              <CFormCheck
                v-for="tz in uniqueTimezones"
                :key="tz"
                :label="tz"
                :checked="selectedTimezones.includes(tz)"
                @change="toggleSelection('timezones', tz)"
              />
            </div>
          </div>

          <div class="mb-3">
            <label>{{ lang === 'ar' ? 'الرقم' : 'ID' }}</label>
            <CFormInput
              v-model="idInput"
              type="text"
              :placeholder="lang === 'ar' ? 'اكتب الرقم' : 'Enter ID'"
            />
          </div>

          <div class="d-flex justify-content-end gap-2">
            <CButton color="secondary" @click="clearFilters">
              {{ lang === 'ar' ? 'مسح الكل' : 'Clear all' }}
            </CButton>
            <CButton class="btncolor" @click="applyFilters">
              {{ lang === 'ar' ? 'تطبيق' : 'Apply' }} ({{ filterCount }})
            </CButton>
          </div>
        </CForm>
      </COffcanvasBody>
    </COffcanvas>

    <!-- الجدول مباشرة داخل الصفحة -->
    <div v-if="!isGrid" class="data-table">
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
                      'bi-caret-up-fill': sortKeyTable===col && sortOrderTable==='asc',
                      'bi-caret-down-fill': sortKeyTable===col && sortOrderTable==='desc',
                      'bi-caret-up': sortKeyTable!==col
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
          <CTableRow v-for="(row, idx) in displayedRows" :key="row.id ?? idx">
            <CTableDataCell>{{ indexNumber(idx) }}</CTableDataCell>
            <CTableDataCell
              v-for="col in columns"
              :key="col"
              @click="col !== 'active' && col !== 'status' ? goToAdd(row.id) : null"
              :style="col !== 'active' && col !== 'status' ? 'cursor:pointer;' : ''"
            >
              <span v-if="col === 'status'" class="status-label">{{ row[col] }}</span>
              <span v-else-if="col === 'active'"
                class="action-span px-2 py-1 rounded-lg"
                :style="{ cursor: 'pointer', backgroundColor: row.active == 1 || row.active === true ? '#ffc107' : '#198754', color: '#fff', display: 'inline-block' }"
                @click.stop="toggleActive(row)"
              >
                {{ row.active == 1 || row.active === true ? (lang==='ar' ? 'نشط' : 'Active') : (lang==='ar' ? 'متوقف' : 'Inactive')  }}
              </span>
              <span v-else>{{ row[col] }}</span>
            </CTableDataCell>
            <CTableDataCell>


              <CButton size="sm"  @click="confirmDelete(row)">
                {{ lang === 'ar' ? 'حذف' : 'Delete' }}
              </CButton>
               <CButton v-if="entity === 'countries'" size="sm" @click="goToCities(row.id)">
          {{ lang === 'ar' ? 'المدن' : 'Cities' }}
        </CButton>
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
              <button class="page-link" @click="changePage(page-1)" :disabled="page<=1">&laquo;</button>
            </li>
            <li v-for="p in paginationRange" :key="p" class="page-item" :class="{ active: p === page, disabled: p==='...'}">
              <button v-if="p !== '...'" class="page-link" @click="changePage(p)">{{ p }}</button>
              <span v-else class="page-link">...</span>
            </li>
            <li class="page-item" :class="{ disabled: page >= totalPages }">
              <button class="page-link" @click="changePage(page+1)" :disabled="page>=totalPages">&raquo;</button>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- Grid View (if enabled) -->
    <div v-if="isGrid && config.hasFilters" class="d-flex flex-wrap gap-3">
      <div v-for="row in paginatedRows" :key="row.id" class="card-grid p-3 shadow-sm rounded-lg" style="width: 200px;">
        <h6>{{ entityData.displayName ? entityData.displayName(row) : (row.nameAr || row.nameEn || row.name || '') }}</h6>
        <p v-if="entity === 'countries'">{{ row.timezone }}</p>
        <p>{{ row.active ? (lang === 'ar' ? 'مفعل' : 'Active') : (lang === 'ar' ? 'غير مفعل' : 'Inactive') }}</p>
        <div class="d-flex gap-1 flex-wrap">
          <CButton size="sm" @click="openEdit(row.id)">
            {{ lang === 'ar' ? 'تعديل' : 'Edit' }}
          </CButton>
          <CButton size="sm" :color="row.active ? 'warning' : 'success'" @click="toggleActive(row)">
            {{ row.active ? (lang === 'ar' ? 'إلغاء التفعيل' : 'Deactivate') : (lang === 'ar' ? 'تفعيل' : 'Activate') }}
          </CButton>
          <CButton size="sm" color="danger" @click="confirmDelete(row)">
            {{ lang === 'ar' ? 'حذف' : 'Delete' }}
          </CButton>
          <CButton v-if="entity === 'countries'" size="sm" @click="goToCities(row.id)">
            {{ lang === 'ar' ? 'المدن' : 'Cities' }}
          </CButton>
        </div>
      </div>
    </div>



    <!-- Delete Confirm Modal -->
    <CModal :visible="confirm.open" @close="confirm.open = false" alignment="center" backdrop="static" class="shadow-xl rounded-xl">
      <CModalHeader class="bg-danger text-white rounded-t-xl">
        <CModalTitle class="font-bold">{{ lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Delete' }}</CModalTitle>
      </CModalHeader>
      <CModalBody class="p-4">
        <p class="m-0 text-center">
          {{ lang === 'ar' ? 'هل أنت متأكد من حذف:' : 'Are you sure to delete:' }}
          <strong>{{ entityData.displayName ? entityData.displayName(confirm.row || {}) : ((confirm.row || {}).nameAr || (confirm.row || {}).nameEn || (confirm.row || {}).name || '') }}</strong> ?
        </p>
      </CModalBody>
      <CModalFooter class="border-t p-3 rounded-b-xl">
        <CButton color="secondary" variant="outline" @click="confirm.open = false" class="px-4 py-2 rounded-lg">
          {{ lang === 'ar' ? 'إلغاء' : 'Cancel' }}
        </CButton>
        <CButton color="danger" :disabled="saving" @click="doDelete" class="px-4 py-2 rounded-lg ms-2">
          {{ lang === 'ar' ? 'حذف' : 'Delete' }}
        </CButton>
      </CModalFooter>
    </CModal>

    <!-- Show Modal -->

  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, reactive, toRefs, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  CRow, CCol, CButton, CBadge, CFormInput, CFormSelect, CInputGroup, CAlert,
  CModal, CModalBody, CModalHeader, CModalTitle, CModalFooter, CFormLabel, CFormCheck,
  COffcanvas, COffcanvasHeader, COffcanvasBody, CCloseButton, CForm
} from '@coreui/vue'
import { CIcon } from '@coreui/icons-vue'
import * as icons from '@coreui/icons'
// لم نعد بحاجة لاستيراد DataTable
// دوال الجدول الداخلي
function changeSort(col) {
  if (sortKeyTable.value === col) {
    sortOrderTable.value = sortOrderTable.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKeyTable.value = col
    sortOrderTable.value = 'asc'
  }
}

function changePage(val) {
  page.value = val
  fetchListAuto(val)
}

// يجب تعريف localPageSize بعد تعريف pageSize من useEntity
const localPageSize = ref()
onMounted(() => {
  localPageSize.value = pageSize.value
})
watch(localPageSize, (val) => {
  pageSize.value = val
  page.value = 1
})

function indexNumber(idx) {
  return (page.value - 1) * pageSize.value + idx + 1
}

const paginationRange = computed(() => {
  const current = page.value
  const last = totalPages.value // تعريف المتغير last
  const delta = 2
  const range = []
  const rangeWithDots = []
  
  // تصحيح حساب الصفحات
  if (last <= 1) return [1] // إذا كان هناك صفحة واحدة فقط
  
  let l
  for (let i = 1; i <= last; i++) { // استخدام totalPages بدلاً من total
    if (i === 1 || i === last || (i >= current - delta && i <= current + delta)) {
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
  
  // طباعة معلومات التصحيح للتشخيص
  console.log(`Pagination: Current page ${current}, Total pages ${last}, Range: ${rangeWithDots.join(',')}`)
  return rangeWithDots
})
import { useEntity } from '@/composables/useEntity'
import axios from 'axios'

// Icons
const iconEye = icons.cilEye
const iconPencil = icons.cilPencil
const iconPlus = icons.cilPlus
const iconSearch = icons.cilSearch

// Route to determine entity (last part of href/path)
const route = useRoute()
const router = useRouter()
const entity = computed(() => route.params.entity || route.path.split('/').pop()) // Get last value in href/path

// Use dynamic composable with reactive reference to handle entity changes
const entityRef = ref(entity.value)

// Create reactive references to store entity-specific data and functions
const entityData = reactive({
  lang: null, loading: false, saving: false, flash: null,
  rows: [], page: 1, pageSize: 10, total: 0, totalPages: 1, search: '',
  modal: null, form: null, formError: null, confirm: null, showModal: null,
  columns: [], countries: [], // for cities
  displayName: null, fetchList: null, toggleActive: null, doDelete: null,
  openAdd: null, openEdit: null, save: null, closeModal: null, confirmDelete: null, applyLanguageAndDirection: null
})

// Function to initialize entity data
function initEntityData() {
  const data = useEntity(entityRef.value)
  // Update all reactive references
  Object.keys(data).forEach(key => {
    entityData[key] = data[key]
  })
}

// Initialize on component creation
initEntityData()

// Watch for entity changes and reinitialize data
watch(entity, (newEntity) => {
  entityRef.value = newEntity
  initEntityData()
  // استخدام nextTick لضمان اكتمال تهيئة entityData قبل استدعاء fetchListAuto
  nextTick(() => {
    fetchListAuto(1)
  })
}, { immediate: true })

// Destructure for easier access in template
const {
  lang, loading, saving, flash,
  rows, page, pageSize, total, totalPages, search,
  modal, form, formError, confirm, showModal,
  columns, countries, // for cities
  displayName, fetchList, toggleActive, doDelete,
  openAdd, openEdit, save, closeModal, confirmDelete, applyLanguageAndDirection
} = toRefs(entityData)

// Dynamic config based on entity
const config = computed(() => {
  if (entity.value === 'cities') {
    return {
      title: lang.value === 'ar' ? 'المدن' : 'Cities',
      addButtonText: lang.value === 'ar' ? 'إضافة مدينة' : 'Add City',
      addModalTitle: lang.value === 'ar' ? 'إضافة مدينة' : 'Add City',
      editModalTitle: lang.value === 'ar' ? 'تعديل مدينة' : 'Edit City',
      showModalTitle: lang.value === 'ar' ? 'عرض المدينة' : 'Show City',
      allText: lang.value === 'ar' ? 'كل المدن' : 'All Cities',
      hasFilters: false, // Filters not needed for cities in this case
      hasTimezoneFilter: false,

    }
  }else if (entity.value === 'rules_achievement') {
    return {
      title: lang.value === 'ar' ? 'قواعد الإنجاز' : 'Achievement Rules',
      addButtonText: lang.value === 'ar' ? 'إضافة قاعدة إنجاز' : 'Add Achievement Rule',
      addModalTitle: lang.value === 'ar' ? 'إضافة قاعدة إنجاز' : 'Add Achievement Rule',
      editModalTitle: lang.value === 'ar' ? 'تعديل قاعدة إنجاز' : 'Edit Achievement Rule',
      showModalTitle: lang.value === 'ar' ? 'عرض قاعدة الإنجاز' : 'Show Achievement Rule',
      allText: lang.value === 'ar' ? 'كل قواعد الإنجاز' : 'All Achievement Rules',
      hasFilters: false,
      hasTimezoneFilter: false,
      apiEndpoints: {
        list: 'https://api.alawaly.tattbiqat.com/api/crm/rules_achievement/list',
        getById: 'https://api.alawaly.tattbiqat.com/api/crm/rules_achievement/byid',
        add: 'https://api.alawaly.tattbiqat.com/api/crm/rules_achievement/add',
        update: 'https://api.alawaly.tattbiqat.com/api/crm/rules_achievement/update',
        delete: 'https://api.alawaly.tattbiqat.com/api/crm/rules_achievement/delete',
        translations: 'https://api.alawaly.tattbiqat.com/api/crm/rules_achievement/translations'
      },

    }
  } else if (entity.value === 'pages') {
    return {
      title: lang.value === 'ar' ? 'الصفحات' : 'Pages',
      addButtonText: lang.value === 'ar' ? 'إضافة صفحة' : 'Add Page',
      addModalTitle: lang.value === 'ar' ? 'إضافة صفحة' : 'Add Page',
      editModalTitle: lang.value === 'ar' ? 'تعديل صفحة' : 'Edit Page',
      showModalTitle: lang.value === 'ar' ? 'عرض الصفحة' : 'Show Page',
      allText: lang.value === 'ar' ? 'كل الصفحات' : 'All Pages',
      hasFilters: false,
      hasTimezoneFilter: false,

    }
  }
  else if (entity.value === 'company-settings') {
    return {
      title: lang.value === 'ar' ? 'قواعد الإنجاز' : 'company-settings',

      editModalTitle: lang.value === 'ar' ? 'تعديل قاعدة إنجاز' : 'Edit company-settings',

      hasFilters: true,
      hasTimezoneFilter: true,
      apiEndpoints: {

        getById: 'https://api.alawaly.tattbiqat.com/api/crm/company-settings/byid',

        update: 'https://api.alawaly.tattbiqat.com/api/crm/company-settings/update',

        translations: 'https://api.alawaly.tattbiqat.com/api/crm/company-settings/translations'
      },

    }
  } else if (entity.value === 'banners') {
    return {
      title: lang.value === 'ar' ? 'الصفحات' : 'banners',
      addButtonText: lang.value === 'ar' ? 'إضافة صفحة' : 'Add banners',
      addModalTitle: lang.value === 'ar' ? 'إضافة صفحة' : 'Add banners',
      editModalTitle: lang.value === 'ar' ? 'تعديل صفحة' : 'Edit banners',
      showModalTitle: lang.value === 'ar' ? 'عرض الصفحة' : 'Show banners',
      allText: lang.value === 'ar' ? 'كل الصفحات' : 'All banners',
      hasFilters: true,
      hasTimezoneFilter: true,

    }
  }
  else if (entity.value === 'banners') {
    return {
      title: lang.value === 'ar' ? 'الصفحات' : 'banners',
      addButtonText: lang.value === 'ar' ? 'إضافة صفحة' : 'Add banners',
      addModalTitle: lang.value === 'ar' ? 'إضافة صفحة' : 'Add banners',
      editModalTitle: lang.value === 'ar' ? 'تعديل صفحة' : 'Edit banners',
      showModalTitle: lang.value === 'ar' ? 'عرض الصفحة' : 'Show banners',
      allText: lang.value === 'ar' ? 'كل الصفحات' : 'All banners',
      hasFilters: true,
      hasTimezoneFilter: true,

    }
  }

   else if (entity.value === 'banks') {
    return {
      title: lang.value === 'ar' ? 'الدول' : 'banks',
      addButtonText: lang.value === 'ar' ? 'إضافة دولة' : 'Add banks',
      addModalTitle: lang.value === 'ar' ? 'إضافة دولة' : 'Add banks',
      editModalTitle: lang.value === 'ar' ? 'تعديل دولة' : 'Edit banks',
      showModalTitle: lang.value === 'ar' ? 'عرض الدولة' : 'Show banks',
      allText: lang.value === 'ar' ? 'كل الدول' : 'All banks',
      hasFilters: true,
      hasTimezoneFilter: true,

    }
  }
   else if (entity.value === 'news') {
    return {
      title: lang.value === 'ar' ? 'الدول' : 'news',
      addButtonText: lang.value === 'ar' ? 'إضافة دولة' : 'Add news',
      addModalTitle: lang.value === 'ar' ? 'إضافة دولة' : 'Add news',
      editModalTitle: lang.value === 'ar' ? 'تعديل دولة' : 'Edit news',
      showModalTitle: lang.value === 'ar' ? 'عرض الدولة' : 'Show news',
      allText: lang.value === 'ar' ? 'كل الدول' : 'All news',
      hasFilters: true,
      hasTimezoneFilter: true,

    }
  }
   else if (entity.value === 'countries') {
    return {
      title: lang.value === 'ar' ? 'الدول' : 'news',
      addButtonText: lang.value === 'ar' ? 'إضافة دولة' : 'Add news',
      addModalTitle: lang.value === 'ar' ? 'إضافة دولة' : 'Add news',
      editModalTitle: lang.value === 'ar' ? 'تعديل دولة' : 'Edit news',
      showModalTitle: lang.value === 'ar' ? 'عرض الدولة' : 'Show news',
      allText: lang.value === 'ar' ? 'كل الدول' : 'All news',
      hasFilters: true,
      hasTimezoneFilter: true,

    }
  }
  return {} // Default or error
})

// Additional state for filters and grid (for countries-like)
const isGrid = ref(false)
const showFilters = ref(false)
const selectedStatuses = ref([])
const selectedTimezones = ref([])
const nameInput = ref('')
const idInput = ref('')
// متغيرات الفرز للفلاتر
const sortKey = ref(null)
const sortOrder = ref('asc')

// متغيرات الفرز للجدول الداخلي
const sortKeyTable = ref(null)
const sortOrderTable = ref('asc')

const uniqueStatuses = computed(() => [...new Set(rows.value.map(r => r.active ? (lang.value === 'ar' ? 'مفعل' : 'Active') : (lang.value === 'ar' ? 'غير مفعل' : 'Inactive')))])
const uniqueTimezones = computed(() => [...new Set(rows.value.map(r => r.timezone !== undefined ? String(r.timezone) : ''))])

const filteredRows = computed(() => {
  let result = [...rows.value]
  if (search.value) result = result.filter(r => {
    const name = entityData.displayName ? entityData.displayName(r) : (r.nameAr || r.nameEn || r.name || '')
    return name.toLowerCase().includes(search.value.toLowerCase())
  })
  if (selectedStatuses.value.length) result = result.filter(r => selectedStatuses.value.includes(r.active ? (lang.value === 'ar' ? 'مفعل' : 'Active') : (lang.value === 'ar' ? 'غير مفعل' : 'Inactive')))
  if (nameInput.value) result = result.filter(r => {
    const name = entityData.displayName ? entityData.displayName(r) : (r.nameAr || r.nameEn || r.name || '')
    return name.toLowerCase().includes(nameInput.value.toLowerCase())
  })
  if (selectedTimezones.value.length) result = result.filter(r => selectedTimezones.value.includes(r.timezone !== undefined ? String(r.timezone) : ''))
  if (idInput.value) result = result.filter(r => String(r.id).includes(idInput.value))
  return result
})

// منطق فرز الجدول الداخلي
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

const displayedRows = computed(() => {
  const data = Array.isArray(paginatedRows.value) ? [...paginatedRows.value] : []
  if (!sortKeyTable.value) return data
  const key = sortKeyTable.value
  data.sort((a, b) => {
    let va = normalize(a?.[key])
    let vb = normalize(b?.[key])
    if (key === 'active') {
      va = va === true || va === 1 || va === '1' ? 1 : 0
      vb = vb === true || vb === 1 || vb === '1' ? 1 : 0
      return sortOrderTable.value === 'asc' ? va - vb : vb - va
    }
    if (isNumericLike(va) && isNumericLike(vb)) {
      const diff = Number(va) - Number(vb)
      return sortOrderTable.value === 'asc' ? diff : -diff
    }
    if (isDateLike(va) && isDateLike(vb)) {
      const diff = new Date(va).getTime() - new Date(vb).getTime()
      return sortOrderTable.value === 'asc' ? diff : -diff
    }
    const diff = String(va).localeCompare(String(vb), undefined, { sensitivity: 'base', numeric: true })
    return sortOrderTable.value === 'asc' ? diff : -diff
  })
  return data
})

// استخدام البيانات مباشرة من rows بدلاً من تطبيق التصفية المحلية
// عندما يكون هناك تصفح للصفحات، نستخدم البيانات كما هي من الخادم
const paginatedRows = computed(() => {
  // إذا كان هناك بحث محلي أو تصفية، نستخدم التصفية المحلية
  if (search.value || selectedStatuses.value.length || nameInput.value || selectedTimezones.value.length || idInput.value) {
    const start = (page.value - 1) * pageSize.value
    return filteredRows.value.slice(start, start + pageSize.value)
  }
  // إذا لم يكن هناك تصفية محلية، نستخدم البيانات كما هي من الخادم
  return rows.value
})

const filterCount = computed(() => selectedStatuses.value.length + (nameInput.value ? 1 : 0) + selectedTimezones.value.length + (idInput.value ? 1 : 0))

function toggleSelection(type, value) {
  const selected = type === 'statuses' ? selectedStatuses.value : selectedTimezones.value
  const index = selected.indexOf(value)
  if (index > -1) selected.splice(index, 1)
  else selected.push(value)
}

function clearFilters() {
  selectedStatuses.value = []
  selectedTimezones.value = []
  nameInput.value = ''
  idInput.value = ''
}

function applyFilters() {
  page.value = 1
  showFilters.value = false
  fetchListAuto(page.value)
}

function onSort({ key, order }) {
  sortKey.value = key
  sortOrder.value = order
}

function onSizeChange(val) {
  pageSize.value = val
  page.value = 1
  // استدعاء fetchListAuto لتحديث البيانات عند تغيير حجم الصفحة
  fetchListAuto(1)
}

// Entity-specific functions
function goToCities(id) {
  router.push({ path: '/settings/list/cities', query: { country_id: id } })
}

function goToAdd() {
  router.push(`/settings/${entity.value}/add`)
}



// تعريف دالة fetchListAuto التي تستخدم entityData مباشرة لتجنب مشاكل الوصول قبل التهيئة
function fetchListAuto(pageNum = 1) {
  const params = {
    page: pageNum,
    pageSize: entityData.pageSize,
    search: entityData.search
  }
  if (route.query.country_id && entityRef.value === 'cities') params.country_id = Number(route.query.country_id)
  if (entityData.fetchList) {
    entityData.fetchList(pageNum, params)
    // تحديث متغير الصفحة الحالية
    page.value = pageNum
  }
}

// إضافة مراقب للصفحة لتحديث البيانات عند تغيير الصفحة
watch(page, (newPage, oldPage) => {
  // تجنب استدعاء fetchListAuto مرتين عند تغيير الصفحة من داخل fetchListAuto نفسها
  if (newPage !== oldPage) {
    fetchListAuto(newPage)
  }
})

// Translation (if needed)
const apiTranslate = ref({})
const translate = computed(() => apiTranslate.value)

// On Mounted
onMounted(async () => {
  if (entityData.applyLanguageAndDirection) {
    entityData.applyLanguageAndDirection()
  }
  fetchListAuto(1)
  // Fetch translation if available
  try {
    const BASE = `https://api.alawaly.tattbiqat.com/api/crm/${entity.value}`
    const token = localStorage.getItem('token') || '<token>'
    const headers = { Authorization: `Bearer ${token}`, 'Accept-Language': lang.value }
    const { data } = await axios.post(`${BASE}/list`, { page: 1, pageSize: 1 }, { headers })
    if (data && data.translate) apiTranslate.value = data.translate
  } catch (e) {
    console.error('API Error:', e)
  }
})

// تمت إزالة المراقب المكرر هنا لأننا أضفنا مراقب أفضل في الأعلى
</script>

<style scoped>
/* نسخ ستايل الجدول من TableList.vue */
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
.list-page {
  background: var(--cui-body-bg, #fff);
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(16, 24, 40, 0.08);
  padding: 24px;
}

.scrollable-content {
  padding-bottom: 60px; /* إضافة مساحة في الأسفل لتجنب تداخل المحتوى مع الفوتر */
  height: calc(100vh - 120px); /* ارتفاع الصفحة مع مراعاة الهيدر والفوتر */
  overflow-y: auto; /* تمكين التمرير العمودي */
  scrollbar-width: thin; /* عرض شريط التمرير (للمتصفحات التي تدعم) */
  position: relative; /* لتحديد موضع العناصر الثابتة */
}

.fixed-top-section {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--cui-body-bg, #fff);
  padding: 10px 0;
  margin-bottom: 15px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border-radius: 8px;
}

.content-spacer {
  height: 20px; /* مساحة بعد القسم الثابت */
}

/* تخصيص شريط التمرير للمتصفحات الحديثة */
.scrollable-content::-webkit-scrollbar {
  width: 8px;
}

.scrollable-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.scrollable-content::-webkit-scrollbar-thumb {
  background: #44436C;
  border-radius: 10px;
}

.scrollable-content::-webkit-scrollbar-thumb:hover {
  background: #373259;
}
.btncolor {
  background-color: #44436C !important;
  color: #fff;
}
.btncolor-selected {
  background-color: #44436C;
  color: #fff;
  border-radius: 4px;
  padding: 5px;
}
</style>

