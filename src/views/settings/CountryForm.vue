<template>
  <div class="country-form-page p-4 max-w-2xl mx-auto" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
    <h2 class="mb-4 text-xl font-bold">{{ isEdit ? config.editModalTitle : config.addModalTitle }}</h2>
    <CAlert v-if="formError" color="danger" class="mb-4 rounded-lg shadow-sm">{{ formError }}</CAlert>
    <CRow class="g-4">
      <CCol v-for="field in config.fields" :key="field.key" :md="field.col || 6">
        <CFormLabel class="font-medium">{{ field.label }}</CFormLabel>
        <CFormInput
          v-if="field.type === 'text' || field.type === 'number'"
          v-model="form[field.key]"
          :type="field.type"
          :placeholder="field.placeholder"
          class="rounded-lg shadow-sm"
        />
        <CFormSelect
          v-else-if="field.type === 'select'"
          v-model="form[field.key]"
          class="rounded-lg shadow-sm"
        >
          <option value="">{{ lang === 'ar' ? 'اختر...' : 'Select...' }}</option>
          <option v-for="option in field.options" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </CFormSelect>
        <CFormCheck
          v-else-if="field.type === 'checkbox'"
          v-model="form[field.key]"
          :label="field.label"
          class="font-medium"
        />
      </CCol>
    </CRow>
    <div class="mt-4 flex gap-2">
      <CButton color="secondary" variant="outline" @click="goBack" class="px-4 py-2 rounded-lg">
        {{ lang === 'ar' ? 'إلغاء' : 'Cancel' }}
      </CButton>
      <CButton color="primary" :disabled="saving" @click="save" class="px-4 py-2 rounded-lg ms-2">
        {{ saving ? (lang === 'ar' ? 'جارٍ الحفظ...' : 'Saving...') : (lang === 'ar' ? 'حفظ' : 'Save') }}
      </CButton>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CRow, CCol, CButton, CFormLabel, CFormInput, CFormSelect, CFormCheck, CAlert } from '@coreui/vue'
import { useEntity } from '@/composables/useEntity'

const route = useRoute()
const router = useRouter()
const entity = computed(() => route.params.entity || route.path.split('/').pop())
const isEdit = computed(() => {
  console.log('route.params:', route.params) // Debug: Log route params
  console.log('isEdit:', !!route.params.id) // Debug: Log isEdit value
  return !!route.params.id
})

const {
  lang, saving, form, formError, save, applyLanguageAndDirection, openAdd, openEdit, countries
} = useEntity(entity.value)

