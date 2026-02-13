/*
 * @Author: 王俊
 * @Date: 2026-02-09 16:45:44
 * @LastEditors: 王俊
 * @LastEditTime: 2026-02-13 09:57:11
 * @FilePath: /portal-v3/src/main.ts
 * @Description:
 */
import { createApp } from "vue";
import App from "./App.vue";
import "@unocss/reset/tailwind-compat.css";
import "virtual:uno.css";

import { Button } from "ant-design-vue";

// 不需要额外引入ant-design-vue的任何样式文件，ant-design-vue的组件都是css in js的

createApp(App).mount("#app");
