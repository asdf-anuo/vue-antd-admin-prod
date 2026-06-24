---
name: docflow-html-design
description: 在编辑本仓库静态 HTML 原型时强制对齐 Docflow 前端设计系统。在创建或修改 .html 页面、横幅、表格、表单、弹窗、标签、分页、侧栏时自动使用；触发词：design、DESIGN.md、preview、Docflow 原型、报告模板建模、字段管理、模板管理、element-rewrite、设计令牌。
---

# Docflow HTML 原型 × 设计系统

## 必读来源（按优先级）

1. **`design/design/DESIGN.md`**：氛围、色板、排版层级、表格/表单/对话框与 `element-rewrite` 对齐方式、禁忌项。  
2. **`design/design/TOKENS.md`**：色值、间距刻度、圆角、阴影、布局尺寸速查。  
3. **`design/design/preview.html`**：静态参考实现（`:root` CSS 变量、`table.data`、`docflow-table` 列表区、`ep-btn`/`k-table-pagination`、`tabs`、`dialog-mock`、`tag-*` 等）。**改页面时对照此文件，而不是凭感觉写样式。**

## 开始前自检

- [ ] `:root` 已包含与 `preview.html` 一致的令牌名（至少 `--primary`、`--primary-hover`、`--primary-plain`、`--primary-border`、`--text`、`--text-secondary`、`--surface`、`--surface-alt`、`--page-bg`、`--border*`、`--gradient`、`--shadow-*`、`--radius-*`、`--navbar-h`、`--sidebar-w`）。
- [ ] **禁止**在未对照设计文档的前提下引入 Tailwind 式灰阶（如 `#111827`、`#6b7280`、`#9ca3af`）作主文本色；改用 `--text`、`--text-secondary`、`--text-placeholder` 或 `TOKENS.md` 对应语义。
- [ ] **表格**：优先采用 `preview.html` 中 **`docflow-table` 语义**——仅底部分隔线、表头 `#f5f7fa`、表头字 `#909399`、字重 500、**12px**、正文 `#606266`、偶数行斑马 `#f5f7fa`。不要混用带竖线边框的表格，除非产品与 `DESIGN.md` 明确要求。
- [ ] **主按钮 / 次要按钮**：对齐 `preview` 的 `ep-btn` / `btn-primary`：`#3865f4`、高 32px、圆角 `4px`、次要边框 `#dcdfe6`。
- [ ] **横幅**：顶部 3px 品牌渐变条 + 白/浅粉底 + 渐变光晕可与 `预览` 列表页横幅一致；**页面主标题字色应为 `--text`**，不要用主色蓝当大字标题正文（主色留给链接 / 激活态 / 按钮）。
- [ ] **`el-dialog` 风格标题**：深色标题使用 **`#151B1E`**（见 `DESIGN.md` §5），脚注区可用 `--surface-alt`。
- [ ] **分页**：与表格间距 **`margin-top: 16px`**，右对齐、12px、`#606266` 与当前页 `primary`。
- [ ] **Tab**：`preview` `.tabs` / `.tab` ——下划线激活、**13px**、未选中 `--text-secondary`。
- [ ] **标签 Tag**：使用 `preview` 的 `tag-primary` / `tag-success` / `tag-warn` 等语义（`primary-plain` + `primary-border`）。
- [ ] **侧栏子项**：激活态 `--primary-plain` + 左侧条 `--primary`；悬停 `--surface-alt` + 文字主色。
- [ ] **抽屉**：标题 **14px、字重 500**（与 `DESIGN.md` / `preview` `el-drawer` 约定一致）。
- [ ] **暗色编辑器类区域**（如 SQL）：属代码编辑专用皮肤，须在注释中标明与设计主规范分离，且不将暗色背景的灰值当作全站令牌。

## 工作流（每次改 UI 强制执行）

1. 打开 **`design/design/preview.html`**，定位与当前改动对应的区块（表格 / 表单 / 弹窗 / Tab / 分页）。  
2. 拷贝或等价映射其 **结构与 CSS 变量**，避免重复发明组件。  
3. 核对 **`DESIGN.md`「禁忌 ✗」**：不混多套组件库；表格不小于 12px；业务不写死后端 URL 等。  
4. 改完后在浏览器中并排对比：**本页 vs `preview.html` 同色板与密度是否一致**。

## 路径提示

仓库内文档路径均以本工作区为准：`design/design/DESIGN.md`（若在 monorepo 中则对应 `frontend/design/DESIGN.md` 的描述等价使用）。
