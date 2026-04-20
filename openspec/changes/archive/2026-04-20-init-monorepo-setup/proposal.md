# Proposal: Init Monorepo Setup

> 目标子项目：**两者**（vue-app + react-app，共享根目录配置）

## Why

当前仓库为空目录，需要从零搭建一个可运行的 Monorepo 前端脚手架。
两个子项目（Vue 3 / React 18）将共享构建工具和代码规范，但各自独立打包，互不影响体积。
现在是项目初始阶段，一次性把基础设施建好，后续所有业务功能都在此基础上叠加，避免技术债。

## What Changes

搭建 pnpm Workspace Monorepo，包含：
1. **根目录**：pnpm workspace 声明、共享 TS/ESLint/Prettier/TailwindCSS v4/PostCSS 配置
2. **packages/vue-app/**：Vue 3 + Vite + Pinia + Vue Router + Element Plus + vue-i18n 骨架
3. **packages/react-app/**：React 18 + Vite + Redux Toolkit + React Router + Ant Design + i18next 骨架
4. **两个子项目**共同包含：Axios 封装、Feature-Based 目录结构、i18n 多语言入口

## Capabilities

### New Capabilities

- `monorepo-root`: 根目录 pnpm workspace 配置、共享工具链（TS/ESLint/Prettier/Tailwind v4/PostCSS）
- `vue-app-scaffold`: Vue 3 子项目骨架，含路由/状态/i18n/Axios/Feature 目录/布局框架
- `react-app-scaffold`: React 18 子项目骨架，含路由/状态/i18n/Axios/Feature 目录/布局框架

### Modified Capabilities

（无，全新建立）

## Impact

- 影响范围：全仓库根目录 + packages/ 下所有文件（全新创建，无破坏性变更）
- 新增根依赖：vite、typescript、tailwindcss、sass、eslint、prettier、husky、lint-staged、@types/node
- 新增 vue-app 依赖：vue、vue-router、pinia、element-plus、vue-i18n、axios、@vitejs/plugin-vue、@vueuse/core
- 新增 react-app 依赖：react、react-dom、react-router-dom、@reduxjs/toolkit、react-redux、antd、i18next、react-i18next、axios、@vitejs/plugin-react

## Non-Goals

- 不包含任何业务功能页面（登录、列表等）
- 不配置 CI/CD 流水线
- 不做单元测试框架集成（后续单独 change）
- 不做服务端代理配置（各子项目根据实际后端地址自行补充 vite.config.ts 的 proxy）
