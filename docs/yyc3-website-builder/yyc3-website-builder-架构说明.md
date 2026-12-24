---
file: yyc3-website-builder-架构说明.md
title: YYC³ Website Builder 架构说明
description: YYC³ 网站构建器模块划分、数据流、状态管理与依赖关系
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: stable
tags: [architecture, modules, dataflow]
category: developer-docs
language: zh-CN
audience: developers
complexity: intermediate
---

# YYC³ Website Builder 架构说明

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_

---

## 一、技术栈

React 18.3 单页应用（无路由库，路由为页面状态模型）+ TypeScript 5.7 + Vite 6.4（Figma Make 包装配置 `vite.figma.config.ts`）+ Tailwind CSS 4.1 + shadcn/ui 组件层（`src/app/components/ui`，Radix 体系）+ `@yyc3/i18n-core` 国际化。包管理 pnpm 10（workspace 根即仓库根，见 `pnpm-workspace.yaml`），Node 22（`.mise.toml`）。

## 二、目录与模块职责

| 路径                        | 职责                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `index.html`                | HTML 模板，`figma:lang/title/head/body` 占位符由构建配置注入；favicon 指向 `public/yyc3-icons/web` |
| `src/main.tsx`              | 入口：挂载 React 应用并初始化 `src/i18n`                                                           |
| `src/i18n/index.ts`         | 双语 i18n 基础设施：`I18nEngine` 实例、`zh-CN`/`en` 词典、`t()`、`useLocale()`                     |
| `src/app/App.tsx`           | 编辑器主应用（约 1400 行）：类型定义、区块渲染器 ×13、三面板交互、撤销重做                         |
| `src/app/components/ui/`    | shadcn/ui 基础组件库（当前主应用未直接使用，供扩展）                                               |
| `src/app/components/figma/` | `ImageWithFallback` 图片组件                                                                       |
| `src/styles/`               | 全局样式（Tailwind 4 入口）                                                                        |
| `public/yyc3-family.png`    | README 顶图（1800×450，Git LFS）                                                                   |
| `public/yyc3-icons/`        | 全端图标（web/iOS/Android/macOS/Windows/tvOS/watchOS）                                             |
| `.figma/make/`              | Figma Make 工具链：site.json（标题/语言）、deploy、dev、install 脚本                               |
| `.github/`                  | `dependabot.yml`（仅根目录 npm 更新）、`workflows/ci.yml`（构建+类型检查）                         |

## 三、核心数据流

```mermaid
flowchart TB
    subgraph State["App 状态（useState）"]
        Blocks["blocks: Block[]<br/>区块内容+样式+可见性"]
        Pages["pages: Page[]<br/>页面模型"]
        History["history + historyIdx<br/>全量快照撤销重做栈"]
        Site["siteSettings<br/>站点名称/域名/描述/主色"]
    end
    subgraph Interaction["交互面"]
        Canvas["画布 CanvasBlock<br/>选中→工具栏→编辑"]
        Left["左面板 blocks/pages/layers"]
        Right["右面板 style/content/site"]
        Top["顶栏 device/undo/redo/preview"]
    end
    subgraph Render["渲染层"]
        Dispatch["BlockContent 分发器<br/>按 type 渲染 13 类区块"]
        Editable["EditableText<br/>contentEditable 所见即所得"]
    end
    Interaction -->|"commit(next) 写入历史"| State
    State --> Dispatch --> Editable
```

要点：

1. **单一状态源**：所有编辑通过 `commit()`（新增/删除/复制/移动）或 `setBlocks`（样式/内容/可见性）写入；`commit` 同时追加历史快照实现撤销重做。
2. **编辑即渲染**：选中区块进入 `editing` 模式，文本节点切换为 `EditableText`（contentEditable），`onInput` 回写内容。
3. **无持久化**：当前为纯内存状态，刷新即重置；持久化（localStorage/导出）为后续演进项。

## 四、构建链路

`pnpm build` → `vite build --config vite.figma.config.ts`。包装配置读取 `.figma/make/site.json` 注入 `index.html` 的 `figma:lang`（当前 `zh-CN`）与 `figma:title`，产出 `robots.txt` 与静态资源；`public/` 原样拷贝（含 yyc3-icons 与 yyc3-family.png，均为 Git LFS 管理）。

## 五、i18n 设计语言

默认 `zh-CN`、回退 `en`；`@yyc3/i18n-core` 的 `I18nEngine` 支持 LRU 缓存、插件体系（`definePlugin`）、ICU 消息、RTL 适配与 MCP/AI 翻译扩展。新增词条：在 `src/i18n/index.ts` 的 `zhCN`/`en` 词典中同步添加键值，组件内用 `t('app.title')` 取值、用 `useLocale()` 订阅语种切换。

---

© 2026 YanYuCloudCube™（YYC³）· YYC³ Team
