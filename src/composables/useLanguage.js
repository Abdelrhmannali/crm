import { ref, onMounted } from 'vue'

export function useLanguage() {
  const lang = ref(localStorage.getItem('lang') || 'ar')
  const dir = ref(localStorage.getItem('dir') || 'rtl')

  // Apply language and direction to document
  const applyLanguageAndDirection = () => {
    const savedLang = localStorage.getItem('lang') || 'ar'
    const savedDir = localStorage.getItem('dir') || 'rtl'

    lang.value = savedLang
    dir.value = savedDir

    // Apply to document
    document.documentElement.lang = savedLang
    document.documentElement.dir = savedDir

    // Update localStorage if needed
    if (!localStorage.getItem('dir')) {
      localStorage.setItem('dir', savedLang === 'ar' ? 'rtl' : 'ltr')
    }
  }

  // Change language
  const changeLanguage = (newLang) => {
    lang.value = newLang
    dir.value = newLang === 'ar' ? 'rtl' : 'ltr'

    // Save to localStorage
    localStorage.setItem('lang', newLang)
    localStorage.setItem('dir', dir.value)

    // Apply to document
    document.documentElement.lang = newLang
    document.documentElement.dir = dir.value
  }

  // Toggle between Arabic and English
  const toggleLanguage = () => {
    const newLang = lang.value === 'ar' ? 'en' : 'ar'
    changeLanguage(newLang)
  }

  // Get current language
  const getCurrentLang = () => lang.value

  // Get current direction
  const getCurrentDir = () => dir.value

  // Check if current language is Arabic
  const isArabic = () => lang.value === 'ar'

  // Check if current language is English
  const isEnglish = () => lang.value === 'en'

  // Initialize immediately instead of using onMounted
  applyLanguageAndDirection()

  return {
    lang,
    dir,
    applyLanguageAndDirection,
    changeLanguage,
    toggleLanguage,
    getCurrentLang,
    getCurrentDir,
    isArabic,
    isEnglish
  }
}
