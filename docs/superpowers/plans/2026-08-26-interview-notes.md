# 面试准备与复盘 实现计划

> **面向 AI 代理的工作者：** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐任务实现此计划。步骤使用复选框（`- [ ]`）语法来跟踪进度。

**目标：** 为每条投递增加各一份 Markdown「面试准备 / 面试复盘」，可导入文件或页内编辑，并安全预览。

**架构：** 在现有 item 上增加 `prepMd`、`reviewMd` 字符串；`index.html` 内实现 `mdField` / `renderMd`；编辑弹窗用三个页签，保存仍走 `saveItem`。JSON/云同步自动带上新字段。

**技术栈：** 单个 `index.html`，零依赖；`node:test` 读 HTML 做约定测试并抽出纯函数单测。

## Global Constraints

- 不引入 npm 包或 CDN。
- 字段名必须是 `prepMd`、`reviewMd`。
- 非字符串字段当 `''`，禁止写成 `"undefined"`。
- 链接只允许 `http://` / `https://`。
- CSV 不含这两列。
- `APP_VERSION` 改为 `1.1.0`。
- 用户未要求时不 git commit。

---

## 文件结构

- 修改：`index.html` — 样式、弹窗页签、字段读写、搜索、标记、`mdField`/`renderMd`、导入导出
- 修改：`README.md` — 功能列表一行
- 创建：`tests/markdown-render.test.mjs` — 抽出 `esc`/`mdField`/`renderMd` 做渲染与安全测试
- 创建：`tests/interview-notes-contract.test.mjs` — 页签、collectForm、搜索、CSV、accept
- 保持：`tests/city-filter-isolation.test.mjs` 继续通过

---

### 任务 1：Markdown 纯函数

**文件：**
- 创建：`tests/markdown-render.test.mjs`
- 修改：`index.html`（在 `esc` 之后加入 `mdField`、`mdSafeHref`、`renderInline`、`renderMd`）

**Interfaces：**
- Produces: `mdField(v) -> string`；`renderMd(src) -> string`（可放入 innerHTML）

- [ ] **步骤 1：编写失败的测试**

创建 `tests/markdown-render.test.mjs`，用花括号深度抽出函数后 `new Function` 执行。断言：`# 标题` → `h1`；`- a` → `ul/li`；围栏代码；GFM 表格；`<script>` 被转义；`javascript:` 链接不生成 `<a href="javascript:`。

- [ ] **步骤 2：运行测试验证失败**

```
node --test tests/markdown-render.test.mjs
```

预期：FAIL，缺少 `function renderMd`。

- [ ] **步骤 3：编写最少实现**

在 `esc` 后加入 `mdField`、`mdSafeHref`、`renderInline`、`renderMd`（先转义再结构标签；代码块用 `esc`；表格至少表头+分隔+数据行）。

- [ ] **步骤 4：运行测试验证通过**

```
node --test tests/markdown-render.test.mjs
```

预期：PASS。

- [ ] **步骤 5：Commit** — 跳过（用户未要求提交）。

---

### 任务 2：数据约定测试与表单/搜索接线

**文件：**
- 创建：`tests/interview-notes-contract.test.mjs`
- 修改：`index.html` 的 `collectForm`、`filtered`、看板搜索、`exportCSV`

**Interfaces：**
- Consumes: `mdField`
- Produces: `collectForm()` 含 `prepMd`、`reviewMd`；搜索拼接含这两字段

- [ ] **步骤 1：编写失败的约定测试**

断言 `index.html` 含：`data-tab="basic"|prep|review`、`id="fPrepMd"`、`id="fReviewMd"`、`collectForm` 读取这两 id、`filtered`/`renderKanban` 搜索含 `prepMd`/`reviewMd`、CSV 表头数组不含面试准备/复盘、导入 `accept` 含 `.md`。

- [ ] **步骤 2：运行确认失败**

```
node --test tests/interview-notes-contract.test.mjs
```

- [ ] **步骤 3：改 collectForm / 搜索 / CSV（页签 HTML 可在本任务先加隐藏 textarea 以满足 id 断言，完整 UI 在任务 3）**

`collectForm` 增加：

