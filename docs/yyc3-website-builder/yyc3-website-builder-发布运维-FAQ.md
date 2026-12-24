---
file: yyc3-website-builder-发布运维-FAQ.md
title: YYC³ Website Builder 发布运维与常见问题
description: Figma Make 发布、多端图标、CI 与 Dependabot 配置、常见问题排查
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: stable
tags: [deploy, ci, faq, operations]
category: developer-docs
language: zh-CN
audience: developers,operators
complexity: intermediate
---

# YYC³ Website Builder 发布运维与常见问题

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_

---

## 一、发布

Figma Make 发布链路：`.figma/make/deploy`（脚本）与 `deploy.json`/`deploy-preview` 配置由 Figma Make 管理；站点元信息（标题、描述、语言）统一在 `.figma/make/site.json` 维护，构建时由 `vite.figma.config.ts` 注入 `index.html`。

## 二、CI

`.github/workflows/ci.yml`：push/PR 触发，Node 22 + pnpm 10，执行 `pnpm install --frozen-lockfile` → `npx tsc --noEmit` → `pnpm build`。checkout 启用 `lfs: true` 以拉取 PNG 资源。

## 三、Dependabot

`.github/dependabot.yml` 仅声明根目录 `/`（npm 生态，每周一 06:00 Asia/Shanghai），minor/patch 分组合并，vite 锁定主版本（pnpm overrides 与 Figma 工具链对齐）。

**历史故障与修复**：此前 Dependabot 安全更新自动扫描 `.figma/backup/package.json`，因该目录位于 pnpm workspace 子目录内触发 `misconfigured_tooling`（"Updating workspaces from inside a workspace subdirectory is not supported"），导致 Dependabot Updates 失败。修复：将 `/.figma/backup/` 移出版本控制（`.gitignore` + `git rm --cached`，本地保留），并在 `dependabot.yml` 中只声明根目录。

## 四、常见问题（FAQ）

**Q1：`npm i @yyc3/i18n-core` 报 401？**
`@yyc3` scope 默认被 figma-managed `.npmrc` 段指向 Figma 私有源。确认文件尾部存在覆盖行 `@yyc3:registry=https://registry.npmjs.org/`；若 Figma 重新生成配置需重新追加。

**Q2：构建时 PNG 相关报错 / 资源为指针文件？**
仓库启用 Git LFS，克隆后执行 `git lfs pull`。

**Q3：pnpm install 提示 workspace 冲突或锁文件不匹配？**
仓库根即 workspace 根（`pnpm-workspace.yaml` 仅含 `.`）。修改依赖后运行 `pnpm install` 更新 `pnpm-lock.yaml` 并一并提交；CI 使用 `--frozen-lockfile`，锁文件与 manifest 必须同步。

**Q3.1：本地（macOS）构建报 esbuild/rollup 平台二进制缺失？**
`pnpm-workspace.yaml` 的 `supportedArchitectures` 须同时包含 `linux` 与 `darwin`（Figma Make 生成的初始配置只有 `linux`，导致 macOS 缺少 darwin 可选二进制）。若曾中断安装，可能需 `pnpm install --force` 重链。

**Q4：如何新增语言？**
在 `src/i18n/index.ts` 中为新 `Locale` 注册词典（`i18n.registerTranslation(locale, map)`），并更新 `useLocale` 切换入口。`@yyc3/i18n-core` 支持 en/zh-CN/zh-TW/ja/ko/fr/de/es/pt-BR/ar 及 RTL。

**Q5：如何替换 favicon？**
更新 `public/yyc3-icons/web/favicon-*.png`（16–512px 全套），`index.html` 已全量引用；各端图标同步更新对应目录。

## 五、风险与后续演进

- 应用状态纯内存、无持久化：建议引入 localStorage 或后端同步。
- `src/app/App.tsx` 单文件约 1400 行：建议按区块渲染器拆分模块。
- UI 文案尚未全量接入 `t()`：当前 i18n 词典覆盖应用级文案，区块编辑器内英文文案的全量双语化列入迭代计划。

---

© 2026 YanYuCloudCube™（YYC³）· YYC³ Team
