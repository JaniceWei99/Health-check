# 体检纵览 Lite（HealthLens Lite）

一个纯本地的体检报告管理与趋势分析 Web 应用。上传体检 PDF → 提取指标 → 纵向趋势可视化，一眼看出哪些指标在变好、变坏、或出现苗头。

**所有数据仅存储在浏览器本地（IndexedDB），不联网，不上传。**

---

## 功能

- **PDF 上传解析** — 拖拽上传体检报告 PDF，浏览器端自动提取指标数据
- **指标标准化** — 内置 50+ 常见体检指标别名字典，自动映射不同机构的指标名
- **趋势折线图** — 每个指标历年变化折线图，标注参考范围区间，异常值红色高亮
- **变化分析** — 自动判断：新增异常、持续异常、苗头关注、改善中、已恢复
- **报告对比** — 选择两份报告逐项对比，显示变化百分比
- **仪表盘总览** — 异常指标汇总、好消息提示、正常指标一览
- **数据管理** — JSON 导出备份 / 导入恢复 / 清空数据
- **手动修正** — 解析结果支持人工确认、修改、补录

## 技术栈

| 层 | 技术 |
|----|------|
| 框架 | React 18 + TypeScript |
| 构建 | Vite 5 |
| 样式 | Tailwind CSS 3 |
| 图表 | Recharts |
| PDF 解析 | pdfjs-dist (Mozilla pdf.js) |
| 本地存储 | Dexie.js (IndexedDB) |
| 图标 | Lucide React |
| 路由 | React Router DOM |

## 快速开始

```bash
# 安装依赖
cd healthlens-lite
npm install

# 启动开发服务器
npm run dev

# 构建生产版本（输出到 docs/）
npm run build

# 预览构建结果
npm run preview

# 打包为 zip（方便分享）
npm run pack
```

开发模式打开浏览器访问 `http://localhost:5173`；构建后直接打开 `docs/index.html` 即可使用。

## 使用说明

1. 点击左侧 **上传报告** → 拖入体检报告 PDF
2. 系统自动解析指标，在预览页确认/修改后保存
3. 上传多份不同年份的报告后，进入 **趋势分析** 查看指标变化
4. **仪表盘** 自动汇总异常指标和变化趋势
5. **报告对比** 可选择两份报告做逐项对比
6. **设置** 页面可导出/导入数据备份

## 项目结构

```
src/
├── components/layout/   # 布局（侧边栏、主框架）
├── pages/               # 页面组件
│   ├── DashboardPage    # 仪表盘总览
│   ├── UploadPage       # PDF 上传与解析
│   ├── ReportsPage      # 报告列表与详情
│   ├── TrendsPage       # 趋势分析图表
│   ├── ComparePage      # 报告对比
│   └── SettingsPage     # 数据管理
├── lib/
│   ├── db.ts            # IndexedDB 数据库
│   ├── pdf-parser.ts    # PDF 文本提取与指标解析
│   ├── alias-dict.ts    # 指标别名字典（50+指标）
│   └── trend-analyzer.ts # 趋势分析逻辑
├── hooks/useDB.ts       # 数据库 React Hooks
└── types/index.ts       # TypeScript 类型定义
```

## 分享与部署

构建产物在 `docs/` 文件夹内，是一个完全独立的静态网页应用，**无需任何服务器**。

### 方式一：直接打开

```bash
npm run build
```

构建完成后直接用浏览器打开 `docs/index.html` 即可使用。也可以把 `docs/` 文件夹复制给任何人，双击 `index.html` 就能用。

### 方式二：发送 zip 包

```bash
npm run pack
```

会在项目根目录生成 `healthlens-lite.zip`，发给朋友解压后双击 `index.html` 即可使用。

### 方式三：GitHub Pages

1. 将项目推送到 GitHub
2. 在仓库 Settings → Pages → Source 选择 `main` 分支 `/docs` 目录
3. 保存后获得一个公开链接，任何人访问即可使用

> 项目根目录也有一个 `index.html` 会自动跳转到应用。

## PDF 解析说明

- 使用 Mozilla pdf.js 在浏览器端提取 PDF 文本
- 通过多套正则表达式匹配不同格式的体检报告
- 解析结果可人工确认和修改，确保数据准确
- 初期较好支持：美年大健康、爱康国宾、公立三甲医院等常见格式
- 无法解析的指标可手动录入

## 隐私与安全

- 所有数据存储在浏览器 IndexedDB，**不会上传到任何服务器**
- 无需注册账号，无需联网
- 建议定期通过设置页面导出 JSON 备份
- 清除浏览器数据会导致数据丢失

## License

MIT
