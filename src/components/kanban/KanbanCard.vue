<script setup lang="ts">
import type { Task } from '@/types'

defineProps<{ task: Task }>()

function dueDateColor(due: string | null): string {
  if (!due) return '#9ca3af'
  const diff = new Date(due).getTime() - Date.now()
  if (diff < 0)              return '#ef4444' // เลยกำหนด
  if (diff < 86400000 * 2)   return '#f59e0b' // ใกล้กำหนด 2 วัน
  return '#10b981'
}
</script>

<template>
  <div class="card">
    <p class="title">{{ task.title }}</p>

    <div class="meta">
      <!-- Assignee -->
      <span v-if="task.assignee_name" class="assignee">
        {{ task.assignee_name }}
      </span>
      <span v-else class="unassigned">ยังไม่ได้ assign</span>

      <!-- Due date -->
      <span
        v-if="task.due_date"
        class="due"
        :style="{ color: dueDateColor(task.due_date) }"
      >
        {{ new Date(task.due_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }) }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  cursor: grab;
  transition: box-shadow .15s;
  user-select: none;
}
.card:hover  { box-shadow: 0 2px 8px rgba(0,0,0,.08); }
.card:active { cursor: grabbing; }
.title { font-size: 14px; font-weight: 500; margin: 0 0 8px; }
.meta  { display: flex; justify-content: space-between; align-items: center; }
.assignee   { font-size: 12px; color: #6366f1; background: #ede9fe; padding: 2px 8px; border-radius: 99px; }
.unassigned { font-size: 12px; color: #9ca3af; }
.due        { font-size: 12px; font-weight: 500; }
</style>