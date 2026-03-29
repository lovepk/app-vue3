---
inclusion: always
---

# Portal V3 项目规范

## 技术栈

- Vue 3.5 + TypeScript 5.9 + Vite 8
- UI 框架：Ant Design Vue 4（CSS-in-JS，无需引入样式文件）
- 状态管理：Pinia 3
- 路由：Vue Router 4
- 原子化 CSS：UnoCSS（presetWind3 + rem-to-px，1单位 = 1px）
- HTTP 请求：Axios（封装在 `src/utils/request.ts`）
- 包管理器：pnpm

## 目录结构约定

```
src/
├── api/          # API 接口定义，按模块分文件（如 auth.ts）
├── assets/       # 静态资源，SVG 图标放 assets/icons/
├── components/   # 全局公共组件（自动导入，无需手动 import）
├── config/       # 配置文件（如 UnoCSS 配置）
├── constants/    # 常量定义，storage key 统一在 constants/storage.ts
├── enums/        # 枚举定义
├── plugins/      # Vue 插件（notification、message 等）
├── router/       # 路由配置
├── store/        # Pinia store，模块放 store/modules/
├── styles/       # 全局样式
├── types/        # TypeScript 类型定义
│   └── api/      # API 相关类型用 .d.ts 文件
├── utils/        # 工具函数
└── views/        # 页面组件，按功能模块分目录
```

## 编码规范

### Vue 组件

- 使用 `<script setup lang="ts">` 组合式 API
- SFC 块顺序：`<template>` → `<script>` → `<style>`
- 模板中组件使用 PascalCase：`<MyComponent />`
- HTML void 元素自闭合：`<img />`, `<br />`
- 必须声明 emits：`vue/require-explicit-emits`
- 禁止修改 props：`vue/no-mutating-props`

### TypeScript

- 严格模式已开启（`strict: true`）
- 路径别名：`@/` 映射到 `src/`
- API 类型定义放在 `src/types/api/` 下，使用 `.d.ts` 文件
- 未使用变量以 `_` 开头可忽略：`_unused`
- 允许使用 `any`（`@typescript-eslint/no-explicit-any: off`）
- 禁止有副作用的 type import：`@typescript-eslint/no-import-type-side-effects: error`

### 样式

- 优先使用 UnoCSS 原子类，1 单位 = 1px（如 `w-100` = `width: 100px`）
- 暗色模式通过 class 策略切换（`.dark` 类名）
- Ant Design Vue 4 使用 CSS-in-JS，不需要额外引入样式文件
- Stylelint 检查 `.vue`、`.css`、`.html` 文件

### 代码格式

- 双引号，末尾分号
- 缩进 2 空格
- 行宽限制 100 字符
- 尾逗号：ES5 风格
- 箭头函数始终加括号

## 自动导入

以下 API 已通过 `unplugin-auto-import` 自动导入，无需手动 import：

- Vue：`ref`, `reactive`, `computed`, `watch`, `onMounted` 等
- Pinia：`defineStore`, `storeToRefs` 等
- Vue Router：`useRouter`, `useRoute` 等

以下组件已通过 `unplugin-vue-components` 自动导入：

- `src/components/` 下的所有组件
- Ant Design Vue 组件（按需导入）

## API 层约定

### 接口定义模式

```typescript
// src/api/模块名.ts
import request from "@/utils/request";
import type { XxxRequest, XxxResponse } from "@/types/api";

const BASE_URL = import.meta.env.VITE_APP_COMB_PROXY + "/comb/模块名";

const XxxAPI = {
  方法名(data: XxxRequest) {
    return request<any, XxxResponse>({
      url: `${BASE_URL}/路径`,
      method: "post",
      data,
    });
  },
};

export default XxxAPI;
```

### 类型定义模式

```typescript
// src/types/api/模块名.d.ts
export interface XxxRequest { ... }
export interface XxxResponse { ... }
```

新增类型文件后需在 `src/types/api/index.d.ts` 中 re-export。

## Store 约定

```typescript
// src/store/modules/模块名.ts
import { store } from "@/store";

export const useXxxStore = defineStore("模块名", () => {
  // 使用 setup 语法
  return { ... };
});

// 在非组件中使用的 hook
export function useXxxStoreHook() {
  return useXxxStore(store);
}
```

新增 store 模块后需在 `src/store/index.ts` 中 re-export。

## 存储 Key 约定

所有 localStorage/sessionStorage 的 key 统一在 `src/constants/storage.ts` 中定义：

```typescript
export const STORAGE_KEYS = {
  KEY_NAME: `${APP_PREFIX}:分类:名称`,
} as const;
```

命名规则：`cil:分类:具体名称`

## 认证机制

- Token 存储根据"记住我"选项决定使用 localStorage 或 sessionStorage
- 请求拦截器自动附加 `Bearer` token
- Token 过期时自动刷新并重试所有挂起请求
- 不需要认证的请求设置 `headers.Authorization = "no-auth"`

## Git 提交规范

- 使用 Commitizen + cz-git 进行规范化提交
- 遵循 Conventional Commits 规范
- 提交前自动执行 lint-staged 检查

## 常用命令

- `pnpm dev` - 启动开发服务器
- `pnpm build` - 构建（含类型检查 + ESLint + Stylelint）
- `pnpm dev:types` - 重新生成自动导入类型声明
- `pnpm lint:eslint` - ESLint 检查
- `pnpm lint:stylelint` - Stylelint 检查
- `pnpm type-check` - TypeScript 类型检查
- `pnpm commit` - 规范化 Git 提交
