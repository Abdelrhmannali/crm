// useEntity.js
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'
import { useLanguage } from './useLanguage'
import { useRouter } from 'vue-router'

export function useEntity(entity) {
  const { lang, applyLanguageAndDirection } = useLanguage()
  const router = useRouter()

  const loading = ref(false)
  const saving = ref(false)
  const flash = reactive({ message: '', type: 'success' })

  const rows = ref([])
  const columns = ref([])
  const page = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const totalPages = ref(1)
  const search = ref('')

  const modal = reactive({ open: false, mode: 'add', id: null })
  const form = reactive({
    nameAr: '', nameEn: '', active: true,
    shortcut: '', phoneCode: '', timezone: 3, currencyAr: '', currencyEn: '',
    currencyLongAr: '', currencyLongEn: '', decimalCount: 2,
    country_id: null
  })
  const formError = ref('')
  const confirm = reactive({ open: false, row: null })
  const showModal = reactive({ open: false, row: {} })
  const countries = ref([])

  const BASE = `https://api.alawaly.tattbiqat.com/api/crm/${entity}`
  const token = localStorage.getItem('token') || '<token>'
  const headers = () => ({ 
    Authorization: `Bearer ${token}`, 
    'Accept-Language': lang.value,
    'Content-Type': 'application/json'
  })

  const notify = (msg, type = 'success') => {
    flash.message = msg
    flash.type = type
    setTimeout(() => flash.message = '', 3000)
  }

  const displayName = (row) => {
    return lang.value === 'ar' ? (row.nameAr || row.nameEn || row.name) : (row.nameEn || row.nameAr || row.name)
  }

  const validateForm = () => {
    formError.value = ''
    if (!form.nameAr && lang.value === 'ar') formError.value = 'الاسم بالعربية مطلوب'
    if (!form.nameEn && lang.value === 'en') formError.value = 'English name is required'
    if (entity === 'cities' && !form.country_id) formError.value = lang.value === 'ar' ? 'اختر الدولة' : 'Select country'
    return !formError.value
  }

  const buildPayload = () => {
    // Create a payload with all required fields
    const payload = {
      nameAr: form.nameAr || '',
      nameEn: form.nameEn || '',
      active: form.active ? 1 : 0
    }
    
    if (entity === 'cities') payload.country_id = form.country_id
    if (entity === 'countries') {
      // Ensure all country-specific fields are included
      payload.shortcut = form.shortcut || ''
      payload.phoneCode = form.phoneCode || ''
      payload.timezone = parseInt(form.timezone) || 0
      payload.currencyAr = form.currencyAr || ''
      payload.currencyEn = form.currencyEn || ''
      payload.currencyLongAr = form.currencyLongAr || ''
      payload.currencyLongEn = form.currencyLongEn || ''
      payload.decimalCount = parseInt(form.decimalCount) || 0
      // These lines are now handled above
    }
    return payload
  }

  const fetchList = async (goToPage = page.value, extraParams = {}) => {
    loading.value = true
    try {
      page.value = goToPage
      const body = { page: page.value, pageSize: pageSize.value, ...extraParams }
      if (search.value.trim()) body.search = search.value
      const { data } = await axios.post(`${BASE}/list`, body, { headers: headers() })
      // تحديث البيانات من الاستجابة
      rows.value = data.items || data.data || []
      columns.value = data.columns || Object.keys(rows.value[0] || {}).filter(k => k !== 'id')
      total.value = data.pagination?.total_items || data.total || 0
      totalPages.value = data.pagination?.total_pages || Math.ceil(total.value / pageSize.value)
      
      // طباعة معلومات التصحيح للتحقق من البيانات
      console.log(`Fetched page ${page.value} with ${rows.value.length} items. Total: ${total.value}, Pages: ${totalPages.value}`)
    } catch (e) {
      console.error('Error fetching data:', e)
      notify(lang.value === 'ar' ? 'فشل التحميل' : 'Failed to load', 'danger')
    } finally {
      loading.value = false
    }
  }

  const getById = async (id) => {
    const { data } = await axios.get(`${BASE}/byid/${id}`, { headers: headers() })
    return data?.data || data
  }

  const addEntity = async () => {
    if (!validateForm()) return
    saving.value = true
    try {
      console.log('Sending payload:', buildPayload())
      const response = await axios.post(`${BASE}/add`, buildPayload(), { 
        headers: headers(),
        validateStatus: function (status) {
          return status < 500; // Resolve only if the status code is less than 500
        }
      })
      console.log('Response:', response)
      if (response.status === 400) {
        formError.value = lang.value === 'ar' ? 'خطأ في البيانات المرسلة' : 'Error in submitted data'
        return false
      }
      notify(lang.value === 'ar' ? 'تمت الإضافة بنجاح' : 'Added successfully', 'success')
      return true
    } catch (e) {
      console.error('API Error:', e)
      notify(lang.value === 'ar' ? 'فشلت الإضافة' : 'Failed to add', 'danger')
      return false
    } finally {
      saving.value = false
    }
  }

  const updateEntity = async () => {
    if (!validateForm()) return
    saving.value = true
    try {
      await axios.post(`${BASE}/update/${form.id}`, buildPayload(), { headers: headers() })
      notify(lang.value === 'ar' ? 'تم التحديث بنجاح' : 'Updated successfully', 'success')
      return true
    } catch (e) {
      notify(lang.value === 'ar' ? 'فشل التحديث' : 'Failed to update', 'danger')
      return false
    } finally {
      saving.value = false
    }
  }

  const save = async () => {
    const success = modal.mode === 'add' ? await addEntity() : await updateEntity()
    if (success) router.push(`/settings/list/${entity}`)
  }

  const toggleActive = async (row) => {
    try {
      await axios.put(`${BASE}/active/${row.id}`, null, { headers: headers() })
      notify(lang.value === 'ar' ? 'تم تغيير الحالة' : 'Status changed', 'success')
      fetchList(page.value)
    } catch (e) {
      notify(lang.value === 'ar' ? 'تعذر تغيير الحالة' : 'Failed to change status', 'danger')
    }
  }

  const doDelete = async () => {
    if (!confirm.row) return
    saving.value = true
    try {
      await axios.delete(`${BASE}/delete/${confirm.row.id}`, { headers: headers() })
      notify(lang.value === 'ar' ? 'تم الحذف' : 'Deleted', 'success')
      confirm.open = false
      fetchList(rows.value.length === 1 && page.value > 1 ? page.value - 1 : page.value)
    } catch (e) {
      notify(lang.value === 'ar' ? 'تعذر الحذف' : 'Failed to delete', 'danger')
    } finally {
      saving.value = false
    }
  }

  const loadCountries = async () => {
    if (entity !== 'cities') return
    try {
      const { data } = await axios.post('https://api.alawaly.tattbiqat.com/api/crm/countries/list', { page: 1, pageSize: 1000 }, { headers: headers() })
      countries.value = (data.items || data.data || []).map(c => ({
        label: lang.value === 'ar' ? (c.nameAr || c.nameEn) : (c.nameEn || c.nameAr),
        value: c.id
      }))
    } catch (e) {
      notify(lang.value === 'ar' ? 'تعذر تحميل الدول' : 'Failed to load countries', 'danger')
    }
  }

  // Initialize data without using onMounted
  const initialize = () => {
    applyLanguageAndDirection()
    fetchList(1)
    if (entity === 'cities') loadCountries()
  }
  
  // Call initialize immediately instead of using onMounted
  initialize()

  return {
    lang, loading, saving, flash, rows, columns, page, pageSize, total, totalPages, search,
    modal, form, formError, confirm, showModal, countries,
    notify, displayName, validateForm, fetchList, getById, toggleActive, doDelete, save,
    openAdd: () => { modal.open = true; modal.mode = 'add'; modal.id = null; Object.keys(form).forEach(k => form[k] = ''); form.active = true; formError.value = ''; },
    openEdit: async (id) => {
      modal.open = true; modal.mode = 'edit'; modal.id = id; formError.value = '';
      try {
        const data = await getById(id)
        Object.keys(form).forEach(k => form[k] = data[k] !== undefined ? data[k] : form[k])
      } catch (e) {
        notify(lang.value === 'ar' ? 'تعذر التحميل' : 'Failed to load', 'danger')
      }
    },
    closeModal: () => { modal.open = false; },
    confirmDelete: (row) => { confirm.row = row; confirm.open = true; },
    applyLanguageAndDirection
  }
}



