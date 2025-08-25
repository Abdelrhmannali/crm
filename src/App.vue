<script setup>
import { onBeforeMount, onMounted } from 'vue'
import { useColorModes } from '@coreui/vue'
import { useThemeStore } from '@/stores/theme.js'

const { isColorModeSet, setColorMode } = useColorModes(
  'coreui-free-vue-admin-template-theme',
)
const currentTheme = useThemeStore()

// Function to apply language and direction
function applyLanguageAndDirection() {
  const savedLang = localStorage.getItem('lang') || 'ar'
  const savedDir = localStorage.getItem('dir') || 'rtl'

  // Apply to document
  document.documentElement.lang = savedLang
  document.documentElement.dir = savedDir

  // Update localStorage if needed
  if (!localStorage.getItem('dir')) {
    localStorage.setItem('dir', savedLang === 'ar' ? 'rtl' : 'ltr')
  }
}

onBeforeMount(() => {
  const urlParams = new URLSearchParams(window.location.href.split('?')[1])
  let theme = urlParams.get('theme')

  if (theme !== null && theme.match(/^[A-Za-z0-9\s]+/)) {
    theme = theme.match(/^[A-Za-z0-9\s]+/)[0]
  }

  if (theme) {
    setColorMode(theme)
    return
  }

  if (isColorModeSet()) {
    return
  }

  setColorMode(currentTheme.theme)
})

onMounted(() => {
  applyLanguageAndDirection()
})
</script>

<template>
  <router-view />
</template>

<style lang="scss">
// Import Main styles for this application
@use 'styles/style';
// We use those styles to show code examples, you should remove them in your application.
@use 'styles/examples';
</style>
