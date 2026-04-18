# Tasks: Init Monorepo Setup

## 1. 根目录基础配置

- [ ] 1.1 创建 `pnpm-workspace.yaml`，声明 `packages: ['packages/*']`
- [ ] 1.2 创建根目录 `package.json`（private: true，含 workspaces 声明和 dev/build 快捷脚本）
      ```
      pnpm add -Dw vite typescript sass @types/node
      ```
- [ ] 1.3 创建 `tsconfig.base.json`（共享 TS 基础配置：target ES2020、strict、moduleResolution Bundler）
- [ ] 1.4 创建 `tailwind.base.css`（共享 @theme{} 颜色/字体 token，使用 hsl 色值）
      ```
      pnpm add -Dw tailwindcss @tailwindcss/postcss @csstools/postcss-oklab-function
      ```
- [ ] 1.5 创建 `postcss.config.base.js`（含 @tailwindcss/postcss + oklch polyfill）
- [ ] 1.6 创建 `eslint.config.base.js`（ESLint v9 Flat Config：@eslint/js + typescript-eslint + import + prettier）
      ```
      pnpm add -Dw eslint @eslint/js typescript-eslint eslint-plugin-import eslint-config-prettier prettier
      ```
- [ ] 1.7 创建 `.prettierrc`（semi: false、singleQuote: true、trailingComma: es5、printWidth: 100）
- [ ] 1.8 创建 `.lintstagedrc.json`（针对 vue-app 和 react-app 各自的文件类型运行 eslint + prettier）
- [ ] 1.9 安装并配置 husky pre-commit hook
      ```
      pnpm add -Dw husky lint-staged
      pnpm exec husky init
      ```
- [ ] 1.10 创建 `.gitignore`（node_modules、dist、.env.local 等）

---

## 2. Vue 子项目初始化（packages/vue-app）

- [ ] 2.1 用 Vite 脚手架创建 Vue 3 + TypeScript 骨架
      ```
      pnpm create vite packages/vue-app --template vue-ts
      ```
- [ ] 2.2 安装 Vue 专属依赖
      ```
      pnpm --filter vue-app add vue-router@4 pinia element-plus @vueuse/core vue-i18n@9 axios
      pnpm --filter vue-app add -D @vitejs/plugin-vue eslint-plugin-vue sass
      ```
- [ ] 2.3 创建 `packages/vue-app/tsconfig.json`（extends ../../tsconfig.base.json，添加 vue 相关配置）
- [ ] 2.4 创建 `packages/vue-app/postcss.config.js`（re-export 根 postcss.config.base.js）
- [ ] 2.5 创建 `packages/vue-app/eslint.config.js`（extends 根配置 + eslint-plugin-vue flat/recommended）
- [ ] 2.6 创建 `packages/vue-app/vite.config.ts`（@vitejs/plugin-vue、路径别名 @/）
- [ ] 2.7 创建 `packages/vue-app/src/styles/main.css`（@import tailwind.base.css + @import "tailwindcss"）
- [ ] 2.8 创建 i18n 入口
      - `packages/vue-app/src/i18n/index.ts`（createI18n legacy: false）
      - `packages/vue-app/src/i18n/locales/zh-CN.ts`（common 基础 key）
      - `packages/vue-app/src/i18n/locales/en-US.ts`
- [ ] 2.9 创建 Axios 封装 `packages/vue-app/src/utils/request.ts`（baseURL/拦截器/get/post/put/del）
- [ ] 2.10 创建 `packages/vue-app/src/utils/storage.ts`（getToken/setToken/removeToken）
- [ ] 2.11 创建全局类型 `packages/vue-app/src/types/api.ts`（ApiResponse / PageData）
- [ ] 2.12 创建 Pinia store 初始化 `packages/vue-app/src/store/index.ts`（createPinia）
- [ ] 2.13 创建 Vue Router `packages/vue-app/src/router/index.ts` + `routes.ts`（含首页占位路由）
- [ ] 2.14 创建布局框架
      - `packages/vue-app/src/layouts/SidebarLayout.vue`（占位骨架）
      - `packages/vue-app/src/layouts/BlankLayout.vue`（占位骨架）
