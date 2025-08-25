<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'

const email = ref('')
const loading = ref(false)
const message = ref('')
const errorMessage = ref('')
const router = useRouter()

async function sendOtp() {
  loading.value = true
  message.value = ''
  errorMessage.value = ''

  try {
    await axios.post('https://api.alawaly.tattbiqat.com/api/crm/user/forgetPassword', {
      email: email.value
    })
    message.value = 'تم إرسال كود OTP إلى بريدك الإلكتروني'
    setTimeout(() => {
      router.push({ name: 'ResetPassword', query: { email: email.value } })
    }, 1500)
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'حدث خطأ أثناء الإرسال'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <CContainer class="mt-5">
    <h2>نسيت كلمة المرور</h2>
    <CForm @submit.prevent="sendOtp">
      <CFormInput
        type="email"
        placeholder="أدخل بريدك الإلكتروني"
        v-model="email"
        required
      />
      <CButton type="submit" color="primary" class="mt-3" :disabled="loading">
        {{ loading ? 'جاري الإرسال...' : 'إرسال الكود' }}
      </CButton>
    </CForm>
    <p v-if="message" class="text-success mt-2">{{ message }}</p>
    <p v-if="errorMessage" class="text-danger mt-2">{{ errorMessage }}</p>
  </CContainer>
</template>
