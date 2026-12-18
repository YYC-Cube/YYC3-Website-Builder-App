---
file: 2026-12-18-YYC3-WebsiteBuilder-改进建议.md
title: YYC³ Website Builder 改进建议
description: 分优先级的可落地改进建议 — CI、依赖、i18n 覆盖、架构演进、体验优化
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: final
tags: [suggestions, roadmap, priorities]
category: report
language: zh-CN
audience: developers,managers
complexity: intermediate
---

# YYC³ Website Builder 改进建议

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_

---

## P0 — 立即执行

1. **观察远程 CI 与 Dependabot**：main CI 已全绿（run 50302934831）；Dependabot 已在根目录 `/.` 恢复工作并开出 13 个安全修复 PR（已请求 rebase 至修复后的 main）。合并这些 PR 后 GitHub 报告的 103 个依赖漏洞告警（1 critical / 54 high）将大幅收敛，合并前逐个确认 minor 升级兼容性。若 `misconfigured_tooling` 复现，检查 `.figma/backup` 是否被 Figma 重新提交。
2. **本地开发环境**：在本机终端（无沙箱）执行 `pnpm install` 完成 node_modules 链接，跑通 `npx tsc --noEmit && pnpm build`。
3. **Figma 配置保留项**：若 Figma Make 重新生成 `.npmrc`，需保留尾部的 `@yyc3:registry=https://registry.npmjs.org/` 覆盖行，否则自研包安装回退 401。

## P1 — 近期迭代

1. **依赖对齐**：升级 `@types/react` 至 ^19.3.0 消除 peer 警告；评估 Recharts v3 迁移（当前 2.15.2 已停止维护，本项目实际未使用 recharts，可考虑移除该依赖与 react-slick、react-popper 等未用包，缩小安装体积并降低 CVE 面）。
2. **i18n 全量覆盖**：`src/app/App.tsx` 内区块编辑器 UI 文案（LABELS、BLOCK_LIBRARY、工具栏 title 等）接入 `t()`；词典按模块拆分文件。
3. **移除 Git LFS 对小体积 favicon 的依赖评估**：web favicon 16–64px 体积极小，走 LFS 在部分 CDN 场景拉取慢，可评估仅对大图（yyc3-family.png、应用图标 1024px）启用 LFS。

## P2 — 中期演进

1. **App.tsx 模块化拆分**：按区块渲染器拆为 `src/app/blocks/*.tsx`，状态管理抽离为 `src/app/state/`（useReducer 或 zustand），配合撤销重做封装。
2. **状态持久化**：blocks/pages/siteSettings 写 localStorage（或导出/导入 JSON），刷新可恢复。
3. **shadcn/ui 组件接入**：`src/app/components/ui` 目前闲置，工具栏/模态/表单改用统一组件体系，提升可访问性与一致性。
4. **自动化测试**：补 Vitest + React Testing Library 冒烟测试（区块增删、undo/redo、词典回退），接入 ci.yml。
5. **无障碍审计**：可编辑画布的键盘导航与 ARIA 标注（当前交互重度依赖鼠标点击）。

## 风险提示

- 仓库依赖 Figma 私有 registry 的 `@make-kits` scope：脱离 Figma 环境时任何 `@make-kits` 依赖都会解析失败（当前无此依赖，保持即可）。
- Git LFS 配额：png 资源全走 LFS，长期需关注 LFS 带宽/存储配额。

---

© 2026 YanYuCloudCube™（YYC³）· YYC³ Team
