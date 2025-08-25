<!-- <template>
  <div class="cities-page p-4" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
    <CRow class="mb-4 items-center gap-3">
      <CCol md="3">
        <h3 class="m-0 text-xl font-semibold">Cities</h3>
      </CCol>

      <!-- Search -->
      <!-- <CCol md="4">
        <CInputGroup class="shadow-sm rounded-lg overflow-hidden">
          <CFormInput
            v-model="search"
            :placeholder="lang==='ar' ? 'ابحث...' : 'Search...'"
            @keyup.enter="fetchListAuto(1)"
            class="border-0 focus:ring-0"
          />
          <CButton color="primary" @click="fetchListAuto(1)" class="px-4">
            <CIcon :icon="iconSearch" />
          </CButton>
        </CInputGroup>
      </CCol>

      <!-- Add -->
      <!-- <CCol md="2" class="text-end">
        <CButton color="success" @click="openAdd" class="px-4 py-2 rounded-lg shadow-sm">
          <CIcon :icon="iconPlus" class="me-2" />
          {{ lang==='ar' ? 'إضافة مدينة' : 'Add City' }}
        </CButton>
      </CCol>
    </CRow> --> -->

    <CAlert v-if="flash.message" :color="flash.type" class="mb-4 rounded-lg shadow-sm">
      {{ flash.message }}
    </CAlert>

    <!-- ✅ الجدول -->
    <!-- <DataTable
      :lang="lang"
      :rows="rows"
      :columns="columns"
      :page="page"
      :page-size="pageSize"
      :total="total"
      :total-pages="totalPages"
      :translate="translate"
      @change-page="fetchListAuto"
    >
      <!-- Slot الأكشنز -->
      <!-- <template #actions="{ row }">
        <CButton size="sm" color="info" @click="openShow(row.id)">
          <CIcon :icon="iconEye" />
          Show
        </CButton>
        <CButton size="sm" color="primary" @click="openEdit(row.id)">
          <CIcon :icon="iconPencil" />
          Edit
        </CButton>
        <CButton size="sm" :color="row.active ? 'warning' : 'success'" @click="toggleActive(row)">
          {{ row.active ? 'Deactivate' : 'Activate' }}
        </CButton>
        <CButton size="sm" color="danger" @click="confirmDelete(row)">Delete</CButton>
      </template>
    </DataTable> --> 

    <!-- Add / Edit Modal -->
    <CModal :visible="modal.open" @close="closeModal" alignment="center" backdrop="static" size="lg" class="shadow-xl rounded-xl">
      <CModalHeader class="bg-primary text-white rounded-t-xl">
        <CModalTitle class="font-bold">
          {{ modal.mode==='add' ? (lang==='ar'?'إضافة مدينة':'Add City') : (lang==='ar'?'تعديل مدينة':'Edit City') }}
        </CModalTitle>
      </CModalHeader>
      <CModalBody class="p-4">
        <CAlert v-if="formError" color="danger" class="mb-4 rounded-lg shadow-sm">{{ formError }}</CAlert>

        <CRow class="g-4">
          <CCol md="6">
            <CFormLabel class="font-medium">{{ lang==='ar' ? 'اسم المدينة' : 'City Name' }}</CFormLabel>
            <CFormInput v-model="form.name" :placeholder="lang==='ar'?'أدخل اسم المدينة':'Enter city name'" class="rounded-lg shadow-sm" />
          </CCol>
          <CCol md="6">
            <CFormLabel class="font-medium">{{ lang==='ar' ? 'الدولة' : 'Country' }}</CFormLabel>
            <CFormSelect v-model="form.country_id" :options="countries" class="rounded-lg shadow-sm" />
          </CCol>

          <CCol md="12" class="d-flex align-items-end">
            <CFormCheck v-model="form.active" :label="lang==='ar' ? 'مفعل' : 'Active'" class="font-medium" />
          </CCol>
        </CRow>
      </CModalBody>
      <CModalFooter class="border-t p-3 rounded-b-xl">
        <CButton color="secondary" variant="outline" @click="closeModal" class="px-4 py-2 rounded-lg">{{ lang==='ar' ? 'إلغاء' : 'Cancel' }}</CButton>
        <CButton color="primary" :disabled="saving" @click="save" class="px-4 py-2 rounded-lg ms-2">
          {{ saving ? (lang==='ar' ? 'جارٍ الحفظ...' : 'Saving...') : (lang==='ar' ? 'حفظ' : 'Save') }}
        </CButton>
      </CModalFooter>
    </CModal>

    <!-- Delete Confirm -->
    <CModal :visible="confirm.open" @close="confirm.open=false" alignment="center" backdrop="static" class="shadow-xl rounded-xl">
      <CModalHeader class="bg-danger text-white rounded-t-xl">
        <CModalTitle class="font-bold">{{ lang==='ar' ? 'تأكيد الحذف' : 'Confirm Delete' }}</CModalTitle>
      </CModalHeader>
      <CModalBody class="p-4">
        <p class="m-0 text-center">
          {{ lang==='ar' ? 'هل أنت متأكد من حذف المدينة:' : 'Are you sure to delete:' }}
          <strong>{{ displayName(confirm.row || {}) }}</strong> ?
        </p>
      </CModalBody>
      <CModalFooter class="border-t p-3 rounded-b-xl">
        <CButton color="secondary" variant="outline" @click="confirm.open=false" class="px-4 py-2 rounded-lg">{{ lang==='ar' ? 'إلغاء' : 'Cancel' }}</CButton>
        <CButton color="danger" :disabled="saving" @click="doDelete" class="px-4 py-2 rounded-lg ms-2">{{ lang==='ar' ? 'حذف' : 'Delete' }}</CButton>
      </CModalFooter>
    </CModal>

    <!-- Show Modal -->
    <CModal :visible="showModal.open" @close="showModal.open=false" alignment="center" backdrop="static" size="md" class="shadow-xl rounded-xl">
      <CModalHeader class="bg-info text-white rounded-t-xl">
        <CModalTitle class="font-bold">{{ lang==='ar' ? 'عرض المدينة' : 'Show City' }}</CModalTitle>
      </CModalHeader>
      <CModalBody class="p-4">
        <div class="space-y-3">
          <p class="flex justify-between"><strong>{{ lang==='ar' ? 'اسم المدينة' : 'City Name' }}:</strong> <span>{{ showModal.row.name }}</span></p>
          <p class="flex justify-between"><strong>{{ lang==='ar' ? 'الدولة' : 'Country' }}:</strong> <span>{{ showModal.row.country_name }}</span></p>
          <p class="flex justify-between"><strong>{{ lang==='ar' ? 'الحالة' : 'Status' }}:</strong>
            <CBadge :color="showModal.row.active ? 'success' : 'secondary'" class="px-3 py-1 rounded-full">
              {{ showModal.row.active ? (lang==='ar'?'مفعل':'Active') : (lang==='ar'?'غير مفعل':'Inactive') }}
            </CBadge>
          </p>
        </div>
      </CModalBody>
      <CModalFooter class="border-t p-3 rounded-b-xl">
        <CButton color="secondary" variant="outline" @click="showModal.open=false" class="px-4 py-2 rounded-lg">
          {{ lang==='ar' ? 'إغلاق' : 'Close' }}
        </CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import {
  CRow, CCol, CButton, CBadge, CFormInput, CFormSelect, CInputGroup, CAlert,
  CModal, CModalBody, CModalHeader, CModalTitle, CModalFooter, CFormLabel, CFormCheck
} from '@coreui/vue'
import { CIcon } from '@coreui/icons-vue'
import * as icons from '@coreui/icons'
import { useCities } from '@/composables/useCities'
import { useRoute } from 'vue-router'
import DataTable from '@/components/TableList.vue'

