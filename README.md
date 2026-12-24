<div align="center">

<img src="public/yyc3-family.png" alt="YYC³ Family — YanYuCloudCube" />

# YYC³ Website Builder · YYC³ 网站构建器

**_YYC³_**（YanYuCloudCube™ · 注册商标）
_言启象限 | 语枢未来_
**_Words Initiate Quadrants, Language Serves as Core for Future_**
_万象归元于云枢 | 深栈智启新纪元_
**_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

[![License: MIT](https://img.shields.io/badge/License-MIT-4f46e5.svg)](./LICENSE)
[![CI](https://github.com/YYC-Cube/YYC3-Website-Builder-App/actions/workflows/ci.yml/badge.svg)](https://github.com/YYC-Cube/YYC3-Website-Builder-App/actions/workflows/ci.yml)
[![Deploy Preview](https://github.com/YYC-Cube/YYC3-Website-Builder-App/actions/workflows/deploy-pages.yml/badge.svg)](https://yyc-cube.github.io/YYC3-Website-Builder-App/)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/YYC-Cube/YYC3-Website-Builder-App/badge)](https://scorecard.dev/viewer/?uri=github.com/YYC-Cube/YYC3-Website-Builder-App)
[![Node](https://img.shields.io/badge/Node-22-339933?logo=node.js&logoColor=white)](.mise.toml)
[![pnpm](https://img.shields.io/badge/pnpm-10-F69220?logo=pnpm&logoColor=white)](package.json)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](package.json)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](package.json)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-06B6D4?logo=tailwindcss&logoColor=white)](package.json)
[![i18n](https://img.shields.io/badge/i18n-%40yyc3%2Fi18n--core-7c3aed)](https://www.npmjs.com/package/@yyc3/i18n-core)
[![Docs](https://img.shields.io/badge/Docs-YYC3%20标规-8b5cf6)](./docs/YYC3-团队通用-标规文档/README.md)
[![Contributing](https://img.shields.io/badge/Contributing-欢迎贡献-22c55e)](./CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/Code%20of%20Conduct-v2.1-f59e0b)](./CODE_OF_CONDUCT.md)
[![Security Policy](https://img.shields.io/badge/Security-Policy-red)](./SECURITY.md)
[![Coverage](https://img.shields.io/badge/coverage-84%25-brightgreen)](./vitest.config.ts) <!-- yyc3:coverage-badge -->

**简体中文** | [English](#-english-)

</div>

---

## 📖 项目简介

**YYC³ 网站构建器**（yyc3-website-builder）是 YYC³ 智能应用链中的可视化网站构建应用：让用户以完全掌控的设计与功能，构建、定制并管理网站。内置区块化编辑器（导航 / Hero / 特性 / 评价 / 定价 / CTA / 联系表单 / 页脚等 13 类区块）、多页面管理、多端预览（桌面 / 平板 / 移动）、撤销重做与实时样式编辑。

**项目设计语言**：双语全局全维度覆盖；当前语种：**中文**；默认显示：**中文**；基于 YYC³ 自研国际化基础设施 [`@yyc3/i18n-core`](https://www.npmjs.com/package/@yyc3/i18n-core)（`npm i @yyc3/i18n-core`）。

**核心理念（五高五标五化五维）**

**五高架构**：高可用 | 高性能 | 高安全 | 高扩展 | 高智能
**五标体系**：标准化 | 规范化 | 自动化 | 可视化 | 智能化
**五化转型**：流程化 | 数字化 | 生态化 | 工具化 | 服务化
**五维评估**：时间维 | 空间维 | 属性维 | 事件维 | 关联维

## 🌍 设计语言 · Design Language

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包 / Installable YYC³ self-developed i18n package：

```bash
npm i @yyc3/i18n-core
```

> @yyc3/i18n-core 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。
>
> @yyc3/i18n-core is the i18n infrastructure layer of the YYC³ (YanYuCloudCube) intelligent application chain, providing multilingual support, AI translation and MCP protocol integration. It is not only an independent i18n framework, but also a concrete implementation of the YYC³ "Five-High, Five-Standard, Five-Transformation, Five-Dimension" core philosophy in the internationalization domain.

## 🚀 快速开始

| 要求    | 版本 | 来源                  |
| ------- | ---- | --------------------- |
| Node.js | 22   | `.mise.toml`          |
| pnpm    | 10.x | `.mise.toml`          |
| Git LFS | 最新 | 仓库含 PNG 二进制资源 |

```bash
pnpm install        # 安装依赖
pnpm dev            # 开发服务器（Vite，默认端口 8443）
pnpm build          # 生产构建
pnpm preview        # 预览构建产物
pnpm format         # oxfmt 格式化
npx tsc --noEmit    # 类型检查
```

> 本项目在 Figma Make 环境内运行：开发服务器常驻 `$PORT`（默认 8443），源码变更通过热更新生效；发布与多端图标由 `.figma/make` 与 `public/yyc3-icons` 管理。

## 🏗️ 可视化架构

```mermaid
flowchart LR
    subgraph App["YYC³ 网站构建器（React SPA）"]
        main["src/main.tsx<br/>入口 · 挂载 i18n"] --> AppX["src/app/App.tsx<br/>编辑器主应用"]
        AppX --> Blocks["区块渲染器 ×13<br/>导航/Hero/特性/评价/定价/CTA/联系/页脚/文本/图片/分隔/占位"]
        AppX --> Panels["三面板交互<br/>左侧: 区块/页面/图层 · 右侧: 样式/内容/站点 · 顶栏: 设备/撤销/重做/预览"]
        AppX --> State["状态管理<br/>blocks/pages/history(undo-redo)/siteSettings"]
        i18n["src/i18n/index.ts<br/>@yyc3/i18n-core 引擎<br/>默认 zh-CN · 回退 en"] --> AppX
    end
    subgraph Build["构建与发布"]
        Vite["vite.figma.config.ts<br/>Figma Make 包装构建"] --> SiteJson[".figma/make/site.json<br/>标题/描述/语言 zh-CN"]
        Icons["public/yyc3-icons<br/>Web/iOS/Android/macOS/Windows/tvOS/watchOS 图标"] --> Vite
        Family["public/yyc3-family.png<br/>README 顶图 1800×450"] --> Readme["README.md"]
    end
```

```mermaid
flowchart TB
    subgraph Repo["仓库结构"]
        Root["根目录<br/>package.json · vite.figma.config.ts · index.html"]
        Src["src/<br/>main.tsx · app/ · i18n/ · styles/"]
        Public["public/<br/>yyc3-family.png · yyc3-icons/"]
        Docs["docs/<br/>标规文档 · 开发指南 · 验收系统 · logs"]
        Gh[".github/<br/>dependabot.yml · workflows/ci.yml"]
        Community["社区健康文件<br/>LICENSE · CONTRIBUTING · CODE_OF_CONDUCT · SECURITY"]
    end
    Root --> Src
    Root --> Public
    Root --> Docs
    Root --> Gh
    Root --> Community
```

## 📚 文档导航

<!-- yyc3:dev-docs -->

> 📘 开发者文档：[目录索引](./docs/yyc3-website-builder/README.md) · [架构说明](./docs/yyc3-website-builder/yyc3-website-builder-架构说明.md) · [快速开始与构建测试](./docs/yyc3-website-builder/yyc3-website-builder-快速开始-构建测试.md) · [发布运维与 FAQ](./docs/yyc3-website-builder/yyc3-website-builder-发布运维-FAQ.md) · [文档总索引](./docs/README.md)

| 文档                                                                                                         | 说明                                                |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| [团队通用-标规文档](./docs/YYC3-团队通用-标规文档/README.md)                                                 | 五维驱动、开发标准、命名规范、标头标尾、文档闭环    |
| [团队通用-开发指南](./docs/YYC3-团队通用-开发指南/README.md)                                                 | 快速入门、架构总纲、编码规范、测试策略、部署运维    |
| [项目闭环-验收系统](./docs/YYC3-项目闭环-验收系统/README.md)                                                 | 验收标准、测试核验、安全加固、上线运维              |
| [行业对标评估总结](./docs/YYC3-项目闭环-验收系统/reports/2026-12-18-YYC3-WebsiteBuilder-行业对标评估总结.md) | 6 大同类产品对标分析与技术评估结论                  |
| [生产闭环方案](./docs/YYC3-项目闭环-验收系统/reports/2026-12-18-YYC3-WebsiteBuilder-生产闭环方案.md)         | 测试体系、Preview、版本发布、持久化与安全治理设计   |
| [演进路线建议](./docs/YYC3-项目闭环-验收系统/reports/2026-12-18-YYC3-WebsiteBuilder-演进路线建议.md)         | 数据模型/撤销重做/持久化/AI 前瞻分阶段演进路线      |
| [项目开发文档](./docs/yyc3-website-builder/README.md)                                                        | 本项目开发者文档：架构说明、构建测试、发布流程、FAQ |
| [会话任务提示词](./docs/YYC3-会话任务提示词.md)                                                              | 全景扫描→审核测试→修复→文档→README 闭环任务模板     |
| [同步日志](./docs/logs/)                                                                                     | 会话任务执行日志（`YYYY-MM-DD-任务名-会话日志.md`） |

## 🧩 核心特性

- **区块化编辑器**：13 类区块（导航、Hero、特性、关于、评价、定价、CTA、联系、页脚、文本、图片、分隔、占位），拖入即用、所见即所得编辑。
- **多页面管理**：Home / About / Pricing / Contact 页面模型，可增删页面。
- **多端预览**：桌面 / 平板（768px）/ 移动（375px）三档视口。
- **历史记录**：撤销 / 重做全量快照栈，区块复制、显隐、排序工具栏。
- **实时样式**：背景 / 文字色板（12–16 色）+ HEX 直输，区块级样式覆盖。
- **双语 i18n**：`@yyc3/i18n-core` 引擎，默认 `zh-CN`、回退 `en`，订阅式 React Hook（`useLocale`）。
- **全端图标**：`public/yyc3-icons` 覆盖 Web favicon（16–512px）、iOS AppIcon、Android mipmap、macOS / Windows / tvOS / watchOS。

## 🤝 贡献

欢迎贡献！请阅读 [贡献指南](./CONTRIBUTING.md) 与 [行为准则](./CODE_OF_CONDUCT.md)。安全漏洞请勿公开提交，参见 [安全政策](./SECURITY.md)。

## 📄 许可证

[MIT License](./LICENSE) © 2026 YanYuCloudCube™（YYC³）

---

<div align="center">

<a id="-english-"></a>

## 🌐 English

**YYC³ Website Builder** (yyc3-website-builder) is the visual website-building app in the YYC³ (YanYuCloudCube™) intelligent application chain: build, customize, and manage websites with full control over design and functionality. It ships a block-based editor (13 block types including navigation, hero, features, testimonials, pricing, CTA, contact, and footer), multi-page management, multi-device preview (desktop / tablet / mobile), undo-redo history, and live style editing.

**Design language**: bilingual coverage across the board; current language: Chinese; default display: **Chinese (zh-CN)**, fallback **English (en)**, powered by YYC³'s in-house i18n infrastructure [`@yyc3/i18n-core`](https://www.npmjs.com/package/@yyc3/i18n-core).

**Core philosophy**: High availability, high performance, high security, high extensibility, high intelligence — standardized, normalized, automated, visualized, intelligent.

**Quick start**: `pnpm install` → `pnpm dev` (Vite dev server, default port 8443) → `pnpm build`. Node 22 + pnpm 10 required (see `.mise.toml`). The project runs inside Figma Make: the dev server stays resident on `$PORT` with hot reload.

**Contributing**: see [CONTRIBUTING](./CONTRIBUTING.md), [Code of Conduct](./CODE_OF_CONDUCT.md), and [Security Policy](./SECURITY.md).

**License**: [MIT](./LICENSE) © 2026 YanYuCloudCube™ (YYC³)

</div>
