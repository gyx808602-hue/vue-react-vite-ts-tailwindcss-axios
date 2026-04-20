# 配置文件全解析

> 本文档解释 Monorepo 中每一个配置文件的**作用、关键字段含义和修改时机**。

---

## 目录

1. [根目录配置](#一根目录配置)
2. [TypeScript 配置](#二typescript-配置)
3. [TailwindCSS 配置](#三tailwindcss-配置)
4. [PostCSS 配置](#四postcss-配置)
5. [ESLint 配置](#五eslint-配置)
6. [Prettier 配置](#六prettier-配置)
7. [Vite 配置（Vue）](#七vite-配置vue)
8. [Vite 配置（React）](#八vite-配置react)
9. [lint-staged 配置](#九lint-staged-配置)
10. [OpenSpec 配置](#十openspec-配置)

---

## 一、根目录配置

### `package.json`（根）

```
作用：定义整个 Monorepo 的元信息和快捷脚本，不包含业务代码
```

```json
{
  "name": "vue-react-monorepo",
  "private": true,         // 防止整个 monorepo 被意外发布到 npm
  "type": "module",        // 告诉 Node.js：.js 文件默认用 ESM 解析（支持 import/export）

  "scripts": {
    "dev:vue": "...",      // 等价于进 vue-app 目录运行 pnpm dev
    "dev:react": "...",    // 等价于进 react-app 目录运行 pnpm dev
    "lint": "..."          // 同时检查两个子项目
  },

  "pnpm": {
    // 告诉 pnpm：某些插件的 peer dependency 声明过旧，
    // 允许用新版本来满足，避免产生 peer dep 警告
    "peerDependencyRules": {
      "allowedVersions": {
        "eslint-plugin-react>eslint": "10"
      }
    },
    // 强制替换某些废弃的间接依赖为新版本
    "overrides": {
      "glob": "^10.4.5"
    }
  }
}
```

**何时修改**：添加根级脚本、调整 pnpm peer dep 规则、增加根级共享工具包。

---

### `pnpm-workspace.yaml`

```
作用：声明哪些目录是 workspace 子项目，让 pnpm 知道去哪里查找子包
```

```yaml
packages:
  - 'packages/*'    # packages/ 下所有文件夹都是子项目
```

**效果**：
- `pnpm install` → 同时安装所有子项目依赖
- `pnpm --filter vue-app dev` → 只在 vue-app 中运行命令
- 子项目之间可以互相 `import`（本项目暂未用到）

**何时修改**：新增子项目目录时（如 `packages/admin/`）。

---

### `.gitignore`

```
作用：告诉 Git 哪些文件不需要提交到仓库
```

| 规则 | 原因 |
|:---|:---|
| `node_modules/` | 依赖包体积大，`pnpm install` 可还原 |
| `dist/` | 构建产物，CI 环境重新生成 |
| `.env.local` | 含本地敏感信息（API Key、数据库密码等） |
| `*.tsbuildinfo` | TypeScript 增量编译缓存，不需要共享 |

---

## 二、TypeScript 配置

### `tsconfig.base.json`（根目录，共享基础）

```
作用：所有子项目共享的 TypeScript 编译规则，子项目通过 extends 继承
```

```jsonc
{
  "compilerOptions": {
    "target": "ES2020",
    // ↑ 编译输出的 JS 语法版本。ES2020 支持可选链(?.)、空值合并(??) 等

    "module": "ESNext",
    // ↑ 模块系统。ESNext = 保持 import/export 原样输出（由 Vite/bundler 处理）

    "moduleResolution": "Bundler",
    // ↑ 路径解析策略。Bundler 模式专为 Vite/Webpack 设计，
    //   支持省略扩展名、自动找 index.ts 等

    "strict": true,
    // ↑ 开启所有严格检查，包含：
    //   - noImplicitAny（禁止隐式 any）
    //   - strictNullChecks（null/undefined 必须显式处理）
    //   - strictFunctionTypes 等

    "noUnusedLocals": true,      // 禁止声明但未使用的局部变量
    "noUnusedParameters": true,  // 禁止声明但未使用的函数参数

    "resolveJsonModule": true,   // 允许 import xxx from './data.json'
    "isolatedModules": true,     // 每个文件独立编译（配合 esbuild 使用必须开启）
    "esModuleInterop": true,     // 允许 import React from 'react'（不用 * as）
    "skipLibCheck": true         // 跳过 node_modules 中的类型检查（加快编译）
  }
}
```

---

### `packages/vue-app/tsconfig.json`（Vue 子项目）

```
作用：继承根配置，叠加 Vue 专属设置
```

```jsonc
{
  "extends": "../../tsconfig.base.json",  // 继承根目录共享规则

  "compilerOptions": {
    "jsx": "preserve",
    // ↑ Vue 的 JSX 处理模式。preserve = 保持 JSX 原样，交给 @vitejs/plugin-vue 处理

    "jsxImportSource": "vue",
    // ↑ 告诉 TS：JSX 的运行时来自 vue 包

    "types": ["vite/client", "node"],
    // ↑ vite/client：识别 import.meta.env、.vue 文件等 Vite 专属类型
    //   node：识别 node:url、node:path 等 Node 内置模块类型

    "paths": { "@/*": ["./src/*"] }
    // ↑ 路径别名：让 TS 知道 @/xxx 指向 src/xxx（与 vite.config.ts 中 alias 对应）
  },

  "include": ["src/**/*.ts", "src/**/*.vue"]
  // ↑ 只检查 src/ 下的 .ts 和 .vue 文件
}
```

---

### `packages/react-app/tsconfig.json`（React 子项目）

```
作用：继承根配置，叠加 React 专属设置
```

```jsonc
{
  "extends": "../../tsconfig.base.json",

  "compilerOptions": {
    "jsx": "react-jsx",
    // ↑ React 17+ 新 JSX 转换模式。
    //   自动 import React（不需要在每个文件顶部手写 import React from 'react'）

    "types": ["vite/client", "node"],
    "paths": { "@/*": ["./src/*"] }
  }
}
```

**`jsx` 值对比：**

| 值 | 适用场景 | 说明 |
|:---|:---|:---|
| `preserve` | Vue | 保留 JSX，交给框架插件处理 |
| `react-jsx` | React 17+ | 新版转换，自动引入 runtime |
| `react` | React 16 及以前 | 旧版，需手动 import React |

---

## 三、TailwindCSS 配置

### `tailwind.base.css`（根目录）

```
作用：定义整个 Monorepo 共享的设计 Token（颜色、字体、圆角变量）
```

> TailwindCSS v4 采用 **CSS-first** 配置，不再需要 `tailwind.config.js`，
> 直接在 CSS 文件里用 `@theme{}` 定义变量。

```css
@theme {
  /* 定义 CSS 变量，同时注册为 Tailwind 工具类 */
  --color-primary: hsl(210 100% 50%);
  /* 效果：可以用 class="text-primary bg-primary" */

  --radius-md: 8px;
  /* 效果：可以用 class="rounded-md" */
}
```

**重要规则**：两个子项目的 `src/styles/main.css` 都直接复制了这些 token，
而不是用 `@import` 跨包引用（避免 PostCSS 路径解析问题）。

**何时修改**：调整品牌色、字体、圆角等全局设计规范时。

### `packages/*/src/styles/main.css`（子项目 CSS 入口）

```css
@import 'tailwindcss';  /* 引入 TailwindCSS v4 所有工具类 */

@theme {
  /* 复制自 tailwind.base.css 的共享 token */
}

@layer base {
  /* 全局基础样式（reset、body 字体等） */
}
```

---

## 四、PostCSS 配置

### `postcss.config.base.js`（根目录，共享）

```
作用：定义 CSS 的处理管道，Vite 在编译 CSS 时自动调用
```

```js
import tailwindcss from '@tailwindcss/postcss'
import oklabFunction from '@csstools/postcss-oklab-function'

export default {
  plugins: [
    tailwindcss(),              // 处理 @import 'tailwindcss' 和 @theme{}
    oklabFunction({ preserve: true })
    // ↑ 把 oklch() 颜色转换为 rgb() fallback
    //   preserve: true = 保留原始 oklch 值，同时追加 rgb 兼容值
    //   原因：TailwindCSS v4 内部使用 oklch，旧版 Chrome（如 WebView）不支持
  ]
}
```

### `packages/*/postcss.config.js`（子项目）

```js
// 直接复用根配置，子项目无需重复定义
export { default } from '../../postcss.config.base.js'
```

**PostCSS 处理流程**：

```
.css 文件
  → @tailwindcss/postcss（扫描 HTML/TS/Vue 文件，生成用到的工具类）
  → oklabFunction（oklch 颜色转 rgb）
  → 最终 CSS 输出
```

---

## 五、ESLint 配置

### `eslint.config.base.js`（根目录，共享规则）

```
作用：定义代码质量检查规则，防止低级错误和风格不统一
```

> ESLint v9 采用 **Flat Config** 格式（单文件数组），不再是 `.eslintrc.json`。

```js
export default [
  js.configs.recommended,        // JS 基础规则（未使用变量、==vs=== 等）
  ...tseslint.configs.recommended, // TypeScript 规则（禁止 any、类型导入规范等）
  importPlugin.flatConfigs.recommended, // import 排序和去重
  prettierConfig,                // 关闭与 Prettier 冲突的格式规则（必须放最后）

  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',  // 禁止写 any
      'no-console': ['warn', { allow: ['warn', 'error'] }], // 只允许 console.warn/error
    }
  }
]
```

### `packages/vue-app/eslint.config.js`（Vue 专属）

```js
export default [
  ...baseConfig,                        // 继承根配置
  ...pluginVue.configs['flat/recommended'], // Vue 专属规则

  {
    rules: {
      'vue/component-api-style': ['error', ['script-setup']],
      // ↑ 强制使用 <script setup>，禁止 Options API
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      // ↑ 强制 .vue 文件的 block 顺序：script → template → style
    }
  }
]
```

### `packages/react-app/eslint.config.js`（React 专属）

```js
export default [
  ...baseConfig,
  pluginReact.configs.flat.recommended,  // React 规则
  {
    plugins: { 'react-hooks': pluginReactHooks },
    rules: {
      ...pluginReactHooks.configs.recommended.rules, // Hooks 使用规范
      'react/react-in-jsx-scope': 'off', // React 17+ 不需要手动 import React
    }
  }
]
```

---

## 六、Prettier 配置

### `.prettierrc`

```
作用：统一代码格式（缩进、引号、分号、换行等），与 ESLint 互补
```

> ESLint 管"代码质量"，Prettier 管"代码格式"，两者不重叠。

```json
{
  "semi": false,           // 不加分号（如 const a = 1 而非 const a = 1;）
  "singleQuote": true,     // 用单引号（如 'hello' 而非 "hello"）
  "trailingComma": "es5",  // 多行对象/数组最后一项加逗号（ES5 允许的地方）
  "printWidth": 100,       // 超过 100 字符自动换行
  "tabWidth": 2,           // 缩进 2 空格
  "endOfLine": "lf",       // 换行符用 LF（\n），兼容 Linux/Mac/Windows
  "arrowParens": "avoid"   // 单参数箭头函数不加括号（x => x 而非 (x) => x）
}
```

---

## 七、Vite 配置（Vue）

### `packages/vue-app/vite.config.ts`

```
作用：Vue 子项目的构建工具配置（开发服务器、路径别名、打包策略）
```

```ts
export default defineConfig({
  plugins: [vue()],
  // ↑ 启用 .vue 文件支持（SFC 解析、热更新等）

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
      // ↑ 路径别名：import { xx } from '@/utils/request' 
      //   → 实际指向 src/utils/request
    }
  },

  server: {
    port: 5173,   // 开发服务器端口（Vue 用 5173，React 用 5174，避免冲突）
    open: true,   // 启动后自动打开浏览器
  },

  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          // ↑ 代码分割：把这三个包打包到单独的 chunk 文件
          //   好处：这些库不会频繁变化，用户访问时可以长期缓存
          'element-plus': ['element-plus']
        }
      }
    }
  }
})
```

**代码分割原理**：

```
不分割：bundle.js (3MB)  → 每次发版用户都要重新下载 3MB
分割后：
  main.js (200KB)      → 业务代码，每次发版更新
  vue-vendor.js (1MB)  → Vue 框架，长期缓存不更新  ← 用户只下载一次
  element-plus.js (1.8MB) → UI 库，长期缓存        ← 用户只下载一次
```

---

## 八、Vite 配置（React）

### `packages/react-app/vite.config.ts`

```
作用：React 子项目的构建配置，结构与 Vue 版相同，差异如下
```

| 项 | Vue 版 | React 版 |
|:---|:---|:---|
| Plugin | `@vitejs/plugin-vue` | `@vitejs/plugin-react` |
| 端口 | `5173` | `5174` |
| manualChunks | `vue-vendor`、`element-plus` | `react-vendor`、`redux-vendor`、`antd` |

`@vitejs/plugin-react` 额外提供：
- React Fast Refresh（热更新时保留组件状态）
- 自动注入 JSX Runtime（不需要手动 `import React`）

---

## 九、lint-staged 配置

### `.lintstagedrc.json`

```
作用：在 git commit 前，只对"本次改动的文件"运行 lint 和格式化
      （不对整个项目跑，节省时间）
```

```json
{
  "packages/vue-app/src/**/*.{ts,vue}": [
    "eslint --fix",    // 自动修复可修复的 lint 错误
    "prettier --write" // 自动格式化代码
  ],
  "packages/react-app/src/**/*.{ts,tsx}": [
    "eslint --fix",
    "prettier --write"
  ]
}
```

**触发时机**：需要配合 `husky` 的 pre-commit hook 使用（见 tasks.md 任务 1.9）。

```
git commit
  → husky 触发 pre-commit hook
  → lint-staged 找出暂存区改动的文件
  → 只对这些文件运行 eslint + prettier
  → 有错误 → 拒绝提交（保护代码质量）
  → 无错误 → 提交成功
```

---

## 十、OpenSpec 配置

### `openspec/config.yaml`

```
作用：定义 AI 协作规范（不影响代码运行，只影响 AI 生成 artifact 的行为）
```

```yaml
schema: spec-driven   # 选用的工作流：proposal → specs → design → tasks

context: |            # 项目上下文，AI 生成文档时参考
  技术栈、目录约定...

rules:                # 每种 artifact 的生成约束
  proposal:
    - 必须包含 Non-Goals
  tasks:
    - 每个任务完成时间 ≤ 2 小时
```

**与代码的关系**：此文件只被 `openspec` CLI 读取，和 Vite/TS/ESLint 完全无关。

---

## 配置文件全局关系图

```
pnpm-workspace.yaml          ← Monorepo 子项目声明
package.json（根）            ← 快捷脚本 + pnpm 规则
  ├── tsconfig.base.json      ← TS 共享规则
  │     ├── vue-app/tsconfig.json
  │     └── react-app/tsconfig.json
  ├── postcss.config.base.js  ← PostCSS 共享插件
  │     ├── vue-app/postcss.config.js（re-export）
  │     └── react-app/postcss.config.js（re-export）
  ├── eslint.config.base.js   ← ESLint 共享规则
  │     ├── vue-app/eslint.config.js（extends + Vue 规则）
  │     └── react-app/eslint.config.js（extends + React 规则）
  ├── .prettierrc              ← 格式规则（两个子项目共用）
  ├── .lintstagedrc.json       ← commit 前自动 lint
  └── tailwind.base.css        ← 共享设计 Token（手动同步到子项目）

vue-app/vite.config.ts        ← Vue 构建配置（端口/别名/分割）
react-app/vite.config.ts      ← React 构建配置（端口/别名/分割）
```