// Icons
const iconEye = icons.cilEye
const iconPencil = icons.cilPencil
const iconPlus = icons.cilPlus
const iconSearch = icons.cilSearch

// Use composable
const {
  lang, loading, saving, flash,
  rows, page, pageSize, total, totalPages, search,
  modal, form, formError, confirm, showModal, countries,
  displayName, fetchList, addCity, updateCity, toggleActive, doDelete,
  openAdd, openEdit, save, closeModal, confirmDelete, openShow, applyLanguageAndDirection
} = useCities()

// ✅ تعريف الأعمدة محلياً بناءً على البيانات الفعلية
const columns = ref(['id', 'name', 'country_name', 'active'])

const route = useRoute()

// Dynamic translation
const apiTranslate = ref({})
const translate = computed(() => {
  return Object.keys(apiTranslate.value).length ? apiTranslate.value : {

  }
})

function fetchListAuto(pageNum = 1) {
  const params = {
    page: pageNum,
    pageSize: pageSize.value,
    search: search.value,
  }
  if (route.query.country) {
    params.country_id = Number(route.query.country)
  }
  fetchList(pageNum, params)
}

onMounted(async () => {
  applyLanguageAndDirection()

  try {
    const BASE = 'https://api.alawaly.tattbiqat.com/api/crm/citie'
    const token = localStorage.getItem('token') || '<token>'
    const headers = { Authorization: `Bearer ${token}`, 'Accept-Language': lang.value }
    const { data } = await axios.post(`${BASE}/list`, { page: 1, pageSize: 1 }, { headers })
    if (data && data.translate) {
      apiTranslate.value = data.translate
    }
  } catch (e) {
    console.error('API Error:', e)
  }

  // Debug: طباعة القيم للتأكد
  console.log('Columns:', columns.value)
  console.log('Translate:', translate.value)
  console.log('Rows sample:', rows.value.slice(0, 1)) // عينة من البيانات

  fetchListAuto(1)
})
</script>

<style scoped>
.cities-page {
  background: var(--cui-body-bg, #fff);
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(16, 24, 40, 0.08);
  padding: 24px;
}
</style> -->
