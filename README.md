# Vue Antd Admin

这是一个基于 **Vue 3**、**TypeScript**、**Vite** 和 **Ant Design Vue 4.x** 构建的企业级后台管理系统模板。当前主应用位于仓库根目录，入口链路为 `index.html` -> `src/main.ts` -> `src/App.vue`，并通过 Vue Router、Vue I18n、Mock API 和测试配置组成完整的前端开发框架。

## 1. 项目框架分析

### 1.1 主应用技术栈

| 分类 | 技术/库 | 说明 |
| --- | --- | --- |
| 前端框架 | Vue 3 Composition API | 单文件组件为主，入口为 `src/main.ts` |
| 开发语言 | TypeScript | `vue-tsc -b` 负责构建前类型检查 |
| 构建工具 | Vite 8 | `vite.config.ts` 注册 Vue 与 Mock 插件 |
| UI 组件库 | Ant Design Vue 4.x | 在 `src/main.ts` 全局注册，`App.vue` 使用 `ConfigProvider` 注入主题色 |
| 路由 | Vue Router 5 | `src/router/index.ts` 使用 History 模式和登录守卫 |
| 国际化 | Vue I18n 9 | `src/i18n/` 提供中英文语言包，默认 `zh-CN` |
| 数据模拟 | Mock.js + vite-plugin-mock | `mock/` 下按业务模块定义 `/api` 接口 |
| 可视化/编辑 | ECharts、Quill、G6、xlsx | 支持图表、富文本、关系图、导入导出等业务能力 |
| 测试 | Vitest + Vue Test Utils、Playwright | 单元测试在 `src/tests/`，E2E 测试在 `e2e/` |

### 1.2 应用启动流程

1. 浏览器加载根目录 `index.html`，页面挂载点为 `#app`。
2. `src/main.ts` 创建 Vue 应用，并注册：
   - Ant Design Vue 全局组件库；
   - `src/router/index.ts` 中定义的路由；
   - `src/i18n/index.ts` 中定义的国际化实例。
3. `src/App.vue` 使用 `a-config-provider` 注入当前主题色，并渲染 `router-view`。
4. 页面通过原生 `fetch('/api/...')` 调用接口；开发环境由 `vite-plugin-mock` 拦截并返回 `mock/` 中的数据。

### 1.3 路由与权限

`src/router/index.ts` 使用 `createWebHistory()` 创建 History 模式路由。关键页面如首页、登录页、404 页同步加载，其余业务页面通过 `defineAsyncComponent` 懒加载。

当前登录是前端模拟实现：登录状态保存在 `localStorage.isLoggedIn`。路由守卫规则如下：

- 未登录访问非 `/login` 页面时，跳转到登录页；
- 已登录访问 `/login` 时，跳转到首页；
- 登录页默认账号为 `admin`，密码为 `123456`。

### 1.4 数据与 Mock 接口

项目没有集中式状态管理库，各业务页面主要使用 Vue 的 `ref` / `reactive` 管理本地状态，并通过 `fetch` 调用接口。

开发环境的 Mock 接口由 `vite.config.ts` 中的 `viteMockServe({ mockPath: 'mock', enable: true })` 启用，接口约定详见 [API.md](./API.md)。主要 Mock 文件包括：

- `mock/user.ts`：用户管理；
- `mock/role.ts`：角色管理；
- `mock/log.ts`：日志管理；
- `mock/kanban.ts`：看板数据；
- `mock/form.ts`：表单设计；
- `mock/report.ts`：报告编辑；
- `mock/material.ts`：物料优选。

生产环境默认不使用 Mock 数据，部署时通常需要将 `/api` 反向代理到真实后端服务。

### 1.5 构建策略

`vite.config.ts` 对生产构建做了手动分包配置：

- `ant-design`：Ant Design Vue；
- `echarts`：图表库；
- `vue-ecosystem`：Vue、Vue Router、Vue I18n；
- `quill`：富文本编辑器；
- `xlsx`：表格导入导出。

构建启用了 CSS 代码分割和 `terser` 压缩，产物默认输出到 `dist/`。

## 2. 核心功能

- **用户管理**：CRUD、搜索、筛选、批量导入、数据导出。
- **角色管理**：角色定义、权限模拟、导入导出。
- **日志管理**：按名称和日期范围进行模糊搜索。
- **研发测试看板**：看板任务、状态流转与评论能力。
- **流程化表单设计**：动态表单配置与预览。
- **报告编辑器**：Quill 富文本编辑、ECharts 图表配置。
- **物料优选**：物料选择、关系图展示与图表分析。
- **国际化**：中英文切换，语言包位于 `src/i18n/locales/`。
- **动态主题**：基于 Ant Design Vue `ConfigProvider` 的主题色切换。

## 3. 快速开始

### 3.1 环境要求

