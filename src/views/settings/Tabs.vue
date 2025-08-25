<template>
  <div class="pages-page p-4">
    <CRow class="mb-4 items-center gap-3">
      <CCol md="3">
        <h3 class="m-0 text-xl font-semibold">Pages</h3>
      </CCol>



      <!-- Add -->
      <CCol md="2" class="text-end">
        <CButton color="success" @click="openAdd" class="px-4 py-2 rounded-lg shadow-sm">
          <CIcon :icon="iconPlus" class="me-2" />
          {{ lang==='ar' ? 'إضافة صفحة' : 'Add Page' }}
        </CButton>
      </CCol>
    </CRow>

    <CAlert v-if="flash.message" :color="flash.type" class="mb-4 rounded-lg shadow-sm">{{ flash.message }}</CAlert>

    <!-- Table -->
<!-- Cards -->
<CRow class="g-4">
  <CCol v-for="(row) in rows" :key="row.id" md="4">
    <CCard class="shadow-lg rounded-lg h-100">
      <CCardBody>
        <div class="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h5 class="mb-1">{{ displayTitle(row) }}</h5>
            <small class="text-muted">{{ row.slug }}</small>
          </div>
          <CBadge :color="row.active ? 'success' : 'secondary'" class="px-3 py-1 rounded-pill">
            {{ row.active ? (lang==='ar'?'مفعل':'Active') : (lang==='ar'?'غير مفعل':'Inactive') }}
          </CBadge>
        </div>

        <p class="text-truncate-3" v-html="lang==='ar' ? row.contentAr : row.contentEn"></p>
      </CCardBody>
      <CCardFooter class="d-flex justify-content-center gap-2">
        <CButton size="sm" color="primary" variant="ghost" @click="openShow(row.id)" :disabled="loading">
          <CIcon :icon="iconEye" />
        </CButton>
        <CButton size="sm" color="info" variant="ghost" @click="openEdit(row.id)" :disabled="loading">
          <CIcon :icon="iconPencil" />
        </CButton>
        <CButton size="sm" color="danger" variant="ghost" @click="confirmDelete(row)" :disabled="loading">
          <CIcon :icon="iconTrash" />
        </CButton>
      </CCardFooter>
    </CCard>
  </CCol>

  <CCol v-if="!loading && rows.length===0">
    <div class="text-center w-100 py-4">
      {{ lang==='ar' ? 'لا توجد بيانات' : 'No data' }}
    </div>
  </CCol>
  <CCol v-if="loading">
    <div class="text-center w-100 py-4">
      {{ lang==='ar' ? 'جارِ التحميل...' : 'Loading...' }}
    </div>
  </CCol>
