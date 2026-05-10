<script setup lang="ts">
import { ref, watch } from "vue";
import type { Task } from "@/types";
import { useTaskStore } from "@/stores/task";
import api from "@/composables/useApi";
import type { Comment } from "@/types";

const props = defineProps<{
  task: Task | null;
  projectId: number;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const taskStore = useTaskStore();
const title = ref("");
const description = ref("");
const dueDate = ref("");
const comments = ref<Comment[]>([]);
const newComment = ref("");
const loading = ref(false);

// sync form เมื่อ task เปลี่ยน
watch(
  () => props.task,
  (t) => {
    title.value = t?.title ?? "";
    description.value = t?.description ?? "";
    dueDate.value = t?.due_date ?? "";
    if (t) fetchComments(t.id);
  },
  { immediate: true },
);

async function fetchComments(taskId: number) {
  const { data } = await api.get(`/comments/${taskId}`);
  comments.value = data;
}

async function handleSave() {
  if (!props.task) return;
  loading.value = true;
  try {
    await api.patch(`/tasks/${props.task.id}`, {
      title: title.value,
      description: description.value,
      due_date: dueDate.value || null,
    });
    await taskStore.fetchBoard(props.projectId);
    emit("close");
  } finally {
    loading.value = false;
  }
}

async function handleCreate() {
  loading.value = true;
  try {
    await taskStore.createTask(props.projectId, {
      title: title.value,
      description: description.value,
      due_date: dueDate.value || null,
    });
    emit("close");
  } finally {
    loading.value = false;
  }
}

async function handleDelete() {
  if (!props.task) return;
  if (!confirm("ลบ task นี้?")) return;
  await taskStore.deleteTask(props.task.id, props.projectId);
  emit("close");
}

async function submitComment() {
  if (!newComment.value || !props.task) return;
  await api.post(`/comments/${props.task.id}`, { body: newComment.value });
  newComment.value = "";
  await fetchComments(props.task.id);
}
</script>

<template>
  <!-- Backdrop -->
  <div class="backdrop" @click.self="emit('close')">
    <div class="modal">
      <!-- Header -->
      <div class="modal-header">
        <h2>{{ task ? "แก้ไข Task" : "สร้าง Task ใหม่" }}</h2>
        <button class="close-btn" @click="emit('close')">✕</button>
      </div>

      <!-- Form -->
      <div class="modal-body">
        <label>ชื่อ Task</label>
        <input v-model="title" placeholder="ชื่อ task" />

        <label>คำอธิบาย</label>
        <textarea v-model="description" rows="3" placeholder="รายละเอียด..." />

        <label>Due Date</label>
        <input v-model="dueDate" type="date" />
      </div>

      <!-- Actions -->
      <div class="modal-actions">
        <button v-if="task" class="btn-danger" @click="handleDelete">ลบ</button>
        <div class="spacer" />
        <button class="btn-ghost" @click="emit('close')">ยกเลิก</button>
        <button
          class="btn-primary"
          :disabled="loading"
          @click="task ? handleSave() : handleCreate()"
        >
          {{ loading ? "กำลังบันทึก..." : task ? "บันทึก" : "สร้าง" }}
        </button>
      </div>

      <!-- Comments (เฉพาะตอน edit) -->
      <div v-if="task" class="comments">
        <h3>Comments</h3>

        <div class="comment-list">
          <div v-for="c in comments" :key="c.id" class="comment">
            <span class="comment-author">{{ c.author_name }}</span>
            <span class="comment-body">{{ c.body }}</span>
            <span class="comment-time">
              {{
                new Date(c.created_at).toLocaleString("th-TH", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              }}
            </span>
          </div>
          <p v-if="comments.length === 0" class="no-comment">
            ยังไม่มี comment
          </p>
        </div>

        <div class="comment-input">
          <input
            v-model="newComment"
            placeholder="เขียน comment..."
            @keyup.enter="submitComment"
          />
          <button class="btn-primary" @click="submitComment">ส่ง</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.modal {
  background: #fff;
  border-radius: 16px;
  width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-header h2 {
  font-size: 18px;
  font-weight: 600;
}
.close-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #9ca3af;
}
.modal-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}
input,
textarea {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  font-family: inherit;
  resize: vertical;
}
input:focus,
textarea:focus {
  border-color: #6366f1;
}
.modal-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
.spacer {
  flex: 1;
}
.btn-primary {
  padding: 8px 16px;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}
.btn-ghost {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
}
.btn-danger {
  padding: 8px 16px;
  background: #fee2e2;
  color: #ef4444;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.comments {
  border-top: 1px solid #f3f4f6;
  padding-top: 16px;
}
.comments h3 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 12px;
}
.comment-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 12px;
}
.comment {
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: #f9fafb;
  padding: 10px 12px;
  border-radius: 8px;
}
.comment-author {
  font-size: 12px;
  font-weight: 600;
  color: #6366f1;
}
.comment-body {
  font-size: 14px;
}
.comment-time {
  font-size: 11px;
  color: #9ca3af;
}
.no-comment {
  font-size: 13px;
  color: #9ca3af;
}
.comment-input {
  display: flex;
  gap: 8px;
}
.comment-input input {
  flex: 1;
}
</style>
