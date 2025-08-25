
<template>
  <div
    class="awaly-wrapper min-vh-100 d-flex flex-row align-items-center"
    :dir="language === 'ar' ? 'rtl' : 'ltr'"
  >
    <CContainer class="awaly-container">
      <CRow class="justify-content-center" style="height: 100vh;">

        <!-- Left Section -->
        <CCol :md="6" class="awaly-left-section">
          <div class="awaly-logo-section">
            <div class="awaly-logo">
              <img class="awaly-logo-img" :src="logoSrc" alt="ALAWALY logo" />
            </div>
            <p class="awaly-description">
              {{ language === 'ar'
                ? 'منذ القرن الخامس عشر، عندما أخذت طابعة غير معروفة مجموعة من الأحرف وخلطتها لتصنع كتاب عينة.'
                : 'Since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book.' }}
            </p>
          </div>
          <div class="awaly-arcs" aria-hidden="true">
            <span class="arc arc-lg"></span>
            <span class="arc arc-md"></span>
          </div>
        </CCol>

        <!-- Right Section -->
        <CCol :md="6" class="awaly-right-section position-relative">
          <!-- Language Switch -->
          <CButton
            class="awaly-language-toggle"
            color="outline-primary"
            size="sm"
            @click="toggleLanguage"
          >
            {{ language === 'ar' ? 'EN' : 'العربية' }}
          </CButton>

          <!-- Login Form -->
          <div class="awaly-login-form">
            <div class="awaly-form-header">
              <h1 class="awaly-form-title">
                {{ formTitle }}
              </h1>
              <p class="awaly-form-subtitle">
                {{ formSubtitle }}
              </p>
            </div>

            <!-- Normal Login -->
            <CForm v-if="!isOtpMode && !isForgotMode && !isChangePassMode" @submit.prevent="handleLogin">
              <!-- Email -->
              <div class="awaly-input-group">
                <label class="awaly-input-label">{{ t('Email') }}</label>
                <CFormInput type="email" class="awaly-form-input" v-model="email" required />
              </div>

              <!-- Password -->
              <div class="awaly-input-group" style="position: relative;">
                <label class="awaly-input-label">{{ t('Password') }}</label>
                <CFormInput :type="showPassword ? 'text' : 'password'" class="awaly-form-input" v-model="password" required />
                <button type="button" class="awaly-password-toggle" @click="togglePassword" tabindex="-1"></button>
              </div>

              <!-- Error Message -->
              <p v-if="errorMessage" class="text-danger mt-1">{{ errorMessage }}</p>

              <!-- Remember Me + Forgot -->
              <div class="awaly-checkbox-group">
                <div class="awaly-checkbox-wrapper">
                  <input type="checkbox" id="rememberMe" v-model="rememberMe" />
                  <label for="rememberMe">{{ t('Remember me') }}</label>
                </div>
                <a href="javascript:void(0)" @click="isForgotMode = true">{{ t('Forgot Password?') }}</a>
              </div>

              <!-- Submit -->
              <CButton type="submit" class="awaly-login-button" color="primary" block :disabled="loading">
                <span v-if="loading">{{ t('Loading...') }}</span>
                <span v-else>{{ t('Login') }}</span>
              </CButton>

              <!-- Switch to OTP -->
              <p class="mt-3">
                <a href="javascript:void(0)" @click="isOtpMode = true">{{ t('Login with OTP') }}</a>
              </p>
            </CForm>

            <!-- OTP Login -->
            <CForm v-if="isOtpMode" @submit.prevent="handleOtpLogin">
              <div class="awaly-input-group">
                <label class="awaly-input-label">{{ t('Email') }}</label>
                <CFormInput type="email" class="awaly-form-input" v-model="email" required />
              </div>
              <div class="awaly-input-group">
                <label class="awaly-input-label">{{ t('OTP Code') }}</label>
                <CFormInput type="text" class="awaly-form-input" v-model="otpCode" required />
              </div>
              <p v-if="errorMessage" class="text-danger mt-1">{{ errorMessage }}</p>
              <CButton type="submit" class="awaly-login-button" color="primary" block :disabled="loading">
                <span v-if="loading">{{ t('Verifying...') }}</span>
                <span v-else>{{ t('Verify') }}</span>
              </CButton>
              <p class="mt-3">
                <a href="javascript:void(0)" @click="isOtpMode = false">{{ t('Back to login') }}</a>
              </p>
            </CForm>

            <!-- Forgot Password -->
            <CForm v-if="isForgotMode" @submit.prevent="handleForgotPassword">
              <div class="awaly-input-group">
                <label class="awaly-input-label">{{ t('Email') }}</label>
                <CFormInput type="email" class="awaly-form-input" v-model="email" required />
              </div>
              <p v-if="errorMessage" class="text-danger mt-1">{{ errorMessage }}</p>
              <CButton type="submit" class="awaly-login-button" color="primary" block :disabled="loading">
                <span v-if="loading">{{ t('Sending...') }}</span>
                <span v-else>{{ t('Send OTP') }}</span>
              </CButton>
              <p class="mt-3">
                <a href="javascript:void(0)" @click="isForgotMode = false">{{ t('Back to login') }}</a>
              </p>
            </CForm>

            <!-- Change Password -->
            <CForm v-if="isChangePassMode" @submit.prevent="handleChangePassword">
              <div class="awaly-input-group">
                <label class="awaly-input-label">{{ t('Email') }}</label>
                <CFormInput type="email" class="awaly-form-input" v-model="email" required />
              </div>
              <div class="awaly-input-group">
                <label class="awaly-input-label">{{ t('OTP Code') }}</label>
                <CFormInput type="text" class="awaly-form-input" v-model="otpCode" required />
              </div>
              <div class="awaly-input-group">
                <label class="awaly-input-label">{{ t('New Password') }}</label>
                <CFormInput type="password" class="awaly-form-input" v-model="password" required />
              </div>
              <p v-if="errorMessage" class="text-danger mt-1">{{ errorMessage }}</p>
              <CButton type="submit" class="awaly-login-button" color="primary" block :disabled="loading">
                <span v-if="loading">{{ t('Changing...') }}</span>
                <span v-else>{{ t('Change Password') }}</span>
              </CButton>
              <p class="mt-3">
                <a href="javascript:void(0)" @click="isChangePassMode = false">{{ t('Back to login') }}</a>
              </p>
            </CForm>

          </div>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>