```javascript
prepMd: mdField($('fPrepMd') && $('fPrepMd').value),
reviewMd: mdField($('fReviewMd') && $('fReviewMd').value)
```

`filtered` 与看板搜索的数组加入 `mdField(it.prepMd)`、`mdField(it.reviewMd)`。CSV 表头保持原 14 列。

- [ ] **步骤 4：跑全部测试通过**

```
node --test tests/
```

- [ ] **步骤 5：Commit** — 跳过。

---

### 任务 3：弹窗页签、导入导出、列表/看板标记

**文件：**
- 修改：`index.html` 样式、`formHtml`、`bind`、`renderList`、`renderKanban`

**Interfaces：**
- Consumes: `renderMd`、`mdField`
- Produces: `mdFileName(company, position, kind)` → 安全文件名；`mdAcceptName(name)` → bool

- [ ] **步骤 1：补充约定测试（标记 class、导入按钮 id、导出文件名函数）**

测试 `function mdFileName`：`字节/跳动` + `后端` + `prep` → 不含 `/`，以 `.md` 结尾。测试列表渲染字符串含 `md-tag` 或「准备」「复盘」标记逻辑：`function mdTags`。

- [ ] **步骤 2：跑测试确认新断言失败**

- [ ] **步骤 3：实现 UI**

- `.modal` 宽度 `min(960px, 100%)`；`.form-tabs`、`.md-editor` min-height 280px、`.md-view`、`.md-tag`
- `formHtml`：三页签；基本信息原表单；准备/复盘各有导入、导出、预览/编辑、隐藏 file input、`textarea#fPrepMd`/`#fReviewMd`
- 切页签只显示对应 pane，不 persist；textarea 留在 DOM 中保留草稿
- 预览：`innerHTML = renderMd(textarea.value)`，按钮在「预览」「编辑」间切换
- 导入：校验扩展名 `.md|.markdown|.txt`，失败 toast「请选择 Markdown 或文本文件」；成功写入当前 textarea；`file.size > 200*1024` 时 toast「文件较大，可能影响同步」仍写入
- 导出：下载当前 textarea 草稿，文件名 `mdFileName($('fCompany').value, $('fPosition').value, kind)`
- 列表岗位旁、看板卡片 meta 下：`mdTags(item)`（trim 非空才显示「准备」「复盘」）
- `bind`：`data-tab`、`prepImport`/`reviewImport`、`prepExport`/`reviewExport`、`prepPreview`/`reviewPreview`、`prepFile`/`reviewFile` change（不要与 `imFile` 混淆）
- 点 `#modalBg` / `#mCancel` 仍 `closeModal`，不二次确认

- [ ] **步骤 4：** `node --test tests/` 全部 PASS

- [ ] **步骤 5：Commit** — 跳过。

---

### 任务 4：版本、README、浏览器验证

**文件：**
- 修改：`index.html` 的 `app-version` meta 与 `APP_VERSION`
- 修改：`README.md` 功能列表

- [ ] **步骤 1：** 约定测试可断言 `APP_VERSION = '1.1.0'`（任务 2 文件中补一条）
- [ ] **步骤 2：** 改为 1.1.0；README 增加：每条投递可写面试准备与面试复盘（Markdown，可导入或页内编辑）
- [ ] **步骤 3：** `node --test tests/` 全部通过
- [ ] **步骤 4：** 用浏览器打开页面：添加投递 → 准备页空白书写 → 预览 → 保存 → 列表出现「准备」标记 → 再打开确认内容还在；导入非法扩展名应 toast。若无本地静态服务器则 `python -m http.server` 或 `file://`。
- [ ] **步骤 5：Commit** — 跳过。

---

## 规格覆盖对照

| 规格章节 | 任务 |
|----------|------|
| 数据模型 prepMd/reviewMd | 2 |
| 弹窗三页签、导入导出预览 | 3 |
| 列表/看板标记、搜索 | 2+3 |
| renderMd 语法与 XSS | 1 |
| 导入校验与 200KB 提示 | 3 |
| 关窗丢草稿、旧数据当空 | 2+3 |
| CSV 不含长文 | 2 |
| 版本 1.1.0 与 README | 4 |
| 测试 | 1–4 |
