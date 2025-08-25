<!-- Countries.vue
<template>
  <div class="countries-page p-4" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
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
          {{ lang === 'ar' ? 'إضافة دولة' : 'Add Country' }}
        </CButton>
      </CCol>
    </CRow>

    <CAlert v-if="flash.message" :color="flash.type" class="mb-4 rounded-lg shadow-sm">
      {{ flash.message }}
    </CAlert>

    <div class="d-flex justify-content-between align-items-center mb-3">
      <h5 class="fw-bold m-0">{{ lang === 'ar' ? 'كل الدول' : 'All Countries' }}</h5>
      <div class="d-flex gap-2">
    <CButton color="light" class="btn-sm shadow-sm" @click="isGrid = !isGrid">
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

    <COffcanvas :visible="showFilters" @hide="showFilters = false" placement="end">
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
                :class="{'btncolor-selected': selectedStatuses.includes(status)}"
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

          <div class="mb-3">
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
<!-- جدول -->
<DataTable
  v-if="!isGrid"
  :lang="lang"
  :rows="paginatedRows"
  :columns="columns"
  :page="page"
  :page-size="pageSize"
  :total="filteredRows.length"
  :total-pages="Math.ceil(filteredRows.length / pageSize)"
  @change-page="page = $event"
  @change-sort="onSort"
  @change-size="onSizeChange"
>
  <template #actions="{ row }">
    <CButton size="sm" @click="goToCities(row.id)">Cities</CButton>
     <span
    @click="toggleActive(row)"
    :class="{'text-success': row.active, 'text-danger': !row.active}"
    style="cursor: pointer;"
  >
    {{ row.active ? 'Active' : 'Inactive' }}
  </span>

    <CButton size="sm" @click="confirmDelete(row)">Delete</CButton>
    <CButton size="sm" @click="goToUpdate(row)">
      {{ lang === 'ar' ? 'تعديل' : 'Update' }}
    </CButton>
  </template>
</DataTable>

<!-- Grid Cards -->
<div v-else class="d-flex flex-wrap gap-3">
  <div v-for="row in paginatedRows" :key="row.id" class="card-grid p-3 shadow-sm rounded-lg" style="width: 200px;">
    <h6>{{ row.name }}</h6>
    <p>{{ row.timezone }}</p>
    <p>{{ row.active ? (lang==='ar' ? 'مفعل' : 'Active') : (lang==='ar' ? 'غير مفعل' : 'Inactive') }}</p>
    <div class="d-flex gap-1 flex-wrap">
      <CButton size="sm" @click="goToCities(row.id)">Cities</CButton>
      <CButton size="sm" @click="toggleActive(row)">
        {{ row.active ? 'Deactivate' : 'Activate' }}
      </CButton>
      <CButton size="sm" @click="confirmDelete(row)">Delete</CButton>
      <CButton size="sm" @click="goToUpdate(row)">
        {{ lang === 'ar' ? 'تعديل' : 'Update' }}
      </CButton>
    </div>
  </div>
