---
file: README.md
title: YYC³ Website Builder 开发者文档 — 目录索引
description: YYC³ 网站构建器项目开发者文档目录索引 — 架构说明、快速开始、构建测试、发布运维与 FAQ
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: stable
tags: [index, developer-docs, navigation]
category: developer-docs
language: zh-CN
audience: developers
complexity: basic
---

# YYC³ Website Builder 开发者文档 — 目录索引

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_

---

## 一、文档清单

| 序号 | 文档                                                                                 | 说明                                               | 版本   | 状态   |
| ---- | ------------------------------------------------------------------------------------ | -------------------------------------------------- | ------ | ------ |
| 01   | [YYC3-WebsiteBuilder-架构说明](./yyc3-website-builder-架构说明.md)                   | 项目定位、模块划分、数据流与依赖关系               | v1.0.0 | stable |
| 02   | [YYC3-WebsiteBuilder-快速开始-构建测试](./yyc3-website-builder-快速开始-构建测试.md) | 环境准备、安装、构建、类型检查、测试验证           | v1.0.0 | stable |
| 03   | [YYC3-WebsiteBuilder-发布运维-FAQ](./yyc3-website-builder-发布运维-FAQ.md)           | Figma Make 发布、多端图标、CI/Dependabot、常见问题 | v1.0.0 | stable |

## 二、团队规范入口

- [团队通用-标规文档](../YYC3-团队通用-标规文档/README.md)：强制规范底线条款。
- [团队通用-开发指南](../YYC3-团队通用-开发指南/README.md)：入职、编码、测试、部署全流程。
- [项目闭环-验收系统](../YYC3-项目闭环-验收系统/README.md)：验收标准与闭环验证。

## 三、项目设计语言

双语全局全维度覆盖；当前语种：**中文**；默认显示：**中文**；可安装 YYC³ 自研语言包：

```bash
npm i @yyc3/i18n-core
```

`@yyc3/i18n-core` 是 YYC³（YanYuCloudCube™）智能应用链中的国际化基础设施层。本项目的接线位于 `src/i18n/index.ts`（默认 `zh-CN`，回退 `en`，React 订阅 Hook `useLocale`）。

## 四、全端图标

全链路（含 Web 标签 favicon）统一使用 `public/yyc3-icons`：

| 端                               | 路径                                                 |
| -------------------------------- | ---------------------------------------------------- |
| Web                              | `public/yyc3-icons/web/favicon-{16..512}.png`        |
| iOS                              | `public/yyc3-icons/ios/AppIcon.appiconset/`          |
| Android                          | `public/yyc3-icons/android/mipmap-*/ic_launcher.png` |
| macOS / Windows / tvOS / watchOS | `public/yyc3-icons/{macos,windows,tvos,watchos}/`    |

README 顶图统一使用 `public/yyc3-family.png`（1800×450），保持原尺寸展示。

---

© 2026 YanYuCloudCube™（YYC³）· YYC³ Team
