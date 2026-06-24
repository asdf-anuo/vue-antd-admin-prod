# Vue Antd Admin

这是一个基于 **Vue 3** 和 **Ant Design Vue 4.x** 构建的企业级后台管理系统模板。项目集成了现代前端开发的最佳实践，旨在提供一个功能完备、结构清晰、易于扩展的开发起点。

## 1. 核心特性

*   **技术栈**: Vue 3 (Composition API) + TypeScript + Vite + Ant Design Vue 4.x。
*   **国际化 (i18n)**: 全站支持中英文切换，覆盖所有业务模块。
*   **动态主题**: 支持多种预设主题色实时切换，基于 Ant Design 的 `ConfigProvider` 实现。
*   **数据可视化**: 集成 `ECharts` 展示用户增长趋势和活跃度分布。
*   **功能模块**:
    *   **用户管理**: 支持 CRUD、搜索、筛选、批量导入、数据导出。
    *   **角色管理**: 支持角色定义、权限模拟、导入导出。
    *   **日志管理**: 支持按名称和日期范围进行模糊搜索。
*   **权限与安全**:
    *   独立的登录页面，支持路由守卫。
    *   个人中心支持信息修改及强密码校验。
*   **测试与质量**:
    *   **单元测试**: 使用 `Vitest` + `Vue Test Utils`。
    *   **E2E 测试**: 使用 `Playwright`。
*   **数据模拟**: 集成 `Mock.js` 和 `vite-plugin-mock`，实现前后端分离开发。

## 2. 快速开始

### 2.1 环境要求

*   **Node.js**: v20.x 或更高版本
*   **包管理器**: pnpm (推荐)

### 2.2 本地启动

```bash
# 1. 克隆或下载项目后进入目录
cd vue-antd-project

# 2. 安装依赖
pnpm install

# 3. 启动开发服务器
pnpm dev
```

启动后，访问 `http://localhost:3000` 即可预览。默认登录账号：`admin`，密码：`123456`。

### 2.3 常用命令

*   **构建生产版本**: `pnpm build`
*   **运行单元测试**: `pnpm vitest run`
*   **运行 E2E 测试**: `pnpm exec playwright test`

## 3. 目录结构

```text
vue-antd-project/
├── mock/               # Mock 接口定义
├── e2e/                # E2E 测试用例
├── src/
│   ├── i18n/           # 国际化配置与语言包
│   ├── router/         # 路由配置
│   ├── views/          # 页面组件 (Home, User, Role, Log, Login)
│   ├── components/     # 公共组件 (MainLayout)
│   ├── utils/          # 工具函数 (theme, validation, format)
│   └── tests/          # 单元测试与 Setup 文件
├── vite.config.ts      # Vite 配置
├── vitest.config.ts    # Vitest 配置
├── playwright.config.ts # Playwright 配置
├── DEPLOY.md           # 部署文档
├── TECHNICAL.md        # 技术文档
└── API.md              # 接口文档
```

## 4. 文档参考

*   [部署指南](./DEPLOY.md)
*   [技术细节](./TECHNICAL.md)
*   [API 接口文档](./API.md)

---

**作者**: ANUOVISION
**日期**: 2026年3月31日
