# Design: Init Monorepo Setup

> 涉及子项目：**vue-app + react-app**（共享根目录 + 两个子项目均初始化）

## Context

仓库从空目录出发，需要一次性建立 Monorepo 基础设施。
所有后续业务功能 change 都依赖此次搭建的骨架。

## Goals / Non-Goals

**Goals:**
- 根目录 pnpm workspace 可正常安装依赖
- 两个子项目各自可独立执行 `pnpm --filter <name> dev` 启动
- 共享配置（TS/ESLint/Prettier/Tailwind v4）在两个子项目中均生效
- i18n 多语言入口可用（中文默认，英文备选）
- Axios 封装完成，含请求/响应拦截器
- Feature-Based 目录结构骨架已创建（含示例 user feature 占位）

**Non-Goals:**
- 不写任何业务页面
- 不配置 Vitest/Jest 单元测试

---

## Decisions

### 决策 1：根目录文件分工

| 文件 | 用途 |
|:---|:---|
| `pnpm-workspace.yaml` | 声明 `packages/*` 为 workspace |
| `package.json` | 根包（private），含 dev/build 快捷脚本 |
| `tsconfig.base.json` | 共享 TS 配置，子项目 extends |
| `tailwind.base.css` | 共享 `@theme{}` 颜色/字体 token |
| `postcss.config.base.js` | `@tailwindcss/postcss` + oklch polyfill |
| `eslint.config.base.js` | ESLint v9 Flat Config 基础规则 |
| `.prettierrc` | 统一格式规则 |
| `.lintstagedrc.json` | pre-commit 自动 lint/format |

---

### 决策 2：TailwindCSS v4 共享主题方式

v4 采用 CSS-first 配置，无 `tailwind.config.js`。
共享方式：根目录 `tailwind.base.css` 定义 `@theme{}` 变量，
子项目 `src/styles/main.css` 用 `@import` 引入后再 `@import "tailwindcss"`。

```css
/* packages/vue-app/src/styles/main.css */
@import "../../../tailwind.base.css";
@import "tailwindcss";
```

oklch 兼容：`postcss.config.base.js` 统一加 `@csstools/postcss-oklab-function`，
子项目 `postcss.config.js` 直接 re-export 根配置。

---

### 决策 3：子项目目录结构（Feature-Based）

两个子项目遵循相同的三层结构，仅框架相关文件不同：

```
src/
├── styles/main.css       ← TailwindCSS v4 入口
├── i18n/                 ← 多语言入口
│   ├── index.ts
│   └── locales/
│       ├── zh-CN.ts      ← 默认语言
│       └── en-US.ts
├── features/             ← 业务模块（Feature-Based）
│   └── user/             ← 占位示例（空结构）
│       ├── api.ts
│       ├── types.ts
│       ├── store.ts      ← Vue: Pinia | React: slice.ts
│       ├── components/
│       └── index.ts      ← barrel export
├── components/           ← 跨模块公共组件
├── layouts/              ← SidebarLayout / BlankLayout
├── router/               ← 路由配置
├── utils/
│   ├── request.ts        ← Axios 封装
│   └── storage.ts        ← localStorage 封装
└── types/                ← 全局类型定义
```

---

### 决策 4：Axios 封装（两个子项目各自独立）

```
request.ts 职责：
- baseURL 从环境变量 import.meta.env.VITE_API_BASE_URL 读取
- 请求拦截器：自动注入 Authorization: Bearer <token>
- 响应拦截器：统一处理 { code, data, message } 结构
  - code !== 0 → 抛出业务错误（含 message）
  - 401 → 清除 token，跳转登录页
- 导出 get / post / put / del 四个语义化方法
```

---

### 决策 5：i18n 初始化

**Vue**：`vue-i18n@9` Composition API 模式，`createI18n()` 实例挂载到 `main.ts`。
**React**：`i18next` + `react-i18next`，在 `main.tsx` 顶部 import `./i18n` 触发初始化。

i18n key 命名规范：`模块.操作.描述`（如 `user.form.namePlaceholder`）。

---

## 模块结构

### packages/vue-app/src/features/user/（占位骨架）

```
user/
├── api.ts       ← export getUserList（空实现，后续业务 change 填充）
├── types.ts     ← export interface User {}
├── store.ts     ← export const useUserStore = defineStore('user', ...)
├── components/  ← 空目录
└── index.ts     ← barrel export
```

### packages/react-app/src/features/user/（占位骨架）

```
user/
├── api.ts       ← export getUserList（空实现）
├── types.ts     ← export interface User {}
├── slice.ts     ← export const userSlice = createSlice(...)
├── components/  ← 空目录
└── index.ts     ← barrel export
```

---

## 接口设计

基础响应类型（`src/types/api.ts`，两个子项目均有）：

```ts
/** 统一响应结构 */
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
}

/** 分页数据结构 */
export interface PageData<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}
```

---

## 状态管理

**Vue（Pinia）**：每个 feature 一个 store 文件（`useXxxStore`），按需引入。
**React（Redux Toolkit）**：每个 feature 一个 slice 文件，统一注册到 `src/store/index.ts` 的 `configureStore`。

---

## 多语言

初始化时只建立 key 结构骨架，不添加业务 key：

```ts
// zh-CN.ts
export default {
  common: {
    confirm: '确认',
    cancel: '取消',
    loading: '加载中...',
    empty: '暂无数据',
    success: '操作成功',
    failed: '操作失败',
  },
}
// en-US.ts 对应翻译
```

---

## Risks / Trade-offs

| 风险 | 说明 | 应对 |
|:---|:---|:---|
| oklch 兼容 | v4 默认输出 oklch，旧版 Chrome 不支持 | postcss-oklab-function polyfill |
| ESLint v9 Flat Config | 部分旧插件尚未支持 | 使用 `@eslint/compat` 的 `fixupPluginRules` 适配 |
| pnpm workspace 幽灵依赖 | 子项目可能访问到根目录的包 | 在子项目 package.json 中显式声明所有依赖 |
