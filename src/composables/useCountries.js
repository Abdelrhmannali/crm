// import { ref, reactive, onMounted } from 'vue'
// import axios from 'axios'
// import { useLanguage } from './useLanguage'

// export function useCountries() {
//   // Use language composable
//   const { lang, applyLanguageAndDirection } = useLanguage()

//   // State
//   const loading = ref(false)
//   const saving = ref(false)
//   const flash = reactive({ message: '', type: 'success' })

//   // table/list
//   const rows = ref([])
//    const columns = ref([])
//   const page = ref(1)
//   const pageSize = ref(10)
//   const total = ref(0)
//   const totalPages = ref(1)
//   const search = ref('')

//   // modal/form
//   const modal = reactive({ open: false, mode: 'add', id: null })
//   const form = reactive({
//     nameAr: '',
//     nameEn: '',
//     active: true,
//     shortcut: '',
//     phoneCode: '',
//     timezone: 3,
//     currencyAr: '',
//     currencyEn: '',
//     currencyLongAr: '',
//     currencyLongEn: '',
//     decimalCount: 2

//   })
//   const formError = ref('')

//   // delete confirm
//   const confirm = reactive({ open: false, row: null })
//   // show modal
//   const showModal = reactive({ open: false, row: {} })

//   // API config
//   const BASE = 'https://api.alawaly.tattbiqat.com/api/crm/countries'
//   const token = localStorage.getItem('token') || '<token>'
//   const headers = (lang) => ({
//     Authorization: `Bearer ${token}`,
//     'Accept-Language': lang,
//   })

//   // Helpers
//   const notify = (msg, type='success') => {
//     flash.message = msg
//     flash.type = type
//     setTimeout(() => (flash.message=''), 3000)
//   }

//   const indexNumber = (idx) => (page.value - 1) * pageSize.value + idx + 1

//   const displayName = (row) => {
//     if (!row) return ''
//     return lang.value === 'ar' ? (row.nameAr || row.name || row.nameEn) : (row.nameEn || row.name || row.nameAr)
//   }

//   const validateForm = () => {
//     formError.value = ''
//     if (lang.value === 'ar' && !form.nameAr) {
//       formError.value = 'الاسم بالعربية مطلوب (Accept-Language: ar)'
//     }
//     if (lang.value === 'en' && !form.nameEn) {
//       formError.value = 'English name is required (Accept-Language: en)'
//     }
//     return !formError.value
//   }

//   const buildPayload = () => ({
//     nameAr: form.nameAr || undefined,
//     nameEn: form.nameEn || undefined,
//     active: form.active ? 1 : 0,
//     shortcut: form.shortcut || undefined,
//     phoneCode: form.phoneCode || undefined,
//     timezone: form.timezone ?? undefined,
//     currencyAr: form.currencyAr || undefined,
//     currencyEn: form.currencyEn || undefined,
//     currencyLongAr: form.currencyLongAr || undefined,
//     currencyLongEn: form.currencyLongEn || undefined,
//     decimalCount: form.decimalCount ?? undefined,
//   })

//   // Pagination Helper
//   const updatePagination = (data) => {
//     if (data?.pagination) {
//       // البيانات تأتي من API بتنسيق pagination
//       total.value = data.pagination.total_items || 0
//       totalPages.value = data.pagination.total_pages || 1
//       page.value = data.pagination.current_page || 1
//       pageSize.value = data.pagination.items_per_page || 10

//       console.log('✅ Pagination Updated:', {
//         total: total.value,
//         totalPages: totalPages.value,
//         currentPage: page.value,
//         pageSize: pageSize.value,
//         itemsCount: rows.value.length
//       })
//     } else {
//       // Fallback للبيانات القديمة
//       total.value = data?.total ?? 0
//       totalPages.value = data?.total_pages ?? Math.max(1, Math.ceil(total.value / pageSize.value))

//       console.log('⚠️ Fallback Pagination:', {
//         total: total.value,
//         totalPages: totalPages.value,
//         currentPage: page.value,
//         pageSize: pageSize.value
//       })
//     }
//   }

//   // API
// const fetchList = async (goToPage = page.value) => {
//   loading.value = true
//   try {
//     page.value = goToPage
//     const body = { page: page.value, pageSize: pageSize.value }
//     if (search.value && String(search.value).trim() !== '') body.search = search.value

//     const { data } = await axios.post(`${BASE}/list`, body, { headers: headers(lang.value) })

//     // 👇 الأعمدة: يفضل ناخدها من API لو راجع columns
//     if (Array.isArray(data?.columns)) {
//       columns.value = data.columns
//     } else {
//       // 👇 fallback: نبني الأعمدة من أول عنصر في الداتا
//       const first = (data?.items || data?.data || [])[0] || {}
//       columns.value = Object.keys(first).filter(key => key !== 'id')
//     }

//     // 👇 البيانات
//     rows.value = Array.isArray(data?.items) ? data.items : (data?.data || [])

//     // 👇 إجمالي الصفحات
//     updatePagination(data)
//   } catch (e) {
//     console.error('API Error:', e)
//     notify(lang.value === 'ar' ? 'فشل تحميل القائمة' : 'Failed to load list', 'danger')
//   } finally {
//     loading.value = false
//   }
// }