<script setup>

import '../../styles/vendors/Login.css'
import { ref, watch, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import logoImg from '@/assets/images/logo.png'

const language = ref('ar')
const email = ref('')
const password = ref('')
const otpCode = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const isOtpMode = ref(false)
const isForgotMode = ref(false)
const isChangePassMode = ref(false)
const router = useRouter()
const logoSrc = logoImg

// Function to apply language and direction
function applyLanguageAndDirection() {
  const savedLang = localStorage.getItem('lang') || 'ar'
  const savedDir = localStorage.getItem('dir') || 'rtl'

  language.value = savedLang

  // Apply direction to document
  document.documentElement.lang = savedLang
  document.documentElement.dir = savedDir

  // Update localStorage if needed
  if (!localStorage.getItem('dir')) {
    localStorage.setItem('dir', savedLang === 'ar' ? 'rtl' : 'ltr')
  }
}

onMounted(() => {
  applyLanguageAndDirection()
})

function updateDocumentLangDir(lang) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  localStorage.setItem('lang', lang)
  localStorage.setItem('dir', lang === 'ar' ? 'rtl' : 'ltr')
}

watch(language, (newLang) => {
  updateDocumentLangDir(newLang)
})

function toggleLanguage() {
  language.value = language.value === 'ar' ? 'en' : 'ar'
}
function togglePassword() {
  showPassword.value = !showPassword.value
}

