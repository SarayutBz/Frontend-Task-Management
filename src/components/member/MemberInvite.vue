<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Member } from '@/types'
import api from '@/composables/useApi'
import { useAuthStore } from '@/stores/auth'

const props = defineProps<{
  projectId: number
  currentRole: 'owner' | 'member'
}>()

const auth    = useAuthStore()
const members = ref<Member[]>([])
const email   = ref('')
const error   = ref('')
const success  = ref('')

onMounted(() => fetchMembers())

async function fetchMembers() {
  const { data } = await api.get(`/members/${props.projectId}`)
  members.value = data
}

async function handleInvite() {
  if (!email.value) { error.value = 'กรุณาระบุ email'; return }
  try {
    error.value   = ''
    success.value = ''
    await api.post(`/members/${props.projectId}`, { email: email.value })
    success.value = `เพิ่ม ${email.value} สำเร็จ`
    email.value   = ''
    await fetchMembers()
  } catch (err: any) {
    error.value = err.response?.data?.message || 'เกิดข้อผิดพลาด'
  }
}

async function handleKick(userId: number, name: string) {
  if (!confirm(`ลบ ${name} ออกจาก project?`)) return
  try {
    await api.delete(`/members/${props.projectId}/${userId}`)
    await fetchMembers()
  } catch (err: any) {
    error.value = err.response?.data?.message || 'เกิดข้อผิดพลาด'
  }
}
</script>

<template>
  <div class="member-wrap">
    <h3>สมาชิกใน Project</h3>

    <!-- Member list -->
    <div class="member-list">
      <div v-for="m in members" :key="m.id" class="member-row">
        <div class="member-info">
          <span class="member-name">{{ m.name }}</span>
          <span class="member-email">{{ m.email }}</span>
        </div>
        <div class="member-right">
          <span class="badge" :class="m.role">{{ m.role }}</span>
          <!-- owner kick member ได้ แต่ไม่สามารถ kick ตัวเองได้ -->
          <button
            v-if="currentRole === 'owner' && m.id !== auth.user?.id"
            class="btn-kick"
            @click="handleKick(m.id, m.name)"
          >
            ลบออก
          </button>
        </div>
      </div>
    </div>

    <!-- Invite form (owner เท่านั้น) -->
    <div v-if="currentRole === 'owner'" class="invite-form">
      <h4>เชิญสมาชิก</h4>
      <div v-if="error"   class="error">{{ error }}</div>
      <div v-if="success" class="success">{{ success }}</div>
      <div class="invite-row">
        <input
          v-model="email"
          type="email"
          placeholder="email ของสมาชิกที่จะเชิญ"
          @keyup.enter="handleInvite"
        />
        <button class="btn-primary" @click="handleInvite">เชิญ</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.member-wrap { display: flex; flex-direction: column; gap: 16px; }
h3 { font-size: 16px; font-weight: 600; margin: 0; }
h4 { font-size: 14px; font-weight: 600; margin: 0 0 8px; }

.member-list { display: flex; flex-direction: column; gap: 8px; }
.member-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}
.member-info { display: flex; flex-direction: column; gap: 2px; }
.member-name  { font-size: 14px; font-weight: 500; }
.member-email { font-size: 12px; color: #9ca3af; }
.member-right { display: flex; align-items: center; gap: 8px; }

.badge { font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 500; }
.badge.owner  { background: #ede9fe; color: #7c3aed; }
.badge.member { background: #f0fdf4; color: #15803d; }

.btn-kick {
  font-size: 12px; padding: 3px 10px;
  background: #fee2e2; color: #ef4444;
  border: none; border-radius: 6px; cursor: pointer;
}

.invite-form {
  padding: 16px;
  background: #f9fafb;
  border-radius: 10px;
}
.invite-row { display: flex; gap: 8px; }
.invite-row input {
  flex: 1; padding: 8px 12px;
  border: 1px solid #d1d5db; border-radius: 8px;
  font-size: 14px; outline: none;
}
.invite-row input:focus { border-color: #6366f1; }
.btn-primary {
  padding: 8px 16px; background: #6366f1;
  color: #fff; border: none; border-radius: 8px; cursor: pointer;
}
.error   { font-size: 13px; color: #ef4444; margin-bottom: 8px; }
.success { font-size: 13px; color: #10b981; margin-bottom: 8px; }
</style>