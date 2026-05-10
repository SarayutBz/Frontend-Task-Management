import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", redirect: "/projects" },
    { path: "/login", component: () => import("@/views/LoginView.vue") },
    { path: "/register", component: () => import("@/views/RegisterView.vue") },
    {
      path: "/projects",
      component: () => import("@/views/ProjectListView.vue"),
      meta: { requiresAuth: true },
    },
    {
        path:'/projects/:id/board',
        component: () => import('@/views/BoardView.vue'),
        meta:{requiresAuth:true}
    }
  ],
});


router.beforeEach((to) =>{
    const auth = useAuthStore()
    if (to.meta.requiresAuth && !auth.isLoggedIn) {
        return '/login'
    }
    if((to.path === '/login' || to.path === '/register') && auth.isLoggedIn){
        return '/projects'
    }
})

export default router