import { defineStore } from "pinia";
import { ref } from "vue";
import type { Board, Task } from "@/types";
import api from "@/composables/useApi";

export const useTaskStore = defineStore("task", () => {
  const board = ref<Board>({ todo: [], in_progress: [], done: [] });
  const loading = ref(false);

  async function fetchBoard(projectId: number) {
    loading.value = true;
    try {
      const { data } = await api.get(`/tasks/${projectId}`);
      board.value = data;
    } finally {
      loading.value = false;
    }
  }

  async function createTask(projectId: number, payload: Partial<Task>) {
    await api.post(`/tasks/${projectId}`, payload);
    await fetchBoard(projectId);
  }

  async function moveTask(
    taskId: number,
    status: Task["status"],
    position: number,
    projectId: number,
  ) {
    await api.patch(`/tasks/${taskId}/move`, {
      status,
      position,
      project_id: projectId,
    });
    await fetchBoard(projectId);
  }

  async function deleteTask(taskId: number, projectId: number) {
    await api.delete(`/tasks/${taskId}`);
    await fetchBoard(projectId);
  }

  return {board,loading,fetchBoard,createTask,moveTask,deleteTask}
});
