# 项目技术文档

## 1. 项目概述

本项目是一个基于 Vue 3 和 Ant Design Vue 构建的企业级管理系统前端模板。它集成了现代前端开发的最佳实践，包括 TypeScript、Vite、Vue Router、国际化、Mock 数据、单元测试和 E2E 测试，并提供了用户管理和角色管理等核心功能模块。

## 2. 技术栈

*   **前端框架**: Vue 3 (Composition API)
*   **UI 组件库**: Ant Design Vue 4.x
*   **构建工具**: Vite
*   **语言**: TypeScript
*   **路由管理**: Vue Router (History 模式)
*   **状态管理**: (本项目未集成，可根据需求选择 Pinia 或 Vuex)
*   **国际化**: Vue I18n 9.x
*   **数据模拟**: Mock.js + vite-plugin-mock
*   **数据导出/导入**: xlsx
*   **单元测试**: Vitest + Vue Test Utils
*   **E2E 测试**: Playwright
*   **包管理器**: pnpm (推荐)

## 3. 架构设计

本项目采用组件化、模块化的设计思想，将功能划分为独立的组件和模块，并通过 Vue Router 进行页面导航。数据流采用单向数据流，通过 `fetch` API 与后端（Mock 数据）进行交互。整体架构旨在提高代码的可读性、可维护性和可扩展性。

### 3.1 模块划分

*   **`src/views`**: 存放主要页面组件，如 `Home.vue`, `NotFound.vue`, `UserManagement.vue`, `RoleManagement.vue`。
*   **`src/components`**: 存放可复用的通用组件。
*   **`src/router`**: 存放 Vue Router 的路由配置。
*   **`src/i18n`**: 存放国际化相关的配置和语言包。
*   **`mock`**: 存放 Mock 数据接口定义。
*   **`src/tests`**: 存放单元测试文件。
*   **`e2e`**: 存放 E2E 测试文件。
*   **`src/utils`**: 存放通用工具函数。

### 3.2 数据交互

项目通过原生的 `fetch` API 与后端进行数据交互。在开发环境中，`vite-plugin-mock` 会拦截 `/api` 开头的请求，并返回 `mock` 目录下定义的模拟数据。生产环境则会直接请求真实的后端接口。

## 4. 核心功能实现

### 4.1 国际化 (i18n)

*   **集成**: 使用 `vue-i18n` 库，通过 `createI18n` 初始化。
*   **语言包**: 语言文件（`zh-CN.json`, `en-US.json`）存放在 `src/i18n/locales` 目录下。
*   **使用**: 在组件中通过 `useI18n()` 钩子获取 `t` 函数进行文本国际化，并通过 `locale` 响应式变量切换语言。

### 4.2 用户管理模块

*   **页面**: `src/views/UserManagement.vue`。
*   **功能**: 用户列表展示、添加、编辑、删除、搜索、筛选、批量导入、数据导出。
*   **权限控制**: 模拟角色切换（管理员/普通用户），控制操作按钮的可见性。
*   **数据**: 通过 `/api/users` 接口与 Mock 数据交互。

### 4.3 角色管理模块

*   **页面**: `src/views/RoleManagement.vue`。
*   **功能**: 角色列表展示、添加、编辑、删除、搜索、批量导入、数据导出。
*   **数据**: 通过 `/api/roles` 接口与 Mock 数据交互。

### 4.4 数据导入/导出

*   **库**: 使用 `xlsx` 库进行 Excel/CSV 文件的读写。
*   **导出**: 将表格数据转换为 JSON 数组，再使用 `XLSX.utils.json_to_sheet` 和 `XLSX.writeFile` 生成并下载文件。
*   **导入**: 使用 `FileReader` 读取上传文件，`XLSX.read` 解析文件内容，`XLSX.utils.sheet_to_json` 转换为 JSON 数组，然后遍历调用 API 进行数据提交。

### 4.5 单元测试 (Vitest)

*   **框架**: `Vitest`，结合 `Vue Test Utils` 进行组件测试。
*   **配置**: `vitest.config.ts` 配置 `jsdom` 环境，并引入 `src/tests/setup.ts` 模拟浏览器 API。
*   **示例**: `src/tests/UserManagement.test.ts` 包含组件渲染和交互测试。

### 4.6 E2E 测试 (Playwright)

*   **框架**: `Playwright`，用于模拟真实用户场景。
*   **配置**: `playwright.config.ts` 配置测试目录、baseURL 和 `webServer`。
*   **示例**: `e2e/basic.spec.ts` 包含页面导航和元素可见性测试。

## 5. 开发与部署

### 5.1 开发环境

1.  **安装依赖**: `pnpm install`
2.  **启动开发服务器**: `pnpm dev`

### 5.2 生产部署

1.  **构建项目**: `pnpm build`，生成 `dist` 目录。
2.  **Nginx 配置**: 参考 `DEPLOY.md` 中的 Nginx 配置示例，确保 `try_files` 正确配置以支持 History 模式路由。

## 6. 扩展性

本项目为后续功能扩展提供了良好的基础：

*   **状态管理**: 可轻松集成 Pinia 或 Vuex。
*   **后端集成**: 切换到真实后端 API 仅需修改 `fetch` 请求地址，或移除 `vite-plugin-mock` 配置。
*   **更多模块**: 可在此基础上快速开发其他业务模块。

---

**作者**: Manus AI
**日期**: 2026年3月31日