</div>

  </div>
  <CModal v-model:visible="confirm.open" size="sm" :backdrop="true">
  <CModalHeader>
    <CModalTitle>{{ lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Delete' }}</CModalTitle>
    <CCloseButton @click="confirm.open = false" />
  </CModalHeader>
  <CModalBody>
    {{ lang === 'ar' ? `هل تريد حذف الدولة ${confirm.row?.name || ''}؟` : `Do you want to delete ${confirm.row?.name || ''}?` }}
  </CModalBody>
  <CModalFooter class="d-flex justify-content-end gap-2">
    <CButton color="secondary" @click="confirm.open = false">
      {{ lang === 'ar' ? 'إلغاء' : 'Cancel' }}
    </CButton>
    <CButton color="danger" @click="doDelete">
      {{ lang === 'ar' ? 'حذف' : 'Delete' }}
    </CButton>
  </CModalFooter>
</CModal>

</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { CRow, CCol, CInputGroup, CFormInput, CAlert, CButton, CFormCheck, COffcanvas, COffcanvasHeader, COffcanvasBody, CCloseButton } from '@coreui/vue'
import { CIcon } from '@coreui/icons-vue'
import * as icons from '@coreui/icons'
import DataTable from '@/components/TableList.vue'
import { useCountries } from '@/composables/useCountries'
const isGrid = ref(false) // false يعني عرض جدول، true يعني grid cards

const iconPlus = icons.cilPlus
const iconSearch = icons.cilSearch

const { lang, flash, rows, columns, toggleActive,confirm, confirmDelete, applyLanguageAndDirection } = useCountries()



const router = useRouter()

function goToAdd() { router.push({ name: 'CountryForm' }) }
function goToUpdate(row) {

  router.push({ name: 'CountryForm', params: { id: String(row.id) }, state: { country: { ...row } } })
}
function goToCities(id) {
  router.push({ name: 'Cities', query: { country: id } })
}

const showFilters = ref(false)
const selectedStatuses = ref([])
const selectedTimezones = ref([])

const search = ref('')
const nameInput = ref('')
const idInput = ref('')
const page = ref(1)
const pageSize = ref(10)
const sortKey = ref(null)
const sortOrder = ref('asc')

onMounted(async () => {
  applyLanguageAndDirection()
  const BASE = 'https://api.alawaly.tattbiqat.com/api/crm/countries'
  const token = localStorage.getItem('token') || '<token>'
  const headers = { Authorization: `Bearer ${token}`, 'Accept-Language': lang.value }
  const { data } = await axios.post(`${BASE}/list`, { page: 1, pageSize: 10000 }, { headers })
  rows.value = data.data || []
})

const uniqueStatuses = computed(() => [...new Set(rows.value.map(r => r.active ? (lang.value === 'ar' ? 'مفعل' : 'Active') : (lang.value === 'ar' ? 'غير مفعل' : 'Inactive')))])
const uniqueTimezones = computed(() => [...new Set(rows.value.map(r => r.timezone))])

const filteredRows = computed(() => {
  let result = [...rows.value]
  if (search.value) result = result.filter(r => r.name?.toLowerCase().includes(search.value.toLowerCase()))
  if (selectedStatuses.value.length) result = result.filter(r => selectedStatuses.value.includes(r.active ? (lang.value === 'ar' ? 'مفعل' : 'Active') : (lang.value === 'ar' ? 'غير مفعل' : 'Inactive')))
  if (nameInput.value) result = result.filter(r => r.name?.toLowerCase().includes(nameInput.value.toLowerCase()))
  if (selectedTimezones.value.length) result = result.filter(r => selectedTimezones.value.includes(r.timezone))
  if (idInput.value) result = result.filter(r => String(r.id).includes(idInput.value))

  if (sortKey.value) {
    result.sort((a, b) => {
      let va = a?.[sortKey.value], vb = b?.[sortKey.value]
      if (sortKey.value === 'active') { va = va ? 1 : 0; vb = vb ? 1 : 0; return sortOrder.value === 'asc' ? va - vb : vb - va }
      if (typeof va === 'number' && typeof vb === 'number') return sortOrder.value === 'asc' ? va - vb : vb - va
      if (!isNaN(Date.parse(va)) && !isNaN(Date.parse(vb))) return sortOrder.value === 'asc' ? new Date(va) - new Date(vb) : new Date(vb) - new Date(va)
      return sortOrder.value === 'asc' ? String(va).localeCompare(String(vb), undefined, { sensitivity: 'base', numeric: true }) : String(vb).localeCompare(String(va), undefined, { sensitivity: 'base', numeric: true })
    })
  }
  return result
})

const paginatedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})

const filterCount = computed(() => selectedStatuses.value.length + (nameInput.value ? 1 : 0) + selectedTimezones.value.length + (idInput.value ? 1 : 0))

function toggleSelection(type, value) {
  let selected = type === 'statuses' ? selectedStatuses.value : selectedTimezones.value
  const index = selected.indexOf(value)
  if (index > -1) selected.splice(index, 1)
  else selected.push(value)
}
function clearFilters() { selectedStatuses.value = []; selectedTimezones.value = []; nameInput.value = ''; idInput.value = '' }
function applyFilters() { page.value = 1; showFilters.value = false }
function onSort({ key, order }) { sortKey.value = key; sortOrder.value = order }
function onSizeChange(val) {
  pageSize.value = val
  page.value = 1 // عند تغيير الحجم، ارجع لأول صفحة
}
</script>

<style scoped>
.countries-page { background: #fff; border-radius: 16px; box-shadow: 0 8px 24px rgba(16, 24, 40, 0.08); padding: 24px; }
.btncolor { background-color: #44436C !important; color: #fff; }
.btncolor-selected { background-color: #44436C; color: #fff; border-radius: 4px; padding: 5px; }
</style> -->
