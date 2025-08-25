// import { ref, reactive, onMounted } from 'vue'
// import axios from 'axios'
// import { useLanguage } from './useLanguage'

// export function useCities() {
//   // Use language composable
//   const { lang, applyLanguageAndDirection } = useLanguage()

//   // --------- State ---------
//   const loading = ref(false)
//   const saving = ref(false)
//   const flash = reactive({ message: '', type: 'success' })

//   const rows = ref([])
//   const page = ref(1)
//   const pageSize = ref(10)
//   const total = ref(0)
//   const totalPages = ref(1)
//   const search = ref('')

//   const modal = reactive({ open: false, mode: 'add', id: null })
//   const form = reactive({ nameAr: '', nameEn: '', country_id: null, active: true })
//   const formError = ref('')
//   const confirm = reactive({ open: false, row: null })
//   const showModal = reactive({ open: false, row: {} })
//   const countries = ref([])

//   const BASE = 'https://api.alawaly.tattbiqat.com/api/crm/cities'
//   const token = localStorage.getItem('token') || '<token>'
//   const headers = (lang) => ({
//     Authorization: `Bearer ${token}`,
//     'Accept-Language': lang,
//   })

//   // --------- Helpers ---------
//   const notify = (msg, type = 'success') => {
//     flash.message = msg
//     flash.type = type
//     setTimeout(() => (flash.message = ''), 3000)
//   }

//   const indexNumber = (idx) => (page.value - 1) * pageSize.value + idx + 1

//   const displayName = (row) => {
//     if (!row) return ''
//     if (row.nameAr || row.nameEn) {
//       return lang.value === 'ar'
//         ? row.nameAr || row.nameEn
//         : row.nameEn || row.nameAr
//     }
//     return row.name || ''
//   }

//   const validateForm = () => {
//     formError.value = ''
//     if (lang.value === 'ar' && !form.nameAr) formError.value = 'الاسم بالعربية مطلوب'
//     if (lang.value === 'en' && !form.nameEn) formError.value = 'English name is required'
//     if (!form.country_id)
//       formError.value = lang.value === 'ar' ? 'اختر الدولة' : 'Please select country'
//     return !formError.value
//   }

//   const buildPayload = () => ({
//     nameAr: form.nameAr || undefined,
//     nameEn: form.nameEn || undefined,
//     country_id: form.country_id,
//     active: form.active ? 1 : 0,
//   })

//   // Pagination Helper
//   const updatePagination = (data) => {
//     if (data?.pagination) {
//       // البيانات تأتي من API بتنسيق pagination
//       total.value = data.pagination.total_items || 0
//       totalPages.value = data.pagination.total_pages || 1
//       page.value = data.pagination.current_page || 1
//       pageSize.value = data.pagination.items_per_page || 10

//       console.log('✅ Cities Pagination Updated:', {
//         total: total.value,
//         totalPages: totalPages.value,
//         currentPage: page.value,
//         pageSize: pageSize.value,
//         itemsCount: rows.value.length
//       })
//     } else {
//       // Fallback للبيانات القديمة
//       total.value =
//         data?.total ??
//         (page.value * pageSize.value +
//           (list.length < pageSize.value ? 0 : pageSize.value))
//       totalPages.value = Math.max(1, Math.ceil(total.value / pageSize.value))

//       console.log('⚠️ Cities Fallback Pagination:', {
//         total: total.value,
//         totalPages: totalPages.value,
//         currentPage: page.value,
//         pageSize: pageSize.value
//       })
//     }
//   }

//   // --------- API ---------
//   const fetchList = async (goToPage = page.value, extraParams = {}) => {
//     loading.value = true
//     try {
//       page.value = goToPage
//       const body = { page: page.value, pageSize: pageSize.value }
//       if (search.value.trim() !== '') body.search = search.value
//       if (extraParams.country_id) body.country_id = extraParams.country_id

//       const { data } = await axios.post(`${BASE}/list`, body, {
//         headers: headers(lang.value),
//       })

//       const list = data?.items || data?.data || []
//       rows.value = Array.isArray(list) ? list : []

//       // تحديث Pagination
//       updatePagination(data)
//     } catch (e) {
//       console.error('Cities API Error:', e)
//       notify(lang.value === 'ar' ? 'فشل تحميل القائمة' : 'Failed to load list', 'danger')
//     } finally {
//       loading.value = false
//     }
//   }

//   const getById = async (id) => {
//     const { data } = await axios.get(`${BASE}/byid/${id}`, {
//       headers: headers(lang.value),
//     })
//     return data?.data || data
//   }

//   const addCity = async () => {
//     if (!validateForm()) return
//     saving.value = true
//     try {
//       await axios.post(`${BASE}/add`, buildPayload(), {
//         headers: headers(lang.value),
//       })
//       notify(lang.value === 'ar' ? 'تمت الإضافة بنجاح' : 'Added successfully', 'success')
//       closeModal()
//       fetchList(1)
//     } catch (e) {
//       notify(lang.value === 'ar' ? 'فشلت عملية الإضافة' : 'Failed to add', 'danger')
//     } finally {
//       saving.value = false
//     }
//   }