const config = computed(() => {
  if (entity.value === 'countries') {
    return {
      addModalTitle: lang.value === 'ar' ? 'إضافة دولة' : 'Add Country',
      editModalTitle: lang.value === 'ar' ? 'تعديل دولة' : 'Edit Country',
      redirect: '/settings/list/countries',
      fields: [
        { key: 'nameAr', label: lang.value === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالعربية' : 'Arabic name' },
        { key: 'nameEn', label: lang.value === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالإنجليزية' : 'English name' },
        { key: 'shortcut', label: lang.value === 'ar' ? 'الكود المختصر' : 'Shortcut', type: 'text', placeholder: 'SA' },
        { key: 'phoneCode', label: lang.value === 'ar' ? 'كود الهاتف' : 'Phone Code', type: 'text', placeholder: '+966' },
        { key: 'timezone', label: lang.value === 'ar' ? 'المنطقة الزمنية' : 'Timezone', type: 'number', placeholder: '3' },
        { key: 'currencyAr', label: lang.value === 'ar' ? 'العملة (قصير) بالعربية' : 'Currency (short) AR', type: 'text', placeholder: 'ريال' },
        { key: 'currencyEn', label: lang.value === 'ar' ? 'العملة (قصير) بالإنجليزية' : 'Currency (short) EN', type: 'text', placeholder: 'Riyal' },
        { key: 'currencyLongAr', label: lang.value === 'ar' ? 'العملة (طويل) بالعربية' : 'Currency (long) AR', type: 'text', placeholder: 'ريال سعودي' },
        { key: 'currencyLongEn', label: lang.value === 'ar' ? 'العملة (طويل) بالإنجليزية' : 'Currency (long) EN', type: 'text', placeholder: 'Saudi Riyal' },
        { key: 'decimalCount', label: lang.value === 'ar' ? 'عدد الكسور العشرية' : 'Decimal Count', type: 'number', placeholder: '2' },
        { key: 'active', label: lang.value === 'ar' ? 'مفعل' : 'Active', type: 'checkbox' },
      ],
    }
  } else if (entity.value === 'cities') {
    return {
      addModalTitle: lang.value === 'ar' ? 'إضافة مدينة' : 'Add City',
      editModalTitle: lang.value === 'ar' ? 'تعديل مدينة' : 'Edit City',
      redirect: '/settings/list/cities',
      fields: [
        { key: 'nameAr', label: lang.value === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالعربية' : 'Arabic name' },
        { key: 'nameEn', label: lang.value === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالإنجليزية' : 'English name' },
        { key: 'country_id', label: lang.value === 'ar' ? 'الدولة' : 'Country', type: 'select', options: countries.value },
        { key: 'active', label: lang.value === 'ar' ? 'مفعل' : 'Active', type: 'checkbox' },
      ],
    }
  } else if (entity.value === 'rules_achievement') {
    return {
      addModalTitle: lang.value === 'ar' ? 'إضافة قاعدة إنجاز' : 'Add Achievement Rule',
      editModalTitle: lang.value === 'ar' ? 'تعديل قاعدة إنجاز' : 'Edit Achievement Rule',
      redirect: '/settings/list/rules_achievement',
      fields: [
        { key: 'nameAr', label: lang.value === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالعربية' : 'Arabic name' },
        { key: 'nameEn', label: lang.value === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالإنجليزية' : 'English name' },
        { key: 'active', label: lang.value === 'ar' ? 'مفعل' : 'Active', type: 'checkbox' },
      ],
    }
  } else if (entity.value === 'pages') {
    return {
      addModalTitle: lang.value === 'ar' ? 'إضافة صفحة' : 'Add Page',
      editModalTitle: lang.value === 'ar' ? 'تعديل صفحة' : 'Edit Page',
      redirect: '/settings/list/pages',
      fields: [
        { key: 'nameAr', label: lang.value === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالعربية' : 'Arabic name' },
        { key: 'nameEn', label: lang.value === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالإنجليزية' : 'English name' },
        { key: 'active', label: lang.value === 'ar' ? 'مفعل' : 'Active', type: 'checkbox' },
      ],
    }
  } else if (entity.value === 'company-settings') {
    return {
      addModalTitle: lang.value === 'ar' ? 'إضافة إعدادات الشركة' : 'Add Company Settings',
      editModalTitle: lang.value === 'ar' ? 'تعديل إعدادات الشركة' : 'Edit Company Settings',
      redirect: '/settings/list/company-settings',
      fields: [
        { key: 'nameAr', label: lang.value === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالعربية' : 'Arabic name' },
        { key: 'nameEn', label: lang.value === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالإنجليزية' : 'English name' },
        { key: 'active', label: lang.value === 'ar' ? 'مفعل' : 'Active', type: 'checkbox' },
      ],
    }
  } else if (entity.value === 'banners') {
    return {
      addModalTitle: lang.value === 'ar' ? 'إضافة بانر' : 'Add Banner',
      editModalTitle: lang.value === 'ar' ? 'تعديل بانر' : 'Edit Banner',
      redirect: '/settings/list/banners',
      fields: [
        { key: 'nameAr', label: lang.value === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالعربية' : 'Arabic name' },
        { key: 'nameEn', label: lang.value === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالإنجليزية' : 'English name' },
        { key: 'active', label: lang.value === 'ar' ? 'مفعل' : 'Active', type: 'checkbox' },
      ],
    }
  } else if (entity.value === 'banks') {
    return {
      addModalTitle: lang.value === 'ar' ? 'إضافة بنك' : 'Add Bank',
      editModalTitle: lang.value === 'ar' ? 'تعديل بنك' : 'Edit Bank',
      redirect: '/settings/list/banks',
      fields: [
        { key: 'nameAr', label: lang.value === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالعربية' : 'Arabic name' },
        { key: 'nameEn', label: lang.value === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالإنجليزية' : 'English name' },
        { key: 'active', label: lang.value === 'ar' ? 'مفعل' : 'Active', type: 'checkbox' },
      ],
    }
  } else if (entity.value === 'news') {
    return {
      addModalTitle: lang.value === 'ar' ? 'إضافة خبر' : 'Add News',
      editModalTitle: lang.value === 'ar' ? 'تعديل خبر' : 'Edit News',
      redirect: '/settings/list/news',
      fields: [
        { key: 'nameAr', label: lang.value === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالعربية' : 'Arabic name' },
        { key: 'nameEn', label: lang.value === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)', type: 'text', placeholder: lang.value === 'ar' ? 'أدخل الاسم بالإنجليزية' : 'English name' },
        { key: 'active', label: lang.value === 'ar' ? 'مفعل' : 'Active', type: 'checkbox' },
      ],
    }
  }
  return {}
})

function goBack() {
  router.push(config.value.redirect)
}

onMounted(() => {
  console.log('Mounted: entity=', entity.value, 'isEdit=', isEdit.value) // Debug: Log on mount
  applyLanguageAndDirection()
  if (isEdit.value) {
    console.log('Calling openEdit with id:', route.params.id) // Debug: Confirm edit mode
    openEdit(route.params.id)
  } else {
    console.log('Calling openAdd') // Debug: Confirm add mode
    openAdd()
  }
})
</script>

<style scoped>
.country-form-page {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(16,24,40,0.08);
  padding: 24px;
}
</style>
