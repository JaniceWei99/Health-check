# 体检纵览 Lite（HealthLens Lite）

> 纯前端体检报告管理与趋势分析工具 —— 数据仅存储在你的浏览器本地，不联网，不上传。

## ✨ 在线使用

**👉 [点击这里直接打开应用](https://janicewei99.github.io/Health-check/healthlens-lite/docs/index.html)**

无需安装任何东西，打开链接即可使用。

## 功能亮点

- **PDF 上传解析** — 拖拽上传体检报告 PDF，浏览器端自动提取指标数据
- **指标标准化** — 内置 50+ 常见体检指标别名字典，自动映射不同机构的指标名称
- **趋势折线图** — 每个指标历年变化折线，标注参考范围，异常值红色高亮
- **智能分析** — 自动判断：新增异常、持续异常、苗头关注、改善中、已恢复
- **报告对比** — 选择两份报告逐项对比，显示变化百分比
- **仪表盘总览** — 一眼看出哪些指标在变好、变坏、或出现苗头
- **数据管理** — JSON 导出备份 / 导入恢复 / 清空数据
- **完全离线** — 所有数据仅存储在浏览器 IndexedDB，零服务器依赖

## 📦 离线分享

不想用在线版？可以下载 zip 包离线使用：

1. 在 [Releases](https://github.com/JaniceWei99/Health-check/releases) 下载 `healthlens-lite.zip`
2. 解压后双击 `index.html` 即可使用

或者自行构建：

```bash
cd healthlens-lite
npm install
npm run pack    # 生成 healthlens-lite.zip
```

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
| 路由 | React Router (HashRouter) |

## 开发

```bash
cd healthlens-lite
npm install
npm run dev       # 启动开发服务器 http://localhost:5173
npm run build     # 构建到 docs/
npm run preview   # 预览构建结果
```

## 项目结构

```
Health-check/
├── index.html                  # 根入口（跳转到应用）
├── SPEC.md                     # 产品规格文档
├── SPEC_LITE_WEB.md            # Lite 版规格
├── MARKET_ANALYSIS.md          # 市场分析
└── healthlens-lite/            # 应用源码
    ├── docs/                   # 构建产物（GitHub Pages）
    │   └── index.html          # ← 直接打开即可使用
    ├── src/
    │   ├── pages/              # 页面组件（6个页面）
    │   ├── components/layout/  # 布局组件
    │   ├── lib/                # 核心逻辑
    │   │   ├── db.ts           # IndexedDB 数据库
    │   │   ├── pdf-parser.ts   # PDF 解析
    │   │   ├── alias-dict.ts   # 指标别名字典
    │   │   └── trend-analyzer.ts # 趋势分析
    │   ├── hooks/              # React Hooks
    │   └── types/              # TypeScript 类型
    ├── package.json
    └── vite.config.ts
```

## 隐私说明

- 所有数据存储在浏览器 IndexedDB，**不会上传到任何服务器**
- 无需注册账号，无需联网即可使用
- 建议定期通过设置页面导出 JSON 备份
- 清除浏览器数据会导致数据丢失

## License

MIT