- **Node.js**：v20.x 或更高版本
- **包管理器**：pnpm（推荐）

### 3.2 本地启动

```bash
# 1. 克隆或下载项目后进入目录
cd vue-antd-project

# 2. 安装依赖
pnpm install

# 3. 启动开发服务器
pnpm dev
```

Vite 未在 `vite.config.ts` 中固定端口时，默认访问地址通常为 `http://localhost:5173`。默认登录账号：`admin`，密码：`123456`。

### 3.3 常用命令

```bash
# 构建生产版本
pnpm build

# 预览生产构建
pnpm preview

# 运行单元测试
pnpm exec vitest run

# 运行 E2E 测试
pnpm exec playwright test
```

> 注意：当前 `package.json` 只声明了 `dev`、`build`、`preview` 三个脚本，测试命令需要通过 `pnpm exec` 直接调用。

## 4. 目录结构

```text
vue-antd-project/
├── index.html              # 主应用 HTML 入口
├── public/                 # 静态资源
├── src/                    # Vue 主应用源码
│   ├── main.ts             # 应用 bootstrap，注册 Antd、Router、I18n
│   ├── App.vue             # 根组件，注入主题并渲染 router-view
│   ├── router/             # 路由配置与登录守卫
│   ├── i18n/               # 国际化配置与中英文语言包
│   ├── views/              # 页面级业务组件
│   ├── components/         # 公共组件与业务复用组件
│   ├── utils/              # 主题、图表、工具函数
│   └── tests/              # Vitest 单元测试与 setup
├── mock/                   # vite-plugin-mock 接口定义
├── e2e/                    # Playwright E2E 测试用例
├── vite.config.ts          # Vite、Mock 插件与构建分包配置
├── vitest.config.ts        # Vitest 配置
├── playwright.config.ts    # Playwright 配置
├── DEPLOY.md               # 部署文档
├── TECHNICAL.md            # 技术细节文档
└── API.md                  # Mock 接口文档
```

### 4.1 页面模块

| 路由 | 页面文件 | 说明 |
| --- | --- | --- |
| `/login` | `src/views/Login.vue` | 登录页，公开路由 |
| `/` | `src/views/Home.vue` | 首页与数据看板 |
| `/users` | `src/views/UserManagement.vue` | 用户管理 |
| `/roles` | `src/views/RoleManagement.vue` | 角色管理 |
| `/logs` | `src/views/LogManagement.vue` | 日志管理 |
| `/kanban` | `src/views/KanbanBoard.vue` | 研发测试看板 |
| `/form-designer` | `src/views/FormDesigner.vue` | 表单设计器 |
| `/report-editor` | `src/views/ReportEditor.vue` | 报告编辑器 |
| `/material-selector` | `src/views/MaterialSelector.vue` | 物料优选 |

公共布局主要由 `src/components/MainLayout.vue` 承载，包括侧边菜单、主题色切换、语言切换和个人中心入口。

## 5. 并存目录说明

本仓库以根目录的 **Vue 3 + Ant Design Vue** 应用为主。下面这些目录目前不参与根应用的安装、开发和构建链路，使用前需要单独评估：

| 目录 | 内容 | 当前关系 |
| --- | --- | --- |
| `client/` | React + wouter + shadcn/ui 风格的脚手架代码 | 无独立 `package.json`，根构建脚本未接入 |
| `server/` | Express 静态资源服务示例 | 根依赖未声明 `express`，也没有启动脚本 |
| `design/` | Docflow/Element Plus 设计规范和静态预览 | 可作为视觉参考，不是主应用运行时依赖 |
| `shared/` | 共享常量 | 当前主要被 `client/` 引用，Vue 主应用未使用 |
| `docflow-html-design/` | AI 辅助 HTML 原型规范 | 文档资产，非应用代码 |
| `patches/` | `wouter` 补丁文件 | 对应 `client/` 目录，当前根项目未配置启用 |

## 6. 已知差异与注意事项

- `pnpm-workspace.yaml` 只包含构建许可配置，没有声明 workspace packages，因此当前不按 monorepo 多包工程运行。
- `playwright.config.ts` 使用 `http://localhost:3000` 作为 E2E 地址，但 Vite 默认端口是 `5173`；如需稳定运行 E2E，应统一 Vite 端口或 Playwright 配置。
- 项目尚未集成 Pinia/Vuex 等全局状态管理库；当前以页面本地状态和接口数据为主。
- 登录与权限为前端模拟逻辑，不等同于真实后端鉴权。
- History 模式部署需要 Web 服务器配置 `try_files`，详见 [DEPLOY.md](./DEPLOY.md)。

## 7. 文档参考

- [部署指南](./DEPLOY.md)
- [技术细节](./TECHNICAL.md)
- [API 接口文档](./API.md)

---

**作者**: ANUOVISION

**日期**: 2026年3月31日
