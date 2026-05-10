<script setup lang="ts">
import { computed } from 'vue'
import type { Board, Task } from '@/types'
import { useTaskStore } from '@/stores/task'
import KanbanCard from './KanbanCard.vue'

const props = defineProps<{
  board: Board
  projectId: number
}>()

const emit = defineEmits<{
  (e: 'open-task', task: Task): void
}>()

const task = useTaskStore()

const columns = computed(() => [
  { key: 'todo'        as const, label: 'To Do',       color: '#6b7280' },
  { key: 'in_progress' as const, label: 'In Progress',  color: '#f59e0b' },
  { key: 'done'        as const, label: 'Done',          color: '#10b981' },
])

// drag state
let draggingTask: Task | null = null

function onDragStart(t: Task) {
  draggingTask = t
}

async function onDrop(status: Task['status'], index: number) {
  if (!draggingTask) return
  if (draggingTask.status === status && draggingTask.position === index) return
  await task.moveTask(draggingTask.id, status, index, props.projectId)
  draggingTask = null
}

function onDragOver(e: DragEvent) {
  e.preventDefault() // อนุญาตให้ drop ได้
}
</script>

<template>
  <div class="board">
    <div
      v-for="col in columns"
      :key="col.key"
      class="column"
      @dragover="onDragOver"
      @drop="onDrop(col.key, board[col.key].length)"
    >
      <!-- Column header -->
      <div class="col-header">
        <span class="col-dot" :style="{ background: col.color }" />
        <span class="col-title">{{ col.label }}</span>
        <span class="col-count">{{ board[col.key].length }}</span>
      </div>

      <!-- Cards -->
      <div class="cards">
        <KanbanCard
          v-for="(t, index) in board[col.key]"
          :key="t.id"
          :task="t"
          draggable="true"
          @dragstart="onDragStart(t)"
          @drop.stop="onDrop(col.key, index)"
          @click="emit('open-task', t)"
        />

        <!-- Drop zone ตอนไม่มี card -->
        <div
          v-if="board[col.key].length === 0"
          class="empty-drop"
          @dragover="onDragOver"
          @drop="onDrop(col.key, 0)"
        >
          วาง task ที่นี่
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  align-items: start;
}
.column {
  background: #f9fafb;
  border-radius: 12px;
  padding: 16px;
  min-height: 200px;
}
.col-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.col-dot   { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.col-title { font-weight: 600; font-size: 14px; flex: 1; }
.col-count {
  font-size: 12px;
  background: #e5e7eb;
  padding: 1px 7px;
  border-radius: 99px;
  color: #374151;
}
.cards { display: flex; flex-direction: column; gap: 8px; }
.empty-drop {
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  padding: 24px;
  text-align: center;
  font-size: 13px;
  color: #9ca3af;
}
</style>