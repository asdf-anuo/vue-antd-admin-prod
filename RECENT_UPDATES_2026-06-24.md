# Recent Updates - 2026-06-24

## 1) 本地开发启动问题排查与修复

- 现象：
  - `npm run dev` 无法启动，先后出现 `vite` 缺失、`rolldown binding` 缺失、`esbuild` 缺失等问题。
- 结论：
  - 主要由依赖安装不完整、`npm/pnpm` 混用、Node 版本/路径不一致引起。
- 处理：
  - 重装依赖并补齐关键依赖（含 `@rolldown/binding-win32-x64-msvc`、`esbuild`）。
  - 使用系统 Node 路径运行后，Vite 可正常启动。
- 影响：
  - 开发环境可稳定运行，访问地址为 `http://localhost:5173/`。

---

## 2) 报告编辑器功能补全（Report Editor）

### 2.1 新增报告 Mock API

- 新增文件：`mock/report.ts`
- 覆盖接口：
  - `GET /api/reports`
  - `GET /api/reports/:id`
  - `POST /api/reports`
  - `PUT /api/reports/:id`
  - `GET /api/reports/templates`
  - `GET /api/reports/chart-data`
  - `GET /api/reports/:id/revisions`
  - `POST /api/reports/:id/revisions`
  - `POST /api/reports/:id/revisions/:revisionId/restore`
- 能力：
  - 报告 CRUD（含标题/内容/更新时间）
  - 模板加载（中英文）
  - 修订历史与恢复
  - 图表模拟数据返回

### 2.2 报告编辑器页面增强

- 更新文件：`src/views/ReportEditor.vue`
- 新增能力：
  - 报告列表加载与切换
  - 新建报告、保存报告
  - 模板应用
  - 批注新增、修订历史查看、版本恢复
  - 导出 HTML 报告
  - 图表“插入 + 编辑”能力接入
- 交互优化：
  - 支持双击已插入图表进入编辑
  - 增加“图表可双击编辑”提示文案

### 2.3 图表渲染核心能力重构

- 更新文件：`src/utils/reportChart.ts`
- 关键变更：
  - 定义 `ChartConfig` 结构（类型、标题、颜色、高度、坐标轴、数据、图例、网格等）
  - 自定义 Quill blot（`reportChart`）保存完整图表配置
  - 从 DOM 节点反序列化图表配置并渲染
  - 统一构建 ECharts option（line/bar/pie）
  - 支持 resize / dispose / 复渲染

### 2.4 新增图表配置弹窗组件

- 新增文件：`src/components/ChartConfigModal.vue`
- 功能：
  - 在插入前配置图表（X/Y 轴、Y 轴最值、颜色、高度、平滑、图例、网格）
  - 支持 line/bar/pie 三类数据编辑
  - 实时预览图表效果
  - 编辑模式与新建模式复用

### 2.5 国际化文案补充

- 更新文件：
  - `src/i18n/locales/zh-CN.json`
  - `src/i18n/locales/en-US.json`
- 新增文案：
  - 图表编辑相关（轴、数据、预览、提示）
  - 报告保存/加载/修订相关
  - 双击编辑提示等

---

## 3) 左侧菜单图标修复

- 更新文件：`src/components/MainLayout.vue`
- 问题：
  - “看板管理 / 表单设计 / 报告编辑 / 物料优选”菜单项已写 icon 标签，但缺少图标组件 import。
- 修复：
  - 补充导入：
    - `AppstoreOutlined`
    - `FormOutlined`
    - `FileWordOutlined`
    - `ShoppingOutlined`
- 结果：
  - 上述四个菜单图标正常显示。

---

## 涉及文件总览

- `mock/report.ts`（新增）
- `src/components/ChartConfigModal.vue`（新增）
- `src/views/ReportEditor.vue`（更新）
- `src/utils/reportChart.ts`（更新）
- `src/i18n/locales/zh-CN.json`（更新）
- `src/i18n/locales/en-US.json`（更新）
- `src/components/MainLayout.vue`（更新）

