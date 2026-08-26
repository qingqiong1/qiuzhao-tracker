# 秋招投递看板

纯本地、零依赖的秋招 / 校招投递记录与进度管理工具。单个 HTML 文件，双击即用。

数据默认只存在你的浏览器里。可选把数据同步到**你自己的 GitHub 私有仓库**，不经过任何第三方服务器。

- 仓库：[qingqiong1/qiuzhao-tracker](https://github.com/qingqiong1/qiuzhao-tracker)
- 在线使用：[https://qingqiong1.github.io/qiuzhao-tracker/](https://qingqiong1.github.io/qiuzhao-tracker/)（需在仓库 Settings → Pages 中开启）

## 快速开始

**方式一：在线打开**

打开 [GitHub Pages 地址](https://qingqiong1.github.io/qiuzhao-tracker/) 即可。数据仍保存在你自己的浏览器中。

**方式二：下载后双击**

1. 下载 [`index.html`](https://github.com/qingqiong1/qiuzhao-tracker/blob/main/index.html)
2. 用 Chrome / Edge 打开（可直接双击）
3. 空状态可点「载入演示数据」预览界面，再开始记自己的投递

## 功能

- **投递记录**：公司、岗位、岗位类型、城市、投递渠道、薪资、投递链接、备注、重点关注置顶
- **面试准备 / 复盘**：每条投递各一份 Markdown，可导入文件或在编辑弹窗里直接写，支持预览
- **状态流转**：已投递 / 测评 / 笔试 / AI 面 / 一面 / 二面 / 三面 / HR 面 / Offer / 已挂 / 已放弃。测评、笔试与 AI 面可有可无、先后不限
- **进度时间线**：每次状态变更自动记录时间
- **双视图**：列表（搜索 / 多维筛选 / 排序 / 分页）+ 看板（按状态分列、拖拽改状态、列内滚动与折叠）
- **统计仪表盘**：转化漏斗、状态分布、近 14 天投递趋势、总投递 / 面试中 / Offer 等指标。已挂 / 已放弃会保留历史已到达阶段
- **近期安排**：自动汇总未来笔试 / 面试时间，临近标红
- **自动挂起**：超过 15 天无进展且无后续安排，自动标为已挂（可改回）
- **公司速查**：搜索公司名即时显示投递状态；添加时提示已投过的岗位
- **数据管理**：导出 / 导入 JSON 备份，导出 CSV（Excel 可直接打开）
- **可选云同步**：数据放在你自己的 GitHub 私有仓库
- **版本更新提醒**：打开页面、切回页面或定时检查本仓库最新版本

## 隐私

| 可以公开 | 不要公开 |
|----------|----------|
| 本仓库的 `index.html`、README | 你的真实投递记录 JSON / Excel |
| 页面自带的虚构演示数据 | GitHub Token（`github_pat_` / `ghp_`） |
| | 用来存数据的私有仓库内容 |

Token 和投递数据只写在你电脑的浏览器本地存储中，不会写进 `index.html`。

请不要把个人投递表、同步 Token、数据仓库截图提交到本仓库或发到 Issue。

云同步请另建一个 **Private** 仓库存放 `qiuzhao-data.json`，不要和本代码仓库混用。

## 云同步（可选）

代码仓库可以是公开的；**数据仓库必须私有**。

1. 另建一个空的 Private 仓库，例如 `qiuzhao-data`
2. 打开 [Fine-grained tokens](https://github.com/settings/personal-access-tokens)，新建 Token
3. Repository access 只选该数据仓库；Permissions → Contents 设为 **Read and write**
4. 在看板右上角点「同步」，勾选启用，填写：
   - 仓库所有者：你的 GitHub 用户名
   - 仓库名：`qiuzhao-data`
   - 分支：`main`
   - 文件路径：`qiuzhao-data.json`
   - Token：刚才复制的 `github_pat_...`
5. 点「保存设置」，再「立即推送」
6. 手机或另一台电脑打开同一份页面后，再填一次同样的仓库和 Token，先「立即拉取」

若双击打开 HTML 后同步失败，可改用 Edge，或在本目录运行：

```bash
python -m http.server 8080
```

然后访问 `http://localhost:8080/index.html`。

## 自己部署

Fork 或克隆本仓库后，在 GitHub 仓库 Settings → Pages → Source 选择 `main` 分支、根目录。

```bash
git clone https://github.com/qingqiong1/qiuzhao-tracker.git
```

版本更新检查默认指向 `qingqiong1/qiuzhao-tracker`。若你 Fork 后希望检查自己的版本，可改 `index.html` 中的 `DEFAULT_UPDATE_REPO`。

## 许可

个人与非商业使用可自由复制、修改。转载时请保留本说明，且不要附带任何人的真实投递数据。