</CRow>


    <!-- Pagination -->
    <div class="d-flex justify-content-between align-items-center mt-4">
      <div class="d-flex align-items-center gap-2">
        <CButton :disabled="page <= 1 || loading" @click="fetchList(page - 1)" class="px-4 py-2 rounded-lg shadow-sm">
          <CIcon :icon="iconArrowLeft" class="me-2" />
          {{ lang==='ar' ? 'السابق' : 'Prev' }}
        </CButton>
        <CButton :disabled="page >= totalPages || loading" @click="fetchList(page + 1)" class="px-4 py-2 rounded-lg shadow-sm">
          {{ lang==='ar' ? 'التالي' : 'Next' }}
          <CIcon :icon="iconArrowRight" class="ms-2" />
        </CButton>
      </div>
      <small>
        {{ lang==='ar' ? 'الصفحة' : 'Page' }} {{ page }} / {{ totalPages || 1 }}
        • {{ lang==='ar' ? 'الإجمالي' : 'Total' }}: {{ total }}
      </small>
    </div>

    <!-- Add / Edit Modal -->
    <CModal :visible="modal.open" @close="closeModal" alignment="center" backdrop="static" size="lg" class="shadow-xl rounded-xl">
      <CModalHeader class="bg-primary text-white rounded-t-xl">
        <CModalTitle class="font-bold">
          {{ modal.mode==='add' ? (lang==='ار'?'إضافة صفحة':'Add Page') : (lang==='ar'?'تعديل صفحة':'Edit Page') }}
        </CModalTitle>
      </CModalHeader>
      <CModalBody class="p-4">
        <CAlert v-if="formError" color="danger" class="mb-4 rounded-lg shadow-sm">{{ formError }}</CAlert>

        <CRow class="g-4">
          <CCol md="6">
            <CFormLabel class="font-medium">{{ lang==='ar' ? 'العنوان بالعربية' : 'Title (Arabic)' }}</CFormLabel>
            <CFormInput v-model="form.titleAr" :placeholder="lang==='ar'?'أدخل العنوان بالعربية':'Arabic title'" class="rounded-lg shadow-sm" @input="maybeAutosetSlug()" />
          </CCol>
          <CCol md="6">
            <CFormLabel class="font-medium">{{ lang==='ar' ? 'العنوان بالإنجليزية' : 'Title (English)' }}</CFormLabel>
            <CFormInput v-model="form.titleEn" :placeholder="lang==='ar'?'أدخل العنوان بالإنجليزية':'English title'" class="rounded-lg shadow-sm" @input="maybeAutosetSlug()" />
          </CCol>

          <CCol md="12">
            <CFormLabel class="font-medium">{{ lang==='ar' ? 'Slug' : 'Slug' }}</CFormLabel>
            <CFormInput v-model="form.slug" placeholder="privacy-policy" class="rounded-lg shadow-sm" />
          </CCol>

          <CCol md="6">
            <CFormLabel class="font-medium">{{ lang==='ar' ? 'المحتوى بالعربية ' : 'Content (AR) HTML' }}</CFormLabel>
            <textarea v-model="form.contentAr" rows="6" class="form-control rounded-lg shadow-sm" :placeholder="lang==='ar'?'أدخل  بالعربية':'Enter Arabic '"></textarea>
          </CCol>
          <CCol md="6">
            <CFormLabel class="font-medium">{{ lang==='ar' ? 'المحتوى بالإنجليزية ' : 'Content (EN) HTML' }}</CFormLabel>
            <textarea v-model="form.contentEn" rows="6" class="form-control rounded-lg shadow-sm" :placeholder="lang==='ar'?'أدخل   بالإنجليزية':'Enter English '"></textarea>
          </CCol>

          <CCol md="12" class="d-flex align-items-center justify-content-between">
            <CFormCheck v-model="form.active" :label="lang==='ar' ? 'مفعل' : 'Active'" class="font-medium" />
            <small class="text-muted">
              {{ lang==='ar' ? 'سيتم فرض عنوان بلغة واجهة الاستخدام فقط' : 'Only the UI language title is required' }}
            </small>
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
          {{ lang==='ar' ? 'هل أنت متأكد من حذف الصفحة:' : 'Are you sure to delete:' }}
          <strong>{{ displayTitle(confirm.row || {}) }}</strong> ?
        </p>
      </CModalBody>
      <CModalFooter class="border-t p-3 rounded-b-xl">
        <CButton color="secondary" variant="outline" @click="confirm.open=false" class="px-4 py-2 rounded-lg">{{ lang==='ar' ? 'إلغاء' : 'Cancel' }}</CButton>
        <CButton color="danger" :disabled="saving" @click="doDelete" class="px-4 py-2 rounded-lg ms-2">{{ lang==='ar' ? 'حذف' : 'Delete' }}</CButton>
      </CModalFooter>
    </CModal>

    <!-- Show Modal -->
    <CModal :visible="showModal.open" @close="showModal.open=false" alignment="center" backdrop="static" size="lg" class="shadow-xl rounded-xl">
  <CModalHeader class="bg-info text-white rounded-t-xl">
    <CModalTitle class="font-bold">
      {{ lang==='ar' ? 'عرض الصفحة' : 'Show Page' }}
    </CModalTitle>
  </CModalHeader>

  <CModalBody class="p-4">
    <div class="space-y-3">
      <!-- عنوان -->
      <p class="flex justify-between" v-if="lang==='ar'">
        <strong>العنوان:</strong> <span>{{ showModal.row.titleAr }}</span>
      </p>
      <p class="flex justify-between" v-else>
        <strong>Title:</strong> <span>{{ showModal.row.titleEn }}</span>
      </p>

      <!-- Slug -->
      <p class="flex justify-between">
        <strong>Slug:</strong> <span>{{ showModal.row.slug }}</span>
      </p>

      <!-- الحالة -->
      <p class="flex justify-between">
        <strong>{{ lang==='ar' ? 'الحالة' : 'Status' }}:</strong>
        <CBadge :color="showModal.row.active ? 'success' : 'secondary'" class="px-3 py-1 rounded-full">
          {{ showModal.row.active ? (lang==='ar'?'مفعل':'Active') : (lang==='ar'?'غير مفعل':'Inactive') }}
        </CBadge>
      </p>

      <!-- المحتوى -->
      <div class="mt-3" v-if="lang==='ar'">
        <strong>المحتوى:</strong>
        <div class="border rounded p-2 mt-1" v-html="showModal.row.contentAr"></div>
      </div>

      <div class="mt-3" v-else>
        <strong>Content:</strong>
        <div class="border rounded p-2 mt-1" v-html="showModal.row.contentEn"></div>
      </div>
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
import { ref, reactive, onMounted, watch } from 'vue'
import axios from 'axios'
import {
  CRow, CCol, CTable, CTableHead, CTableRow, CTableHeaderCell, CTableBody, CTableDataCell,
  CButton, CBadge, CFormInput, CInputGroup, CAlert,
  CModal, CModalBody, CModalHeader, CModalTitle, CModalFooter, CFormLabel, CFormCheck
} from '@coreui/vue'
import { CIcon } from '@coreui/icons-vue'
import * as icons from '@coreui/icons'

