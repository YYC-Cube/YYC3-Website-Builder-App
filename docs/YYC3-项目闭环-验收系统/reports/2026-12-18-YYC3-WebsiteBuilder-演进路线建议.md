---
file: 2026-12-18-YYC3-WebsiteBuilder-演进路线建议.md
title: YYC³ Website Builder 技术演进路线建议
description: 基于行业对标的分阶段演进路线 — 数据模型、撤销重做、持久化、拖拽增强、画布隔离与 AI 前瞻
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: final
tags: [roadmap, evolution, architecture]
category: report
language: zh-CN
audience: developers,managers
complexity: advanced
---

# YYC³ Website Builder 技术演进路线建议

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_

---

## 演进总原则

按依赖序推进：**数据模型（P0）→ 撤销重做（P0）→ 持久化（P1）→ 交互增强（P1/P2）→ AI 前瞻（P2）**。样式分离是断点与复用的前提，命令模式是 undo 与协作的前提——顺序颠倒会导致返工。

## P0 — 数据模型与撤销重做（内核重构，1–2 迭代）

1. **区块数据模型重构**（借鉴 Craft.js Node 树 + Webstudio 样式分离）：
   - `nodes: Record<id, Node>`（`{ id, type, props, parent, children[] }`，双向索引 + 有序子数组）；
   - **props 与样式分离**：样式按断点分桶存储（`styles: { base: {...}, tablet?: {...}, mobile?: {...} }`），级联语义「向小屏生效」（Builder.io 模型，轻量实现）；
   - 所有变更收敛到**单一 `apply(change)` 入口**（Plasmic 纪律）。
2. **撤销重做改造**：immer `produceWithPatches` + Patch 时间线（Craft.js 已验证路径）：
   - `history.throttle(500)` 合并连续行内编辑；
   - 批量区块操作合并为单条（GrapesJS magicFusionIndex 思路）；栈上限参考 500；
   - 替换现全量快照栈，消除随数据量线性劣化。
3. **状态库选型**：zustand（+ immer）承载 `projectStore`，为持久化 partialize 铺路。

## P1 — 持久化与测试（1–2 迭代）

1. **持久化 v1**：zustand `persist`（localStorage）+ `version/migrate/partialize`（详见生产闭环方案 §五）；导出 `.yyc3.json`。
2. **测试门禁**：Vitest 单测先行——undo/redo（补丁时间线）、树操作、序列化 round-trip、i18n 词典回退；接 CI。
3. **@types 与依赖清理**：移除未用重依赖（recharts/react-slick/react-popper/react-dnd 若确认弃用自研移动），缩小安装面与 CVE 面。
4. **多端预览增强**：画布渲染「断点区间最小宽度」+ 断点样式桶生效（对齐 Webstudio/Builder.io 语义）。

## P2 — 交互、隔离与体验（2+ 迭代）

1. **拖拽增强**：`@dnd-kit/core` + `@dnd-kit/sortable`（React 18 peer 匹配、无障碍内建、DragOverlay 拖拽预览、触屏 Delay 约束）；onDragEnd 声明式回调统一入 undo 管线。
2. **画布隔离**：iframe 渲染区块画布（Plasmic 模式）防全局样式污染；进阶做 Webstudio 式画布渲染守卫。
3. **shadcn/ui 组件接入**：工具栏/模态/表单统一组件体系（当前 `src/app/components/ui` 闲置资产盘活）。
4. **App.tsx 模块化**：按 `src/app/blocks/*.tsx` 拆分 13 区块渲染器 + `src/app/state/` 状态层。
5. **PR Preview + Changesets + OpenSSF Scorecard 徽章**（见生产闭环方案 §三/§四/§六）。

## AI 前瞻（P2+，架构预留）

1. **区块 JSON AI 友好化**：绑定为字符串表达式（Mitosis 风格），使 LLM 可直接读写区块数据；
2. **MCP 化**（GrapesJS WebMCP 2026-11 范式）：把编辑器 API（addBlock/updateProps/undo/setStyle）暴露为 MCP 工具，接入 YYC³ 生态的 `@yyc3/i18n-core` MCP 能力体系，实现「AI agent 直接操作画布」；
3. **i18n 深度整合**：编辑器 UI 文案全量接入 `t()`；利用 i18n-core 的 AI 翻译 provider 做区块内容一键多语言（与 YYC³ 智能应用链战略对齐）。

## 风险与对齐声明

- 本报告技术结论均基于 2026-12-18 一手调研（官方文档/仓库实抓），社区数据为快照值；
- AGPL 双许可（Webstudio/Plasmic 平台层）**禁止代码复制**，仅借鉴架构思想，本项目 MIT 合规无风险；
- Craft.js 已停滞，其 immer Patches 模式属通用模式可安全采用；
- 任何依赖引入前评估维护状态（避免重蹈 Craft.js 停滞覆辙）。

---

© 2026 YanYuCloudCube™（YYC³）· YYC³ Team
