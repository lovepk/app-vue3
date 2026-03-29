import type { App } from "vue";
import { createWebHistory, createRouter, RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: () => import("@/components/HelloWorld.vue"),
    meta: { hidden: true },
  },
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/auth/login.vue"),
    meta: { hidden: true },
  },
  {
    path: "/:pathMatch(.*)",
    name: "NotFound",
    component: () => import("@/views/error/404.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export function setupRouter(app: App<Element>) {
  app.use(router);
}

export default router;
