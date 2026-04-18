# OpenSpec 使用指南

> OpenSpec 是一套**规格驱动开发（Spec-Driven Development）**工具，
> 让 AI 在写代码之前先和你对齐"做什么、为什么做、怎么做"，避免反复返工。

---

## 一、核心概念

### 1.1 两个目录，职责分明

```
openspec/
├── specs/          ← 📖 已实现功能的"事实文档"（Source of Truth）
│                      随每次 archive 自动积累，初始为空
└── changes/        ← 📝 正在进行中的变更（WIP）
    ├── my-feature/ ← 每个 change 是一个独立文件夹
    └── archive/    ← 已完成的 change 归档在此
```

**类比理解：**
- `specs/` = Git 的 `main` 分支（稳定的当前状态）
- `changes/` = Git 的 `feature/*` 分支（开发中的草稿）

---

### 1.2 一个 Change 包含什么

```
openspec/changes/my-feature/
├── .openspec.yaml     ← 元数据（schema、状态），自动生成，勿手改
├── proposal.md        ← Why：为什么做、做什么、边界是什么
├── design.md          ← How：技术方案、架构决策、数据流
├── tasks.md           ← Steps：实现步骤清单（带 checkbox）
└── specs/             ← Delta：本次变更的验收规格
    └── user/
        └── spec.md
```

**Artifact 依赖顺序（必须按序生成）：**

```
proposal → specs + design → tasks → 实现
  Why         What   How     Steps
```

---

### 1.3 Tasks 任务状态标记

tasks.md 使用标准 Markdown checkbox，有 **4 种状态**：

```markdown
- [ ] 待执行（默认）
- [x] 已完成
- [~] 已跳过（暂不执行）
- [?] 存在疑问，需确认后再执行
```

> **注意**：`[~]` 和 `[?]` 是团队约定记号，Markdown 渲染时显示为选中，
> 但 OpenSpec CLI 只识别 `[ ]`（未完成）和 `[x]`（完成），
> 其他标记不影响工具判断，但便于你和 AI 识别任务意图。

---

## 二、完整工作流

```
/opsx:propose → /opsx:apply → /opsx:archive
   起草变更       实现任务       完成归档
```

### Step 1：起草变更（Propose）

```bash
# 方式 A：用斜杠命令（推荐，AI 自动生成所有 artifact）
/opsx:propose "vue-app: 新增用户管理模块"

# 方式 B：用 CLI 手动创建目录，再让 AI 逐个生成
openspec new change "add-user-module"
openspec status --change "add-user-module"
```

### Step 2：执行任务（Apply）

```bash
# 让 AI 按 tasks.md 逐项实现
/opsx:apply

# 或手动执行，自己写代码，手动勾选 tasks.md
```

### Step 3：完成归档（Archive）

```bash
/opsx:archive
# Delta spec 合并进 openspec/specs/，change 移入 archive/
```

---

## 三、CLI 命令速查

```bash
# ── 初始化 ──────────────────────────────────────────────
openspec init                                  # 项目初始化（生成 .agent/ 和 openspec/）

# ── 变更管理 ────────────────────────────────────────────
openspec new change "my-feature"              # 创建新 change
openspec status --change "my-feature"         # 查看 artifact 完成状态
openspec status --change "my-feature" --json  # JSON 格式（AI 使用）

# ── Artifact 操作 ────────────────────────────────────────
openspec instructions proposal --change "my-feature" --json   # 获取 proposal 生成指令
openspec instructions design --change "my-feature" --json
openspec instructions specs --change "my-feature" --json
openspec instructions tasks --change "my-feature" --json

# ── Schema 管理 ──────────────────────────────────────────
openspec schema which --all                   # 查看所有可用 schema
openspec schema fork spec-driven my-schema    # 从内置 schema Fork 一个自定义版本

# ── 更新 ────────────────────────────────────────────────
openspec update                               # 更新 .agent/ 技能和命令
```

---

## 四、Tasks 任务管理详解

### 4.1 手动勾选/取消任务

直接编辑 `tasks.md` 文件修改 checkbox 即可，无需任何命令：

```markdown
# 标记已完成（手动完成了某个任务）
- [x] 1.1 创建 pnpm-workspace.yaml

# 取消勾选（需要重新执行）
- [ ] 1.1 创建 pnpm-workspace.yaml

# 标记跳过（暂不执行，后续再说）
- [~] 1.9 安装 husky pre-commit hook（暂跳过，上线前再配置）

# 标记存疑（需要先确认）
- [?] 2.5 创建 eslint.config.js（确认 eslint-plugin-vue 版本后执行）
```

### 4.2 告诉 AI 只执行部分任务

在对话中直接说明即可，AI 会识别 checkbox 状态：