---

## 快速回归建议

1. 启动项目后进入“报告编辑”页面。
2. 验证报告新建、保存、切换、模板应用。
3. 验证图表插入：
   - 在弹窗中配置 X/Y 轴及数据
   - 检查实时预览是否符合预期
4. 双击编辑器内图表，确认可再次编辑并生效。
5. 验证修订历史、恢复版本、导出 HTML。
6. 检查左侧四个菜单图标显示是否正常。

---

## 4) 表单设计页面功能完善（Form Designer）

### 4.1 动态表单字段能力增强

- 更新文件：`src/views/FormDesigner.vue`
- 关键变更：
  - 字段模型扩展为：`label`、`key`、`type`、`required`、`placeholder`、`options`
  - 支持字段类型：文本、数字、下拉、日期、多行文本
  - 下拉字段支持逗号分隔的选项编辑
  - “添加字段”按钮调整为字段区右侧（与设计图一致）

### 4.2 版本对比功能完善

- 更新文件：`src/views/FormDesigner.vue`
- 功能：
  - 可选择表单并加载版本列表
  - 支持选择两个版本进行对比
  - 对比状态包含：`新增 / 删除 / 修改 / 无变化`

### 4.3 多附件上传与预览

- 更新文件：`src/views/FormDesigner.vue`
- 功能：
  - 支持多附件本地选择（`beforeUpload: false`）
  - 支持点击附件预览（新窗口打开）
  - 增加上传提示文案

### 4.4 新增表单 Mock 接口

- 新增文件：`mock/form.ts`
- 覆盖接口：
  - `GET /api/forms`
  - `POST /api/forms`
  - `PUT /api/forms/:id`
  - `DELETE /api/forms/:id`
  - `GET /api/forms/:id/versions`
- 能力：
  - 表单数据 CRUD
  - 保存时自动生成新版本快照

### 4.5 表单设计国际化补充

- 更新文件：
  - `src/i18n/locales/zh-CN.json`
  - `src/i18n/locales/en-US.json`
- 新增文案：
  - 字段键名、占位提示、必填、字段校验、版本对比状态、上传提示等

---

## 5) 物料优选页面功能完善（Material Selector）

### 5.1 列表页能力升级

- 更新文件：`src/views/MaterialSelector.vue`
- 关键变更：
  - 接入接口拉取数据（替代页面硬编码数据）
  - 新增筛选项：供应商、库存状态、价格区间
  - 支持一键重置筛选
  - 增加统计信息区（筛选结果、库存分布）

### 5.2 表格交互增强

- 更新文件：`src/views/MaterialSelector.vue`
- 功能：
  - 价格 / 库存排序
  - 受控分页
  - 行选择与批量导出 CSV
  - 分类与库存状态可视化展示（tag）

### 5.3 业务操作完善

- 更新文件：`src/views/MaterialSelector.vue`
- 功能：
  - “查看”改为详情抽屉展示完整属性
  - 替代料弹窗保留并优化数据来源
  - 关系图弹窗统一为 `v-model:open`

### 5.4 新增物料 Mock 接口

- 新增文件：`mock/material.ts`
- 覆盖接口：
  - `GET /api/materials`

### 5.5 物料优选国际化补充

- 更新文件：
  - `src/i18n/locales/zh-CN.json`
  - `src/i18n/locales/en-US.json`
- 新增文案：
  - 供应商筛选、库存状态、价格区间、统计信息、物料详情等

---

## 新增/更新文件补充（本次追加）

- `mock/form.ts`（新增）
- `mock/material.ts`（新增）
- `src/views/FormDesigner.vue`（更新）
- `src/views/MaterialSelector.vue`（更新）
- `src/i18n/locales/zh-CN.json`（更新）
- `src/i18n/locales/en-US.json`（更新）
