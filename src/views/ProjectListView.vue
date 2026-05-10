<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useProjectStore } from "@/stores/project";
import { useAuthStore } from "@/stores/auth";

const router = useRouter();
const project = useProjectStore();
const auth = useAuthStore();

const showForm = ref(false);
const newName = ref("");
const newDesc = ref("");
const error = ref("");

onMounted(() => project.fetchProjects());

async function handleCreate() {
  if (!newName.value) {
    error.value = "กรุณาระบุชื่อ project";
    return;
  }
  try {
    await project.createProject(newName.value, newDesc.value);
    newName.value = "";
    newDesc.value = "";
    showForm.value = false;
    error.value = "";
  } catch (err: any) {
    error.value = err.response?.data?.message || "เกิดข้อผิดพลาด";
  }
}

function goBoard(id: number) {
  router.push(`/projects/${id}/board`);
}
</script>

<template>
  <div class="page">
    <header>
      <h1>Projects</h1>
      <div class="header-actions">
        <button class="btn-primary" @click="showForm = !showForm">
          + New Project
        </button>
        <button
          class="btn-ghost"
          @click="
            auth.logout();
            $router.push('/login');
          "
        >
          ออกจากระบบ
        </button>
      </div>
    </header>

    <!-- Create form -->
    <div v-if="showForm" class="form-card">
      <div v-if="error" class="error">{{ error }}</div>
      <input v-model="newName" placeholder="ชื่อ project" />
      <input v-model="newDesc" placeholder="คำอธิบาย (ถ้ามี)" />
      <div class="form-actions">
        <button class="btn-primary" @click="handleCreate">สร้าง</button>
        <button class="btn-ghost" @click="showForm = false">ยกเลิก</button>
      </div>
    </div>

    <!-- Loading -->
    <p v-if="project.loading">กำลังโหลด...</p>

    <!-- Project list -->
    <div v-else class="grid">
      <div
        v-for="p in project.projects"
        :key="p.id"
        class="project-card"
        @click="goBoard(p.id)"
      >
        <div class="project-top">
          <span class="project-name">{{ p.name }}</span>
          <span class="badge" :class="p.role">{{ p.role }}</span>
        </div>
        <p class="project-desc">{{ p.description || "ไม่มีคำอธิบาย" }}</p>
      </div>

      <div v-if="project.projects.length === 0" class="empty">
        ยังไม่มี project กด "+ New Project" เพื่อเริ่มต้น
      </div>
    </div>
  </div>
</template>

<style scoped>
.page {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 16px;
}
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.header-actions {
  display: flex;
  gap: 8px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}
.project-card {
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: box-shadow 0.2s;
}
.project-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}
.project-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.project-name {
  font-weight: 600;
  font-size: 15px;
}
.project-desc {
  font-size: 13px;
  color: #6b7280;
}
.badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 99px;
  font-weight: 500;
}
.badge.owner {
  background: #ede9fe;
  color: #7c3aed;
}
.badge.member {
  background: #f0fdf4;
  color: #15803d;
}
.form-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  margin-bottom: 24px;
}
.form-actions {
  display: flex;
  gap: 8px;
}
.btn-primary {
  padding: 8px 16px;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
.btn-ghost {
  padding: 8px 16px;
  background: transparent;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  cursor: pointer;
}
input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}
.empty {
  color: #9ca3af;
  font-size: 14px;
  padding: 20px 0;
}
.error {
  color: #ef4444;
  font-size: 13px;
}
</style>
