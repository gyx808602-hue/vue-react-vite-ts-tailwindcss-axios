# 项目架构文档：Vue + React Monorepo

> 架构模式：**pnpm Workspace Monorepo**
> 根目录统一管理共享工具依赖，两个子项目各自独立运行和打包，互不污染体积。

---

## 一、整体目录结构

```
vue-react-vite-ts-tailwindcss-axios/
│
├── package.json                         ← 根包：workspaces 声明 + 快捷 scripts
├── pnpm-workspace.yaml                  ← workspace 子项目路径
├── tsconfig.base.json                   ← 共享 TS 基础配置
├── tailwind.base.css                    ← 共享 TailwindCSS v4 主题（@theme 定义颜色/字体）
├── postcss.config.base.js               ← 共享 PostCSS 配置（含 oklch polyfill）
├── eslint.config.base.js                ← 共享 ESLint Flat Config（ESLint v9）
├── .prettierrc                          ← 共享 Prettier 格式规则
├── .lintstagedrc.json                   ← git commit 前自动 lint + format
├── .gitignore
│
├── packages/
│   ├── vue-app/                         ← Vue 3 子项目
│   │   ├── package.json
│   │   ├── eslint.config.js
│   │   ├── postcss.config.js            ← extends 根 postcss.config.base.js
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   ├── index.html
│   │   └── src/
│   │       ├── main.ts
│   │       ├── App.vue
│   │       ├── styles/
│   │       │   └── main.css             ← TailwindCSS 入口（见下方说明）
│   │       ├── i18n/
│   │       │   ├── index.ts
│   │       │   └── locales/
│   │       │       ├── zh-CN.ts
│   │       │       └── en-US.ts
│   │       ├── features/                ← 按功能模块拆分（Feature-Based）
│   │       │   ├── user/
│   │       │   │   ├── api.ts
│   │       │   │   ├── types.ts
│   │       │   │   ├── store.ts
│   │       │   │   ├── components/
│   │       │   │   └── index.ts         ← barrel export
│   │       │   └── order/
│   │       ├── views/                   ← 路由页面（只组合，不写业务逻辑）
│   │       ├── components/              ← 跨模块公共组件
│   │       ├── composables/             ← 跨模块公共 Composable
│   │       ├── layouts/
│   │       ├── router/
│   │       ├── utils/
│   │       └── types/
│   │
│   └── react-app/                       ← React 18 子项目
│       ├── package.json
│       ├── eslint.config.js
│       ├── postcss.config.js            ← extends 根 postcss.config.base.js
│       ├── vite.config.ts
│       ├── tsconfig.json
│       ├── index.html
│       └── src/
│           ├── main.tsx
│           ├── App.tsx
│           ├── styles/
│           │   └── main.css             ← TailwindCSS 入口（见下方说明）
│           ├── i18n/
│           │   ├── index.ts
│           │   └── locales/
│           │       ├── zh-CN.ts
│           │       └── en-US.ts
│           ├── features/
│           │   ├── user/
│           │   │   ├── api.ts
│           │   │   ├── types.ts
│           │   │   ├── slice.ts
│           │   │   ├── components/
│           │   │   └── index.ts
│           │   └── order/
│           ├── pages/
│           ├── components/
│           ├── hooks/
│           ├── layouts/
│           ├── router/
│           ├── utils/
│           └── types/
│
└── openspec/
```

---

## 二、TailwindCSS v4 配置方式（CSS-first）

### v4 与 v3 的核心区别

| 对比项 | v3 | v4 ✅ |
|:---|:---|:---|
| 配置文件 | `tailwind.config.js` | **无需 config.js**，用 CSS `@theme {}` |
| 引入方式 | `@tailwind base/components/utilities` | `@import "tailwindcss"` |
| 主题定制 | JS 对象 `theme.extend` | CSS 变量 `--color-primary: ...` |
| 构建速度 | 较慢 | **极快**（Rust Oxide 引擎）|
| 浏览器兼容 | 广泛 | 需 PostCSS polyfill 处理 oklch |

---

### 根目录 `tailwind.base.css`（共享主题 token）

```css
/* 共享品牌颜色和字体，两个子项目均 @import 此文件 */
@theme {
  /* 主色 - 使用 hsl 避免 oklch 兼容问题 */
  --color-primary: hsl(210 100% 50%);
  --color-primary-hover: hsl(210 100% 45%);
  --color-danger: hsl(0 80% 55%);
  --color-success: hsl(140 65% 45%);
  --color-warning: hsl(40 90% 55%);

  /* 字体 */
  --font-sans: 'Inter', system-ui, sans-serif;
}
```

### 子项目 `src/styles/main.css`

```css
/* packages/vue-app/src/styles/main.css */
/* packages/react-app/src/styles/main.css */

/* 1. 引入共享主题变量（覆盖 v4 默认 oklch 颜色为 hsl） */
@import "../../../tailwind.base.css";

/* 2. 引入 TailwindCSS v4 核心（替代原来的 @tailwind 三行） */
@import "tailwindcss";

/* 3. 全局基础样式（可选） */
@layer base {
  body {
    font-family: var(--font-sans);
  }
}
```

### SCSS 组件内使用（Vue scoped / React module）

```scss
/* Vue: <style lang="scss" scoped> */
/* React: xxx.module.scss */

/* v4 中 @reference 替代 @config，按需引用工具类 */
@reference "tailwindcss";

.card {
  @apply rounded-lg shadow-md p-4;
}
```

---

### 根目录 `postcss.config.base.js`（含 oklch 兼容 polyfill）