- [ ] 2.15 创建 user feature 骨架
      - `packages/vue-app/src/features/user/api.ts`
      - `packages/vue-app/src/features/user/types.ts`
      - `packages/vue-app/src/features/user/store.ts`（useUserStore）
      - `packages/vue-app/src/features/user/index.ts`（barrel export）
- [ ] 2.16 更新 `packages/vue-app/src/main.ts`（use i18n / router / pinia，import styles/main.css）
- [ ] 2.17 更新 `packages/vue-app/src/App.vue`（RouterView + 基础布局）

---

## 3. React 子项目初始化（packages/react-app）

- [ ] 3.1 用 Vite 脚手架创建 React 18 + TypeScript 骨架
      ```
      pnpm create vite packages/react-app --template react-ts
      ```
- [ ] 3.2 安装 React 专属依赖
      ```
      pnpm --filter react-app add react-router-dom@6 @reduxjs/toolkit react-redux antd i18next react-i18next axios
      pnpm --filter react-app add -D @vitejs/plugin-react eslint-plugin-react eslint-plugin-react-hooks sass
      ```
- [ ] 3.3 创建 `packages/react-app/tsconfig.json`（extends ../../tsconfig.base.json）
- [ ] 3.4 创建 `packages/react-app/postcss.config.js`（re-export 根 postcss.config.base.js）
- [ ] 3.5 创建 `packages/react-app/eslint.config.js`（extends 根配置 + react + react-hooks）
- [ ] 3.6 创建 `packages/react-app/vite.config.ts`（@vitejs/plugin-react、路径别名 @/）
- [ ] 3.7 创建 `packages/react-app/src/styles/main.css`（@import tailwind.base.css + @import "tailwindcss"）
- [ ] 3.8 创建 i18n 入口
      - `packages/react-app/src/i18n/index.ts`（i18next + react-i18next 初始化）
      - `packages/react-app/src/i18n/locales/zh-CN.ts`
      - `packages/react-app/src/i18n/locales/en-US.ts`
- [ ] 3.9 创建 Axios 封装 `packages/react-app/src/utils/request.ts`（同 Vue 版逻辑）
- [ ] 3.10 创建 `packages/react-app/src/utils/storage.ts`
- [ ] 3.11 创建全局类型 `packages/react-app/src/types/api.ts`（ApiResponse / PageData）
- [ ] 3.12 创建 Redux Store `packages/react-app/src/store/index.ts`（configureStore）
- [ ] 3.13 创建 React Router `packages/react-app/src/router/index.tsx` + `routes.tsx`（含首页占位路由）
- [ ] 3.14 创建布局框架
      - `packages/react-app/src/layouts/SidebarLayout.tsx`（占位骨架）
      - `packages/react-app/src/layouts/BlankLayout.tsx`（占位骨架）
- [ ] 3.15 创建 user feature 骨架
      - `packages/react-app/src/features/user/api.ts`
      - `packages/react-app/src/features/user/types.ts`
      - `packages/react-app/src/features/user/slice.ts`（userSlice）
      - `packages/react-app/src/features/user/index.ts`（barrel export）
- [ ] 3.16 更新 `packages/react-app/src/main.tsx`（import i18n、Redux Provider、Router）
- [ ] 3.17 更新 `packages/react-app/src/App.tsx`（RouterProvider + 基础布局）

---

## 4. 验证步骤

- [ ] 4.1 **依赖安装验证**
      ```bash
      pnpm install
      # 预期：无报错，node_modules 生成
      ```
- [ ] 4.2 **Vue 项目启动验证**
      ```bash
      pnpm --filter vue-app dev
      # 预期：http://localhost:5173 正常加载，无控制台报错
      # 验证：页面显示，TailwindCSS class 生效（查看 DevTools 元素样式）
      ```
- [ ] 4.3 **React 项目启动验证**
      ```bash
      pnpm --filter react-app dev
      # 预期：http://localhost:5174 正常加载，无控制台报错
      ```
- [ ] 4.4 **ESLint 验证**
      ```bash
      pnpm --filter vue-app exec eslint src --max-warnings 0
      pnpm --filter react-app exec eslint src --max-warnings 0
      # 预期：无 error（warning 可有少量）
      ```
- [ ] 4.5 **打包验证**
      ```bash
      pnpm --filter vue-app build
      pnpm --filter react-app build
      # 预期：dist/ 目录生成，无报错
      ```
