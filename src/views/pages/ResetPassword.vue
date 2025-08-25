<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useRouter, useRoute } from 'vue-router'

const email = ref('')
const otp = ref('')
const password = ref('')
const loading = ref(false)
const message = ref('')
const errorMessage = ref('')
const router = useRouter()
const route = useRoute()

email.value = route.query.email || ''

async function resetPassword() {
  loading.value = true
  message.value = ''
  errorMessage.value = ''

  try {
    await axios.post('http://127.0.0.1:8000/api/crm/user/changePassword', {
      email: email.value,
      otp: otp.value,
      password: password.value
    })
    message.value = 'تم تغيير كلمة المرور بنجاح'
    setTimeout(() => {
      router.push('/login')
    }, 1500)
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'حدث خطأ أثناء التغيير'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <CContainer class="mt-5">
    <h2>إعادة تعيين كلمة المرور</h2>
    <CForm @submit.prevent="resetPassword">
      <CFormInput
        type="text"
        placeholder="أدخل كود OTP"
        v-model="otp"
        required
      />
      <CFormInput
        type="password"
        placeholder="أدخل كلمة المرور الجديدة"
        v-model="password"
        required
        class="mt-2"
      />
      <CButton type="submit" color="primary" class="mt-3" :disabled="loading">
        {{ loading ? 'جاري التغيير...' : 'تغيير كلمة المرور' }}
      </CButton>
    </CForm>
    <p v-if="message" class="text-success mt-2">{{ message }}</p>
    <p v-if="errorMessage" class="text-danger mt-2">{{ errorMessage }}</p>
  </CContainer>
</template>