// Icons
const iconEye = icons.cilEye
const iconPencil = icons.cilPencil
const iconPowerStandby = icons.cilPowerStandby
const iconCheckCircle = icons.cilCheckCircle
const iconTrash = icons.cilTrash
const iconPlus = icons.cilPlus
const iconSearch = icons.cilSearch
const iconArrowLeft = icons.cilArrowLeft
const iconArrowRight = icons.cilArrowRight

// State
const lang = ref(localStorage.getItem('lang') || 'ar')
const loading = ref(false)
const saving = ref(false)
const flash = reactive({ message: '', type: 'success' })

const rows = ref([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const totalPages = ref(1)
const search = ref('')

// Modals & forms
const modal = reactive({ open: false, mode: 'add', id: null })
const form = reactive({
  titleAr: '', titleEn: '',
  contentAr: '', contentEn: '',
  slug: '', active: true
})
const formError = ref('')
const confirm = reactive({ open: false, row: null })
const showModal = reactive({ open:false, row:{} })

// API base & headers
const BASE = 'https://api.alawaly.tattbiqat.com/api/crm/pages'
const token = localStorage.getItem('token') || '<token>'
const headers = (lng)=>({ Authorization:`Bearer ${token}`, 'Accept-Language': lng })

// Helpers
const notify = (msg, type='success') => { flash.message=msg; flash.type=type; setTimeout(()=>flash.message='',3000) }
const indexNumber = (idx) => (page.value-1)*pageSize.value+idx+1
const displayTitle = (row) => {
  if (!row) return ''
  if (lang.value === 'ar') return row.titleAr || row.titleEn || row.title || ''
  return row.titleEn || row.titleAr || row.title || ''
}
const slugify = (s='')=>{
  return String(s).toLowerCase()
    .replace(/[\u0600-\u06FF]+/g, (m)=>m) // دع العربي كما هو
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g,'')
    .trim()
    .replace(/\s+/g,'-')
    .replace(/-+/g,'-')
}
const maybeAutosetSlug = ()=>{
  if (!form.slug) {
    const base = lang.value==='ar' ? (form.titleAr || form.titleEn) : (form.titleEn || form.titleAr)
    form.slug = slugify(base || '')
  }
}

// Validation (IMPORTANT: only one title required based on Accept-Language)
const validateForm = () => {
  formError.value=''
  if(lang.value==='ar' && !form.titleAr) formError.value='العنوان بالعربية مطلوب'
  if(lang.value==='en' && !form.titleEn) formError.value='English title is required'
  if(!form.slug) formError.value = formError.value || (lang.value==='ar'?'الـ Slug مطلوب':'Slug is required')
  return !formError.value
}

// Build payloads
const buildPayload = () => ({
  titleAr: form.titleAr || undefined,
  titleEn: form.titleEn || undefined,
  contentAr: form.contentAr || undefined,
  contentEn: form.contentEn || undefined,
  slug: form.slug || undefined,
  active: form.active ? 1 : 0
})

// API calls
const fetchList = async (goToPage=page.value) => {
  loading.value=true
  try {
    page.value=goToPage
    const body={ page: page.value, pageSize: pageSize.value }
    if (search.value.trim()!=='') body.search = search.value
    const { data } = await axios.post(`${BASE}/list`, body, { headers: headers(lang.value) })

    // Flexible parsing
    const list = data?.items || data?.data || data?.rows || []
    rows.value = Array.isArray(list)? list : []
    total.value = data?.total ?? data?.count ?? data?.meta?.total ?? ( (page.value-1)*pageSize.value + rows.value.length )
    totalPages.value = Math.max(1, Math.ceil((total.value || 0)/pageSize.value))
  } catch(e){
    notify(lang.value==='ar'?'فشل تحميل القائمة':'Failed to load list','danger')
  } finally { loading.value=false }
}

const getById = async (id) => {
  const { data } = await axios.get(`${BASE}/byid/${id}`, { headers: headers(lang.value) })
  return data?.data || data
}

const addPage = async ()=>{
  if(!validateForm()) return
  saving.value=true
  try{
    await axios.post(`${BASE}/add`, buildPayload(), { headers: headers(lang.value) })
    notify(lang.value==='ar'?'تمت الإضافة بنجاح':'Added successfully','success')
    closeModal()
    fetchList(1)
  } catch(e){ notify(lang.value==='ar'?'فشلت عملية الإضافة':'Failed to add','danger') }
  finally{ saving.value=false }
}

const updatePage = async ()=>{
  if(!validateForm()) return
  saving.value=true
  try{
    await axios.post(`${BASE}/update/${modal.id}`, buildPayload(), { headers: headers(lang.value) })
    notify(lang.value==='ar'?'تم التحديث بنجاح':'Updated successfully','success')
    closeModal()
    fetchList(page.value)
  } catch(e){ notify(lang.value==='ar'?'فشلت عملية التحديث':'Failed to update','danger') }
  finally{ saving.value=false }
}

const toggleActive = async (row)=>{
  try{
    await axios.put(`${BASE}/active/${row.id}`, null, { headers: headers(lang.value) })
    notify(lang.value==='ar'?'تم تغيير الحالة':'Status changed','success')
    fetchList(page.value)
  } catch(e){ notify(lang.value==='ar'?'تعذر تغيير الحالة':'Failed to change status','danger') }
}

const doDelete = async ()=>{
  if(!confirm.row) return
  saving.value=true
  try{
    await axios.delete(`${BASE}/delete/${confirm.row.id}`, { headers: headers(lang.value) })
    notify(lang.value==='ar'?'تم الحذف':'Deleted','success')
    confirm.open=false
    fetchList(rows.value.length===1 && page.value>1 ? page.value-1 : page.value)
  } catch(e){ notify(lang.value==='ar'?'تعذر الحذف':'Failed to delete','danger') }
  finally{ saving.value=false }
}

// UI actions
const resetForm = ()=>{
  form.titleAr=''; form.titleEn=''; form.contentAr=''; form.contentEn=''; form.slug=''; form.active=true; formError.value=''
}
const openAdd = ()=>{ modal.open=true; modal.mode='add'; modal.id=null; resetForm() }
const openEdit = async(id)=>{
  modal.open=true; modal.mode='edit'; modal.id=id; formError.value=''
  try{
    const data = await getById(id)
    form.titleAr=data.titleAr||''; form.titleEn=data.titleEn||'';
    form.contentAr=data.contentAr||''; form.contentEn=data.contentEn||'';
    form.slug=data.slug||''; form.active=!!data.active
  }catch(e){ notify(lang.value==='ar'?'تعذر تحميل بيانات الصفحة':'Failed to load page','danger'); closeModal() }
}
const save = ()=> modal.mode==='add' ? addPage() : updatePage()
const closeModal = ()=>{ modal.open=false }
const confirmDelete = (row)=>{ confirm.row=row; confirm.open=true }
const openShow = async(id)=>{
  try{
    showModal.row = await getById(id)
    showModal.open=true
  }catch(e){ notify(lang.value==='ar'?'تعذر تحميل بيانات الصفحة':'Failed to load page','danger') }
}

// Change Accept-Language live on toggle
watch(lang, ()=> {
  // بإمكانك حفظ اللغة المختارة
  localStorage.setItem('lang', lang.value)
  fetchList(1)
})

// Init
onMounted(()=>{
  fetchList(1)
})
</script>

<style scoped>
.pages-page .shadow-lg{ box-shadow:0 4px 12px rgba(0,0,0,.1); }
.pages-page .rounded-lg{ border-radius:0.5rem; }
textarea.form-control { resize: vertical; }
</style>
