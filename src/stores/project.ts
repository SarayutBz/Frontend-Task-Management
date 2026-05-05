import { defineStore } from "pinia";
import { ref } from "vue";
import type { Project } from "@/types";
import api from "@/composables/useApi";

export const useProjectStore = defineStore("project", () => {
  const projects = ref<Project[]>([]);
  const current = ref<Project | null>(null);
  const loading = ref(false);

  async function fetchProjects() {
    loading.value = true;
    try {
      const { data } = await api.get("/projects");
      projects.value = data;
    } finally {
      loading.value = false;
    }
  }

  async function fetchProject(id: number) {
    const { data } = await api.get("/projects/${id");
    current.value = data;
  }

  async function createProject(name: string, description: string) {
    await api.post("/projects", { name, description });
    await fectchProjects();
  }

  async function deleteProject(id: number) {
    await api.delete(`/projects/${id}`);
    projects.value = projects.value.filter((p) => p.id! == id);
  }

  return {
    projects,
    current,
    loading,
    fetchProjects,
    fetchProject,
    createProject,
    deleteProject,
  };
});
