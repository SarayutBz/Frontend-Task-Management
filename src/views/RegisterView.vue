<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth   = useAuthStore()

const name     = ref('')
const email    = ref('')
const password = ref('')
const error    = ref('')
const loading  = ref(false)

async function handleRegister() {
  if (!name.value || !email.value || !password.value) {
    error.value = 'กรุณากรอกข้อมูลให้ครบ'
    return
  }
  try {
    loading.value = true
    error.value   = ''
    await auth.register(email.value, password.value, name.value)
    await auth.login(email.value, password.value)
    router.push('/projects')
  } catch (err: any) {
    error.value = err.response?.data?.message || 'เกิดข้อผิดพลาด'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-wrap">
    <div class="auth-card">
      <h1>สมัครสมาชิก</h1>

      <div v-if="error" class="error">{{ error }}</div>

      <input v-model="name"     type="text"     placeholder="ชื่อ" />
      <input v-model="email"    type="email"    placeholder="Email" />
      <input v-model="password" type="password" placeholder="Password" />

      <button :disabled="loading" @click="handleRegister">
        {{ loading ? 'กำลังสมัคร...' : 'สมัครสมาชิก' }}
      </button>

      <p>มีบัญชีแล้ว? <RouterLink to="/login">เข้าสู่ระบบ</RouterLink></p>
    </div>
  </div>
</template>

<style scoped>
/* ใช้ style เดียวกับ LoginView ได้เลย */
.auth-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.auth-card {
  width: 360px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 32px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}
input {
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}
input:focus { border-color: #6366f1; }
button {
  padding: 10px;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}
button:disabled { opacity: 0.6; cursor: not-allowed; }
.error { color: #ef4444; font-size: 13px; }
</style>