```
"帮我执行 tasks.md 中第 1 组的任务（1.1 到 1.10）"
"跳过 1.9 husky 的配置，先执行其他的"
"只执行 vue-app 相关的任务（第 2 组），react-app 先不做"
"帮我执行所有 [ ] 未完成的任务"
```

### 4.3 AI 执行时的顺序策略

| 场景 | 说明 |
|:---|:---|
| `[x]` 已完成 | AI 自动跳过，不重复执行 |
| `[ ]` 未完成 | AI 按顺序执行 |
| `[~]` 跳过标记 | AI 识别后跳过（需在对话中说明让 AI 尊重此标记） |
| 指定范围 | 直接在对话中说"只执行 2.1 到 2.5" |

### 4.4 任务执行一半想暂停

任务执行到一半可以随时喊停，下次继续时告诉 AI：
```
"继续执行 tasks.md，从 2.8 开始"
"帮我看看 tasks.md 还有哪些 [ ] 未完成的任务"
```

---

## 五、Specs Delta 格式

`specs/` 下的文件描述**增量变更**，用三个固定 section：

```markdown
## ADDED Requirements        ← 新增的行为
## MODIFIED Requirements     ← 修改的行为（注明原来是什么）
## REMOVED Requirements      ← 删除的行为（注明原因）
```

**Archive 时**，OpenSpec 自动把这些 delta 合并进 `openspec/specs/` 对应文件。

---

## 六、config.yaml 配置说明

```yaml
# openspec/config.yaml

# 选择工作流 schema
schema: spec-driven   # 内置：proposal → specs → design → tasks

# 项目上下文（注入到所有 artifact 生成提示词中）
context: |
  技术栈、目录约定、接口规范等...
  AI 生成 artifact 时会参考这些信息

# 每个 artifact 的专属规则
rules:
  proposal:
    - 必须包含 Non-Goals 章节
  design:
    - 必须说明状态管理方案
  tasks:
    - 每个任务完成时间 ≤ 2 小时
```

> **关键**：`context` 和 `rules` 是 AI 的约束条件，不会直接写入生成的 artifact 文件中。

---

## 七、常见问题

### Q: 生成的 tasks.md 有任务我不想要，怎么处理？

**方法 A（推荐）**：直接编辑 `tasks.md`，删除或标记 `[~]`，告诉 AI 跳过。

**方法 B**：在对话中说"这个任务不需要，忽略它"，AI 会在执行时跳过。

---

### Q: 可以同时进行多个 change 吗？

可以，每个 change 是独立的文件夹：

```bash
openspec new change "add-user-module"
openspec new change "fix-login-bug"
# 两个 change 并行存在，互不干扰
```

---

### Q: change 执行完了怎么收尾？

```bash
/opsx:archive
# 1. delta specs 合并进 openspec/specs/
# 2. change 文件夹移入 openspec/changes/archive/
# 3. 保留完整上下文（proposal/design/tasks）供未来查阅
```

---

### Q: 如何查看已归档的历史变更？

```
openspec/changes/archive/
├── 2025-04-18-init-monorepo-setup/
│   ├── proposal.md   ← 当时为什么做
│   ├── design.md     ← 当时怎么设计的
│   └── tasks.md      ← 当时做了什么
└── 2025-05-01-add-user-module/
```

---

### Q: tasks.md 里 `[x]` 的任务 AI 会重复执行吗？

不会。`/opsx:apply` 时 AI 会读取 tasks.md，自动跳过所有 `[x]` 已完成的任务，
只处理 `[ ]` 未完成的任务。

---

### Q: 想修改已生成的 artifact 怎么办？

直接编辑对应的 md 文件即可，OpenSpec 不锁定文件内容。
编辑后告诉 AI "design.md 我更新了，请重新生成 tasks.md"。

---

## 八、本项目 OpenSpec 目录一览

```
openspec/
├── config.yaml                              ← 项目配置（context + rules）
├── specs/                                   ← 已实现功能的规格文档（archive 后自动生成）
└── changes/
    ├── init-monorepo-setup/                 ← 当前进行中的变更
    │   ├── proposal.md
    │   ├── design.md
    │   ├── tasks.md
    │   └── specs/monorepo-foundation/spec.md
    └── archive/                             ← 已完成变更的历史归档
```

---

## 九、推荐工作习惯

```
1. 想做新功能时，先 /opsx:propose，不要直接让 AI 写代码
2. 收到 proposal 后，review 一遍再说"开始执行"
3. 执行过程中遇到分歧，更新 design.md，不要靠口头沟通
4. 功能上线后及时 /opsx:archive，保持 changes/ 干净
5. 翻历史时看 archive/，比翻 git log 更直观
```
