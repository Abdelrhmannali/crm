# إعداد وإدارة اللغة والاتجاه (Language & Direction Setup)

## نظرة عامة
تم تحديث النظام ليدعم اللغة العربية والإنجليزية مع الاتجاهات المناسبة (RTL/LTR) بشكل كامل. النظام يحفظ إعدادات اللغة والاتجاه في localStorage ويطبقها تلقائياً عند التحميل.

## الملفات المحدثة

### 1. `src/composables/useLanguage.js` (جديد)
ملف مشترك لإدارة اللغة والاتجاه:
```javascript
import { useLanguage } from '@/composables/useLanguage'

const { 
  lang, 
  dir, 
  applyLanguageAndDirection, 
  changeLanguage, 
  toggleLanguage 
} = useLanguage()
```

### 2. `src/composables/useCountries.js`
تم تحديثه لاستخدام `useLanguage` المشترك.

### 3. `src/composables/useCities.js`
تم تحديثه لاستخدام `useLanguage` المشترك.

### 4. `src/views/settings/Countries.vue`
تم إضافة `:dir="lang === 'ar' ? 'rtl' : 'ltr'"` للقالب.

### 5. `src/views/settings/Cities.vue`
تم إضافة `:dir="lang === 'ar' ? 'rtl' : 'ltr'"` للقالب.

### 6. `src/views/pages/Login.vue`
تم تحديثه ليدعم حفظ واسترجاع اللغة والاتجاه.

### 7. `src/App.vue`
تم إضافة تطبيق اللغة والاتجاه عند بدء التطبيق.

### 8. `src/main.js`
تم إضافة تطبيق اللغة والاتجاه قبل تحميل التطبيق.

### 9. `src/styles/direction.css` (جديد)
ملف CSS لإدارة الاتجاهات RTL/LTR.

### 10. `src/styles/style.scss`
تم إضافة استيراد ملف الاتجاهات.

## كيفية الاستخدام

### في المكونات (Components)
```vue
<template>
  <div :dir="lang === 'ar' ? 'rtl' : 'ltr'">
    <!-- محتوى المكون -->
  </div>
</template>

<script setup>
import { useLanguage } from '@/composables/useLanguage'

const { lang, dir, toggleLanguage } = useLanguage()
</script>
```

### في Composables
```javascript
import { useLanguage } from '@/composables/useLanguage'

export function useMyComposable() {
  const { lang, applyLanguageAndDirection } = useLanguage()
  
  // استخدام اللغة
  const message = lang.value === 'ar' ? 'رسالة عربية' : 'English message'
  
  // تطبيق اللغة والاتجاه
  onMounted(() => {
    applyLanguageAndDirection()
  })
  
  return { lang, message }
}
```

## الميزات

### 1. حفظ تلقائي
- يتم حفظ اللغة والاتجاه في localStorage
- يتم استرجاعهما تلقائياً عند التحميل

### 2. تطبيق فوري
- يتم تطبيق اللغة والاتجاه فور تحميل الصفحة
- لا حاجة لـ refresh إضافي

### 3. دعم كامل للـ RTL
- جميع العناصر تدعم الاتجاه من اليمين لليسار
- CSS مخصص للـ RTL

### 4. سهولة الاستخدام
- API بسيط وواضح
- يمكن استخدامه في أي مكان في التطبيق

## الدوال المتاحة

### `applyLanguageAndDirection()`
تطبق اللغة والاتجاه المحفوظين.

### `changeLanguage(newLang)`
تغير اللغة إلى اللغة المحددة.

### `toggleLanguage()`
تتبدل بين العربية والإنجليزية.

### `getCurrentLang()`
تُرجع اللغة الحالية.

### `getCurrentDir()`
تُرجع الاتجاه الحالي.

### `isArabic()`
تتحقق إذا كانت اللغة عربية.

### `isEnglish()`
تتحقق إذا كانت اللغة إنجليزية.

## أمثلة

### تغيير اللغة
```javascript
const { changeLanguage } = useLanguage()

// تغيير إلى العربية
changeLanguage('ar')

// تغيير إلى الإنجليزية
changeLanguage('en')
```

### التبديل بين اللغات
```javascript
const { toggleLanguage } = useLanguage()

// تبديل اللغة
toggleLanguage()
```

### التحقق من اللغة
```javascript
const { isArabic, isEnglish } = useLanguage()

if (isArabic()) {
  console.log('اللغة الحالية: العربية')
} else if (isEnglish()) {
  console.log('Current language: English')
}
```

## ملاحظات مهمة

1. **اللغة الافتراضية**: العربية (ar)
2. **الاتجاه الافتراضي**: RTL
3. **التخزين**: localStorage
4. **التطبيق**: تلقائي عند التحميل

## استكشاف الأخطاء

### المشكلة: اللغة لا تتغير
**الحل**: تأكد من استدعاء `applyLanguageAndDirection()` في `onMounted`

### المشكلة: الاتجاه لا يتطبق
**الحل**: تأكد من إضافة `:dir="lang === 'ar' ? 'rtl' : 'ltr'"` في القالب

### المشكلة: CSS لا يعمل
**الحل**: تأكد من استيراد `direction.css` في `style.scss`

## التطوير المستقبلي

- دعم لغات إضافية
- خيارات تخصيص أكثر
- دعم أفضل للطباعة
- تحسينات في الأداء