//   const updateCity = async () => {
//     if (!validateForm()) return
//     saving.value = true
//     try {
//       await axios.post(`${BASE}/update/${modal.id}`, buildPayload(), {
//         headers: headers(lang.value),
//       })
//       notify(lang.value === 'ar' ? 'تم التحديث بنجاح' : 'Updated successfully', 'success')
//       closeModal()
//       fetchList(page.value)
//     } catch (e) {
//       notify(lang.value === 'ar' ? 'فشلت عملية التحديث' : 'Failed to update', 'danger')
//     } finally {
//       saving.value = false
//     }
//   }

//   const toggleActive = async (row) => {
//     try {
//       await axios.put(`${BASE}/active/${row.id}`, null, {
//         headers: headers(lang.value),
//       })
//       notify(lang.value === 'ar' ? 'تم تغيير الحالة' : 'Status changed', 'success')
//       fetchList(page.value)
//     } catch (e) {
//       notify(lang.value === 'ar' ? 'تعذر تغيير الحالة' : 'Failed to change status', 'danger')
//     }
//   }

//   const doDelete = async () => {
//     if (!confirm.row) return
//     saving.value = true
//     try {
//       await axios.delete(`${BASE}/delete/${confirm.row.id}`, {
//         headers: headers(lang.value),
//       })
//       notify(lang.value === 'ar' ? 'تم الحذف' : 'Deleted', 'success')
//       confirm.open = false
//       fetchList(rows.value.length === 1 && page.value > 1 ? page.value - 1 : page.value)
//     } catch (e) {
//       notify(lang.value === 'ar' ? 'تعذر الحذف' : 'Failed to delete', 'danger')
//     } finally {
//       saving.value = false
//     }
//   }

//   // --------- UI actions ---------
//   const resetForm = () => {
//     form.nameAr = ''
//     form.nameEn = ''
//     form.country_id = null
//     form.active = true
//     formError.value = ''
//   }

//   const openAdd = () => {
//     modal.open = true
//     modal.mode = 'add'
//     modal.id = null
//     resetForm()
//   }

//   const openEdit = async (id) => {
//     modal.open = true
//     modal.mode = 'edit'
//     modal.id = id
//     formError.value = ''
//     try {
//       const data = await getById(id)
//       form.nameAr = data.nameAr || ''
//       form.nameEn = data.nameEn || ''
//       form.country_id = data.country_id
//       form.active = !!data.active
//     } catch (e) {
//       notify(lang.value === 'ar' ? 'تعذر تحميل بيانات المدينة' : 'Failed to load city', 'danger')
//       closeModal()
//     }
//   }

//   const save = () => (modal.mode === 'add' ? addCity() : updateCity())

//   const closeModal = () => {
//     modal.open = false
//   }

//   const confirmDelete = (row) => {
//     confirm.row = row
//     confirm.open = true
//   }

//   const openShow = async (id) => {
//     try {
//       showModal.row = await getById(id)
//       showModal.open = true
//     } catch (e) {
//       notify(lang.value === 'ar' ? 'تعذر تحميل بيانات المدينة' : 'Failed to load city', 'danger')
//     }
//   }

//   // --------- Load countries ---------
//   const loadCountries = async () => {
//     try {
//       const { data } = await axios.post(
//         'https://api.alawaly.tattbiqat.com/api/crm/countries/list',
//         { page: 1, pageSize: 1000 },
//         { headers: headers(lang.value) }
//       )
//       const list = data?.items || data?.data || []
//       countries.value = list.map((c) => ({
//         label:
//           lang.value === 'ar'
//             ? c.nameAr || c.name || c.nameEn
//             : c.nameEn || c.name || c.nameAr,
//         value: c.id,
//       }))
//     } catch (e) {
//       notify(lang.value === 'ar' ? 'تعذر تحميل الدول' : 'Failed to load countries', 'danger')
//     }
//   }

//   // --------- Init ---------
//   onMounted(() => {
//     applyLanguageAndDirection()
//     fetchList(1)
//     loadCountries()
//   })

//   // --------- Return ---------
//   return {
//     lang,
//     loading,
//     saving,
//     flash,
//     rows,
//     page,
//     pageSize,
//     total,
//     totalPages,
//     search,
//     modal,
//     form,
//     formError,
//     confirm,
//     showModal,
//     countries,
//     notify,
//     indexNumber,
//     displayName,
//     validateForm,
//     buildPayload,
//     fetchList,
//     getById,
//     addCity,
//     updateCity,
//     toggleActive,
//     doDelete,
//     resetForm,
//     openAdd,
//     openEdit,
//     save,
//     closeModal,
//     confirmDelete,
//     openShow,
//     loadCountries,
//     applyLanguageAndDirection,
//     updatePagination,
//   }
// }
