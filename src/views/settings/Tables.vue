<template>
  <div class="rules-achievement-page p-4">
    <!-- عنوان الصفحة + زر الإضافة -->
    <CRow class="mb-4 items-center gap-3">
      <CCol md="3">
        <h3 class="m-0 text-xl font-semibold">
          {{ lang === 'ar' ? 'قواعد الإنجازات' : 'Rules Achievement' }}
        </h3>
      </CCol>
      <CCol md="3">
        <CButton color="success" @click="openAdd" class="rounded-lg">
          {{ lang === 'ar' ? 'إضافة جديد' : 'Add New' }}
        </CButton>
      </CCol>
    </CRow>

    <!-- رسائل الفلاش -->
    <CAlert v-if="flash.message" :color="flash.type" class="mb-4 rounded-lg shadow-sm">
      {{ flash.message }}
    </CAlert>

    <!-- عرض القائمة -->
    <CRow class="g-4">
      <CCol v-for="row in rows" :key="row.id" md="4">
        <CCard class="shadow-lg rounded-lg h-100">
          <CCardBody>
            <h5>{{ displayName(row) }}</h5>
            <div>
              <small>{{ lang === 'ar' ? 'نسبة المشروع' : 'Project %' }}: {{ row.project_percentage }}</small><br>
              <small>{{ lang === 'ar' ? 'نسبة الدفع' : 'Payment %' }}: {{ row.payment_percentage }}</small>
            </div>
          </CCardBody>
          <CCardFooter class="d-flex justify-content-center gap-2">
            <CButton size="sm" color="primary" variant="ghost" @click="openShow(row)">
              <CIcon :icon="iconEye" />
            </CButton>
            <CButton size="sm" color="info" variant="ghost" @click="openEdit(row)">
              <CIcon :icon="iconPen" />
            </CButton>
            <CButton size="sm" color="danger" variant="ghost" @click="confirmDelete(row)">
              <CIcon :icon="iconTrash" />
            </CButton>
          </CCardFooter>
        </CCard>
      </CCol>

      <CCol v-if="!loading && rows.length === 0">
        <div class="text-center w-100 py-4">
          {{ lang === 'ar' ? 'لا توجد بيانات' : 'No data' }}
        </div>
      </CCol>
      <CCol v-if="loading">
        <div class="text-center w-100 py-4">
          {{ lang === 'ar' ? 'جارِ التحميل...' : 'Loading...' }}
        </div>
      </CCol>
    </CRow>

    <!-- مودال التفاصيل -->
    <CModal :visible="showModal.open" @close="showModal.open = false" size="lg">
      <CModalHeader>
        <CModalTitle>{{ lang === 'ar' ? 'التفاصيل' : 'Details' }}</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <pre>{{ showModal.data }}</pre>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" @click="showModal.open = false">
          {{ lang === 'ar' ? 'إغلاق' : 'Close' }}
        </CButton>
      </CModalFooter>
    </CModal>

    <!-- مودال الإضافة / التعديل -->
    <CModal :visible="formModal.open" @close="formModal.open = false" size="lg">
      <CModalHeader>
        <CModalTitle>
          {{ formModal.mode === 'add' ? (lang === 'ar' ? 'إضافة' : 'Add') : (lang === 'ar' ? 'تعديل' : 'Edit') }}
        </CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CForm @submit.prevent="saveForm">
          <CRow class="mb-3">
            <CCol v-if="lang === 'ar'">
              <CFormInput v-model="form.nameAr" :label="lang === 'ar' ? 'الاسم بالعربية' : 'Name Ar'" required />
            </CCol>
            <CCol v-else>
              <CFormInput v-model="form.nameEn" :label="lang === 'ar' ? 'الاسم بالإنجليزية' : 'Name En'" required />
            </CCol>
          </CRow>
          <CRow class="mb-3">
            <CCol><CFormInput type="number" v-model="form.project_percentage" :label="lang === 'ar' ? 'نسبة المشروع' : 'Project %'" required /></CCol>
            <CCol><CFormInput type="number" v-model="form.payment_percentage" :label="lang === 'ar' ? 'نسبة الدفع' : 'Payment %'" required /></CCol>
          </CRow>
          <CRow class="mb-3">
            <CCol><CFormInput type="number" v-model="form.unity_type" :label="lang === 'ar' ? 'نوع الوحدة' : 'Unity Type'" required /></CCol>
            <CCol><CFormInput type="number" v-model="form.project_id" :label="lang === 'ar' ? 'ID المشروع' : 'Project ID'" required /></CCol>
          </CRow>
        </CForm>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" @click="formModal.open = false">{{ lang === 'ar' ? 'إلغاء' : 'Cancel' }}</CButton>
        <CButton color="success" @click="saveForm" :disabled="saving">
          {{ lang === 'ar' ? 'حفظ' : 'Save' }}
        </CButton>
      </CModalFooter>
    </CModal>

    <!-- مودال الحذف -->
    <CModal :visible="confirm.open" @close="confirm.open = false">
      <CModalHeader>
        <CModalTitle>{{ lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Delete' }}</CModalTitle>
      </CModalHeader>
      <CModalBody>
        {{ lang === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure to delete?' }}
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" @click="confirm.open = false">{{ lang === 'ar' ? 'إلغاء' : 'Cancel' }}</CButton>
        <CButton color="danger" @click="doDelete" :disabled="saving">{{ lang === 'ar' ? 'حذف' : 'Delete' }}</CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'
import {
  CRow, CCol, CCard, CCardBody, CCardFooter, CButton, CAlert,
  CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter,
  CForm, CFormInput
} from '@coreui/vue'
import { CIcon } from '@coreui/icons-vue'
import * as icons from '@coreui/icons'

const iconEye = icons.cilEye
const iconTrash = icons.cilTrash
const iconPen = icons.cilPen

const lang = ref(localStorage.getItem('lang') || 'ar')
const BASE = 'https://api.alawaly.tattbiqat.com/api/crm/rules_achievement'
const token = localStorage.getItem('token') || '<token>'
const headers = { Authorization: `Bearer ${token}`, 'Accept-Language': lang.value }

const loading = ref(false)
const saving = ref(false)
const rows = ref([])
const flash = reactive({ message: '', type: 'success' })

const showModal = reactive({ open: false, data: {} })
const formModal = reactive({ open: false, mode: 'add' })
const confirm = reactive({ open: false, row: null })

const form = reactive({
  id: null,
  nameAr: '',
  nameEn: '',
  project_percentage: '',
  payment_percentage: '',
  unity_type: '',
  project_id: ''
})

const notify = (msg, type = 'success') => {
  flash.message = msg
  flash.type = type
  setTimeout(() => (flash.message = ''), 3000)
}

const displayName = (row) => row.nameAr || row.nameEn || `#${row.id}`

const fetchList = async () => {
  loading.value = true
  try {
    const { data } = await axios.post(`${BASE}/list`, { page: 1, pageSize: 10 }, { headers })
    rows.value = Array.isArray(data) ? data : (data.data || [])
  } catch {
    notify(lang.value === 'ar' ? 'فشل تحميل البيانات' : 'Failed to load', 'danger')
  } finally {
    loading.value = false
  }
}

const openShow = async (row) => {
  try {
    const { data } = await axios.get(`${BASE}/byid/${row.id}`, { headers })
    showModal.data = data
    showModal.open = true
  } catch {
    notify(lang.value === 'ar' ? 'فشل عرض التفاصيل' : 'Failed to show details', 'danger')
  }
}

const openAdd = () => {
  Object.assign(form, { id: null, nameAr: '', nameEn: '', project_percentage: '', payment_percentage: '', unity_type: '', project_id: '' })
  formModal.mode = 'add'
  formModal.open = true
}

const openEdit = async (row) => {
  try {
    const { data } = await axios.get(`${BASE}/byid/${row.id}`, { headers })
    Object.assign(form, {
      id: row.id,
      nameAr: data.nameAr || '',
      nameEn: data.nameEn || '',
      project_percentage: data.project_percentage || '',
      payment_percentage: data.payment_percentage || '',
      unity_type: data.unity_type || '',
      project_id: data.project_id || ''
    })
    formModal.mode = 'edit'
    formModal.open = true
  } catch {
    notify(lang.value === 'ar' ? 'فشل تحميل البيانات' : 'Failed to load data', 'danger')
  }
}

const saveForm = async () => {
  saving.value = true
  try {
    const payload = {
      project_percentage: form.project_percentage,
      payment_percentage: form.payment_percentage,
      unity_type: form.unity_type,
      project_id: form.project_id
    }
    if (lang.value === 'ar') {
      payload.nameAr = form.nameAr
    } else {
      payload.nameEn = form.nameEn
    }

    if (formModal.mode === 'add') {
      await axios.post(`${BASE}/add`, payload, { headers })
      notify(lang.value === 'ar' ? 'تمت الإضافة بنجاح' : 'Added successfully')
    } else {
      await axios.post(`${BASE}/update/${form.id}`, payload, { headers })
      notify(lang.value === 'ar' ? 'تم التعديل بنجاح' : 'Updated successfully')
    }
    formModal.open = false
    fetchList()
  } catch {
    notify(lang.value === 'ar' ? 'خطأ أثناء الحفظ' : 'Error saving data', 'danger')
  } finally {
    saving.value = false
  }
}

const confirmDelete = (row) => {
  confirm.row = row
  confirm.open = true
}

const doDelete = async () => {
  if (!confirm.row) return
  saving.value = true
  try {
    await axios.delete(`${BASE}/delete/${confirm.row.id}`, { headers })
    notify(lang.value === 'ar' ? 'تم الحذف بنجاح' : 'Deleted successfully')
    confirm.open = false
    fetchList()
  } catch {
    notify(lang.value === 'ar' ? 'فشل الحذف' : 'Failed to delete', 'danger')
  } finally {
    saving.value = false
  }
}

onMounted(fetchList)
</script>

<style scoped>
.rules-achievement-page .shadow-lg {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
.rules-achievement-page .rounded-lg {
  border-radius: 0.5rem;
}
</style>
