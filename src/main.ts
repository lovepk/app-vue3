/*
 * @Author: 王俊
 * @Date: 2026-02-09 16:45:44
 * @LastEditors: 王俊
 * @LastEditTime: 2026-02-24 17:44:40
 * @FilePath: /portal-v3/src/main.ts
 * @Description:
 */
import { createApp } from "vue";
import App from "./App.vue";
import { setupRouter } from "@/router";
import "@unocss/reset/tailwind-compat.css";
import "virtual:uno.css";
// 不需要额外引入ant-design-vue的任何样式文件，ant-design-vue的组件都是css in js的

// 创建 Vue 应用实例
const app = createApp(App);

// 路由注册
setupRouter(app);

app.mount("#app");
