<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useTaskStore } from "@/stores/task";
import { useProjectStore } from "@/stores/project";
import type { Task } from "@/types";
import KanbanBoard from "@/components/kanban/KanbanBoard.vue";
import TaskModal from "@/components/task/TaskModal.vue";
import MemberInvite from "@/components/member/MemberInvite.vue";

const route = useRoute();
const router = useRouter();
const task = useTaskStore();
const project = useProjectStore();

const projectId = Number(route.params.id);
const selectedTask = ref<Task | null>(null);
const showModal = ref(false);
const showMembers = ref(false);

onMounted(async () => {
  await project.fetchProject(projectId);
  await task.fetchBoard(projectId);
});

function openTask(t: Task) {
  selectedTask.value = t;
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
  selectedTask.value = null;
}
</script>

<template>
  <div class="page">
    <header>
      <div class="breadcrumb">
        <span class="back" @click="router.push('/projects')">← Projects</span>
        <span> / {{ project.current?.name }}</span>
      </div>

      <!-- เพิ่ม header-actions wrapper -->
      <div class="header-actions">
        <button class="btn-ghost" @click="showMembers = !showMembers">
          👥 สมาชิก
        </button>
        <button
          class="btn-primary"
          @click="showModal = true; selectedTask = null"
        >
          + New Task
        </button>
      </div>
    </header>

    <!-- เพิ่ม member panel -->
    <div v-if="showMembers" class="member-panel">
      <MemberInvite
        :project-id="projectId"
        :current-role="project.current?.role ?? 'member'"
      />
    </div>

    <p v-if="task.loading">กำลังโหลด board...</p>

    <KanbanBoard
      v-else
      :board="task.board"
      :project-id="projectId"
      @open-task="openTask"
    />

    <TaskModal
      v-if="showModal"
      :task="selectedTask"
      :project-id="projectId"
      @close="closeModal"
    />
  </div>
</template>

<style scoped>
.page {
  padding: 24px;
}
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.breadcrumb {
  font-size: 15px;
}
.back {
  color: #6366f1;
  cursor: pointer;
}
/* เพิ่ม */
.header-actions {
  display: flex;
  gap: 8px;
}
.member-panel {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}
.btn-primary {
  padding: 8px 16px;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
/* เพิ่ม */
.btn-ghost {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
}
</style>