function t(text) {
  const translations = {
    'Email': { ar: 'البريد الإلكتروني', en: 'Email' },
    'Password': { ar: 'كلمة المرور', en: 'Password' },
    'Remember me': { ar: 'تذكرني', en: 'Remember me' },
    'Forgot Password?': { ar: 'نسيت كلمة المرور؟', en: 'Forgot Password?' },
    'Loading...': { ar: 'جارٍ التحميل...', en: 'Loading...' },
    'Login': { ar: 'دخول', en: 'Login' },
    'Login with OTP': { ar: 'تسجيل دخول برمز التحقق', en: 'Login with OTP' },
    'OTP Code': { ar: 'رمز التحقق', en: 'OTP Code' },
    'Verifying...': { ar: 'جارٍ التحقق...', en: 'Verifying...' },
    'Verify': { ar: 'تحقق', en: 'Verify' },
    'Back to login': { ar: 'العودة لتسجيل الدخول', en: 'Back to login' },
    'Send OTP': { ar: 'إرسال رمز التحقق', en: 'Send OTP' },
    'Sending...': { ar: 'جارٍ الإرسال...', en: 'Sending...' },
    'New Password': { ar: 'كلمة المرور الجديدة', en: 'New Password' },
    'Changing...': { ar: 'جارٍ التغيير...', en: 'Changing...' },
    'Change Password': { ar: 'تغيير كلمة المرور', en: 'Change Password' },
  }
  return translations[text][language.value]
}

const formTitle = computed(() => {
  if (isOtpMode.value) return t('Login with OTP')
  if (isForgotMode.value) return t('Forgot Password?')
  if (isChangePassMode.value) return t('Change Password')
  return language.value === 'ar' ? 'مرحباً بك في نظام إدارة العملاء' : 'Welcome to our CRM.'
})

const formSubtitle = computed(() => {
  if (isOtpMode.value) return language.value === 'ar' ? 'أدخل رمز التحقق الذي وصلك على الإيميل' : 'Enter the OTP sent to your email'
  if (isForgotMode.value) return language.value === 'ar' ? 'أدخل بريدك الإلكتروني لإرسال رمز التحقق' : 'Enter your email to receive OTP'
  if (isChangePassMode.value) return language.value === 'ar' ? 'أدخل رمز التحقق وكلمة المرور الجديدة' : 'Enter OTP and your new password'
  return language.value === 'ar' ? 'سجّل الدخول لرؤية آخر التحديثات' : 'Sign In to see latest Updates.'
})

async function handleLogin() {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await axios.post('https://api.alawaly.tattbiqat.com/api/crm/user/login', {
      email: email.value,
      password: password.value
    })
    if (res.data.token) {
      localStorage.setItem('token', res.data.token)
      router.push('/dashboard')
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.message || (language.value === 'ar' ? 'حدث خطأ أثناء تسجيل الدخول' : 'Login failed')
  } finally {
    loading.value = false
  }
}

async function handleOtpLogin() {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await axios.post('https://api.alawaly.tattbiqat.com/api/crm/user/loginWithOtp', {
      email: email.value,
      otp: otpCode.value
    })
    if (res.data.token) {
      localStorage.setItem('token', res.data.token)
      router.push('/dashboard')
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.message || (language.value === 'ar' ? 'رمز التحقق غير صحيح' : 'OTP verification failed')
  } finally {
    loading.value = false
  }
}

async function handleForgotPassword() {
  loading.value = true
  errorMessage.value = ''
  try {
    await axios.post('https://api.alawaly.tattbiqat.com/api/crm/user/forgetPassword', { email: email.value })
    isForgotMode.value = false
    isChangePassMode.value = true
  } catch (error) {
    errorMessage.value = error.response?.data?.message || (language.value === 'ar' ? 'تعذر إرسال الرمز' : 'Failed to send OTP')
  } finally {
    loading.value = false
  }
}

async function handleChangePassword() {
  loading.value = true
  errorMessage.value = ''
  try {
    await axios.post('https://api.alawaly.tattbiqat.com/api/crm/user/changePassword', {
      email: email.value,
      otp: otpCode.value,
      password: password.value
    })
    isChangePassMode.value = false
  } catch (error) {
    errorMessage.value = error.response?.data?.message || (language.value === 'ar' ? 'تعذر تغيير كلمة المرور' : 'Failed to change password')
  } finally {
    loading.value = false
  }
}
</script>
