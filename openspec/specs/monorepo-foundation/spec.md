# Spec: Monorepo Foundation

> 来源：change `init-monorepo-setup` 同步于 2026-04-20

## Requirement: Monorepo 根目录可安装依赖
pnpm install 在根目录执行后，根目录及所有子项目的依赖 SHALL 均被正确安装到统一的 node_modules。

### Scenario: 首次安装
- **WHEN** 在根目录执行 `pnpm install`
- **THEN** node_modules 创建成功，无报错

---

## Requirement: 子项目可独立启动
每个子项目 SHALL 可通过 filter 命令独立启动开发服务器，互不干扰。

### Scenario: 启动 Vue 子项目
- **WHEN** 执行 `pnpm --filter vue-app dev`
- **THEN** Vite 开发服务器启动，浏览器可访问 http://localhost:5173

### Scenario: 启动 React 子项目
- **WHEN** 执行 `pnpm --filter react-app dev`
- **THEN** Vite 开发服务器启动，浏览器可访问 http://localhost:5174

---

## Requirement: TailwindCSS v4 工具类可用
两个子项目的组件中 MUST 可以使用 TailwindCSS utility class，且共享主题颜色变量生效。

### Scenario: 使用 Tailwind class
- **WHEN** 在 Vue/React 组件中添加 `class="text-primary bg-white p-4"`
- **THEN** 样式正确渲染，`--color-primary` 变量值生效

### Scenario: 旧版浏览器兼容
- **WHEN** 在不支持 oklch 的浏览器中打开
- **THEN** 颜色 fallback 为 rgb 值，不出现样式丢失

---

## Requirement: Axios 请求封装可用
两个子项目的 `src/utils/request.ts` MUST 提供统一的 HTTP 请求方法，含 Token 注入和响应统一处理。

### Scenario: 携带 Token 请求
- **WHEN** localStorage 中存有 token，发起任意 API 请求
- **THEN** 请求头自动包含 `Authorization: Bearer <token>`

### Scenario: 业务错误处理
- **WHEN** 服务器返回 `{ code: 1001, message: "无权限" }`
- **THEN** Promise reject，message 可被调用方 catch 展示

### Scenario: 401 自动登出
- **WHEN** 服务器返回 HTTP 401
- **THEN** 清除本地 token，自动跳转登录页

---

## Requirement: i18n 多语言入口可用
两个子项目 SHALL 在应用启动时初始化 i18n，默认语言为中文，组件中可通过 `t()` 函数调用翻译。

### Scenario: 中文默认
- **WHEN** 应用首次加载，未设置语言偏好
- **THEN** 界面显示中文文案

### Scenario: 切换语言
- **WHEN** 调用语言切换方法并传入 `'en-US'`
- **THEN** 界面文案切换为英文

---

## Requirement: ESLint 代码校验可用
提交代码前 MUST 自动运行 ESLint，不符合规范的代码 SHALL 阻止提交。

### Scenario: 存在 any 类型
- **WHEN** 代码中使用了 `any` 类型，执行 git commit
- **THEN** lint-staged 报错，commit 被阻止

### Scenario: 未使用变量
- **WHEN** 声明了但未使用的变量，执行 git commit
- **THEN** lint-staged 报错，commit 被阻止