//   const getById = async (id) => {
//     const { data } = await axios.get(`${BASE}/byid/${id}`, { headers: headers(lang.value) })
//     return data?.data || data
//   }

//   const addCountry = async () => {
//     if (!validateForm()) return
//     saving.value = true
//     try {
//       await axios.post(`${BASE}/add`, buildPayload(), { headers: headers(lang.value) })
//       notify(lang.value==='ar' ? 'تمت الإضافة بنجاح' : 'Added successfully', 'success')
//       closeModal()
//       fetchList(1)
//     } catch (e) {
//       notify(lang.value==='ar' ? 'فشلت عملية الإضافة' : 'Failed to add', 'danger')
//     } finally {
//       saving.value = false
//     }
//   }

//   const updateCountry = async () => {
//     if (!validateForm()) return
//     saving.value = true
//     try {
//       await axios.post(`${BASE}/update/${modal.id}`, buildPayload(), { headers: headers(lang.value) })
//       notify(lang.value==='ar' ? 'تم التحديث بنجاح' : 'Updated successfully', 'success')
//       closeModal()
//       fetchList(page.value)
//     } catch (e) {
//       notify(lang.value==='ar' ? 'فشلت عملية التحديث' : 'Failed to update', 'danger')
//     } finally {
//       saving.value = false
//     }
//   }

// function toggleActive(row) {
//   row.active = !row.active; // تغيّر القيمة مباشرة في الجدول
//   // لو تريد حفظ التغيير على السيرفر:
//   const token = localStorage.getItem('token') || '<token>';
//   axios.put(`https://api.alawaly.tattbiqat.com/api/crm/countries/active/${row.id}`,
//     { active: row.active },
//     { headers: { Authorization: `Bearer ${token}`, 'Accept-Language': lang.value } }
//   ).catch(err => {
//     // إذا حصل خطأ، رجّع القيمة القديمة
//     row.active = !row.active;
//     console.error(err);
//   });
// }


//   const doDelete = async () => {
//     if (!confirm.row) return
//     saving.value = true
//     try {
//       await axios.delete(`${BASE}/delete/${confirm.row.id}`, { headers: headers(lang.value) })
//       notify(lang.value==='ar' ? 'تم الحذف' : 'Deleted', 'success')
//       confirm.open = false
//       fetchList(rows.value.length === 1 && page.value > 1 ? page.value - 1 : page.value)
//     } catch (e) {
//       notify(lang.value==='ar' ? 'تعذر الحذف' : 'Failed to delete', 'danger')
//     } finally {
//       saving.value = false
//     }
//   }

//   // UI actions
//   const resetForm = () => {
//     form.nameAr = ''
//     form.nameEn = ''
//     form.active = true
//     form.shortcut = ''
//     form.phoneCode = ''
//     form.timezone = 3
//     form.currencyAr = ''
//     form.currencyEn = ''
//     form.currencyLongAr = ''
//     form.currencyLongEn = ''
//     form.decimalCount = 2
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
//       form.nameAr = data?.nameAr ?? data?.name_ar ?? ''
//       form.nameEn = data?.nameEn ?? data?.name_en ?? ''
//       form.active = !!(data?.active ?? true)
//       form.shortcut = data?.shortcut ?? ''
//       form.phoneCode = data?.phoneCode ?? data?.phone_code ?? ''
//       form.timezone = data?.timezone ?? 3
//       form.currencyAr = data?.currencyAr ?? ''
//       form.currencyEn = data?.currencyEn ?? ''
//       form.currencyLongAr = data?.currencyLongAr ?? ''
//       form.currencyLongEn = data?.currencyLongEn ?? ''
//       form.decimalCount = data?.decimalCount ?? 2
//     } catch (e) {
//       notify(lang.value==='ar' ? 'تعذر جلب البيانات' : 'Failed to fetch record', 'danger')
//       closeModal()
//     }
//   }
//   const closeModal = () => {
//     modal.open = false
//   }
//   const save = async () => {
//     if (modal.mode === 'add') return addCountry()
//     if (modal.mode === 'edit') return updateCountry()
//   }
//   const confirmDelete = (row) => {
//     confirm.open = true
//     confirm.row = row
//   }
//   const openShow = async (id) => {
//     try {
//       showModal.row = await getById(id)
//       showModal.open = true
//     } catch (e) {
//       notify(lang.value==='ar' ? 'تعذر جلب البيانات' : 'Failed to fetch record', 'danger')
//     }
//   }
//   const reloadAll = () => {
//     applyLanguageAndDirection()
//     fetchList(1)
//   }

//   // Init
//   onMounted(() => {
//     reloadAll()
//   })

//   return {
//     lang, loading, saving, flash,
//     rows ,columns, page, pageSize, total, totalPages, search,
//     modal, form, formError, confirm, showModal,
//     notify, indexNumber, displayName, validateForm, buildPayload,
//     fetchList, getById, addCountry, updateCountry, toggleActive, doDelete,
//     resetForm, openAdd, openEdit, save, closeModal, confirmDelete, openShow, reloadAll,
//     applyLanguageAndDirection, updatePagination
//   }
// }