```js
// postcss.config.base.js
import oklabFunction from '@csstools/postcss-oklab-function'

export default {
  plugins: [
    '@tailwindcss/postcss',                // v4 官方 PostCSS 插件
    oklabFunction({ preserve: true }),      // oklch → rgb fallback，兼容旧 Chrome 内核
  ],
}
```

### 子项目 `postcss.config.js`

```js
// packages/vue-app/postcss.config.js
// packages/react-app/postcss.config.js
export { default } from '../../postcss.config.base.js'
```

---

## 三、Feature-Based 模块拆分详解

```
features/<module>/   ← 高内聚（业务逻辑自给自足）
components/          ← 低耦合（只放跨模块公共 UI）
views / pages/       ← 只组合，不写业务逻辑
```

每个 feature 的 `index.ts` 做 **barrel export**：

```ts
// features/user/index.ts
export { getUserList, createUser } from './api'
export type { User, UserForm } from './types'
export { useUserStore } from './store'
export { UserTable } from './components'
```

```ts
// 调用方（views/UserPage.vue）
import { UserTable, useUserStore } from '@/features/user'
```

---

## 四、多语言 i18n 入口

### Vue 3 — vue-i18n@9

```ts
// src/i18n/index.ts
import { createI18n } from 'vue-i18n'
import zhCN from './locales/zh-CN'
import enUS from './locales/en-US'

export const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'en-US',
  messages: { 'zh-CN': zhCN, 'en-US': enUS },
})
```

```ts
// main.ts
createApp(App).use(i18n).use(router).use(pinia).mount('#app')
```

```ts
// locales/zh-CN.ts（key 规范：模块.操作.描述）
export default {
  common: { confirm: '确认', cancel: '取消' },
  user: { title: '用户管理', form: { namePlaceholder: '请输入用户名' } },
}
```

### React 18 — i18next + react-i18next

```ts
// src/i18n/index.ts
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import zhCN from './locales/zh-CN'
import enUS from './locales/en-US'

i18n.use(initReactI18next).init({
  lng: 'zh-CN',
  fallbackLng: 'en-US',
  resources: {
    'zh-CN': { translation: zhCN },
    'en-US': { translation: enUS },
  },
})

export default i18n
```

```tsx
// main.tsx — 顶层 import 触发初始化即可，无需 Provider 包裹
import './i18n'
```

---

## 五、ESLint + Prettier 规范配置

### 根目录 `eslint.config.base.js`

```js
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import importPlugin from 'eslint-plugin-import'
import prettierConfig from 'eslint-config-prettier'

export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  importPlugin.flatConfigs.recommended,
  prettierConfig,                           // 必须放最后
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': 'error',
      'import/order': ['error', {
        groups: ['builtin', 'external', 'internal', 'parent', 'sibling'],
        'newlines-between': 'always',
      }],
      'no-console': 'warn',
    },
  },
]
```

### `packages/vue-app/eslint.config.js`

```js
import baseConfig from '../../eslint.config.base.js'
import pluginVue from 'eslint-plugin-vue'

export default [
  ...baseConfig,
  ...pluginVue.configs['flat/recommended'],
  {
    rules: {
      'vue/multi-word-component-names': 'error',
      'vue/define-macros-order': ['error', {
        order: ['defineProps', 'defineEmits', 'defineExpose'],
      }],
    },
  },
]
```

### `packages/react-app/eslint.config.js`

```js
import baseConfig from '../../eslint.config.base.js'
import pluginReact from 'eslint-plugin-react'
import pluginReactHooks from 'eslint-plugin-react-hooks'

export default [
  ...baseConfig,
  pluginReact.configs.flat.recommended,
  {
    plugins: { 'react-hooks': pluginReactHooks },
    rules: {
      ...pluginReactHooks.configs.recommended.rules,
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
    },
  },
]
```

### `.prettierrc`

```json
{
  "semi": false,
  "singleQuote": true,
  "jsxSingleQuote": false,
  "trailingComma": "es5",
  "printWidth": 100,
  "tabWidth": 2,
  "endOfLine": "lf"
}
```

### `.lintstagedrc.json`

```json
{
  "packages/vue-app/src/**/*.{ts,vue}": ["eslint --fix", "prettier --write"],
  "packages/react-app/src/**/*.{ts,tsx}": ["eslint --fix", "prettier --write"]
}
```

---

## 六、依赖划分速查

| 依赖 | 位置 | 命令 |
|:---|:---|:---|
| Vite、TypeScript、Sass | 根目录 | `pnpm add -Dw vite typescript sass` |
| TailwindCSS v4、PostCSS、oklch polyfill | 根目录 | `pnpm add -Dw tailwindcss @tailwindcss/postcss @csstools/postcss-oklab-function` |
| ESLint、Prettier、husky、lint-staged | 根目录 | `pnpm add -Dw eslint prettier husky lint-staged` |
| Vue、Pinia、Vue Router、Element Plus、vue-i18n | vue-app | `pnpm --filter vue-app add vue pinia` |
| React、Redux、React Router、Ant Design、i18next | react-app | `pnpm --filter react-app add react react-dom` |
| Axios | 各子项目 | `pnpm --filter vue-app add axios` |

---

## 七、常用命令速查

```bash
pnpm install                          # 安装全部依赖

pnpm --filter vue-app dev             # 启动 Vue 项目
pnpm --filter react-app dev           # 启动 React 项目

pnpm --filter vue-app build           # 打包 Vue（不含 React 依赖）
pnpm --filter react-app build         # 打包 React（不含 Vue 依赖）
```
