---
file: 2026-12-18-YYC3-WebsiteBuilder-生产闭环方案.md
title: YYC³ Website Builder 生产闭环方案
description: 基于开源标杆工程实践的生产闭环设计 — 测试体系、发布版本、Preview 流水线、状态持久化、安全治理
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: final
tags: [production, pipeline, testing, release]
category: report
language: zh-CN
audience: developers,operators
complexity: intermediate
---

# YYC³ Website Builder 生产闭环方案

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_

---

## 一、闭环总览

生产闭环 = 质量（测试门禁）→ 集成（PR Preview）→ 交付（版本与发布）→ 数据（持久化与迁移）→ 治理（安全与社区）。本项目现状：CI 已含 install（Dependabot PR 分流）→ tsc → oxfmt check → build 三门禁，主分支保护由 GitHub 端配置，社区文件齐备。以下补齐剩余四环。

## 二、质量环：测试体系（对标 Webstudio/GrapesJS）

**分层与工具**：

| 层   | 工具                  | 覆盖                                                    |
| ---- | --------------------- | ------------------------------------------------------- |
| 单元 | Vitest（jsdom）       | 撤销重做栈、区块树增删移动、序列化 round-trip、词典回退 |
| 组件 | React Testing Library | 三面板、属性编辑器、Add Section 模态                    |
| E2E  | Playwright            | 增删区块→undo/redo→导出全链路、多端预览切换             |

**落地命令**：`pnpm add -D vitest @testing-library/react @testing-library/user-event jsdom @playwright/test`

**优先覆盖路径（四家共同的重灾区）**：undo/redo、树操作、serialize→deserialize 等价性、导入导出。

**CI 结构演进**（照抄 GrapesJS 起、Webstudio 收）：现状单 job → 拆 `test.yml`（按套件）与 `quality.yml`（typecheck/lint/format）双流水线 → 终态矩阵 + shard + 生成物一致性检查。缓存三件套已具其二（pnpm store 缓存已有、Playwright 浏览器缓存待加 E2E 后引入，key 含 `hashFiles('pnpm-lock.yaml')`）。

## 三、集成环：PR Preview

**推荐方案：GitHub Pages artifact 三件套**（零外部账号、无商业条款风险）：

1. main push → `actions/configure-pages` + `upload-pages-artifact` + `deploy-pages`，`concurrency: group: pages`；
2. PR → 保守方案（artifact 下载链接评论）优先；若要直链预览用 `rossjrw/pr-preview-action@v1`，须注意主部署 `clean-exclude: pr-preview/` 且 Workflow permissions 设 Read/Write；
3. Vite `base: '/YYC3-Website-Builder-App/'`（Pages 子路径是失败第一大原因）；
4. **安全红线**：fork PR 绝不触发带写权限 job（对标 Webstudio `safe-to-deploy` 标签门控模式）。

备选：Vercel Hobby（100 部署/天，禁商用）/ Netlify Free（预览不计费，300 credits/月）。

## 四、交付环：版本与发布

本项目为应用不发布 npm，但 pnpm workspace 形态选 **Changesets**（对标 Craft.js release.yml 样例）：

1. `pnpm add -D @changesets/cli && pnpm changeset init`；config：`baseBranch: "main"`，changelog 用 `@changesets/changelog-github`；
2. release workflow：`changesets/action@v1`（version: `pnpm changeset version`；publish 仅未来拆 SDK 包时启用）；
3. 近期收益即 Git tag + CHANGELOG.md 自动化；未来若拆「YYC³ 区块 SDK」npm 包，仿 GrapesJS 拆 latest/rc 双通道 + Webstudio 式发布冒烟 job。

## 五、数据环：状态持久化（对标 GrapesJS/Zustand 实战）

**分三步**：

1. **v1 localStorage**：zustand `persist` + `version: 1` + `migrate`（纯函数链式 v0→v1）+ `partialize`（只存文档态，排除选中/历史栈等瞬态）；
2. **写安全**：状态增大后迁 IndexedDB（`idb-keyval` 官方路径），写入加 250ms 静默 + 1000ms 上限的合并调度（防写放大卡主线程——实测 1.5MB 全量同步落盘耗 809ms）；`skipHydration` + 水合门控避免首屏闪默认态；
3. **导入导出**：`Blob` 下载 `.yyc3.json`（顶层 `{ version, data }`），导入走校验 + 版本迁移，**永远作为新项目打开**（不覆盖现有项目）；round-trip 测试纳入 Vitest。

**格式红线**（GrapesJS 教训）：持久层必须是含编辑语义的 JSON；导出 HTML 永不用于反向加载。

## 六、治理环：安全与社区工程

**已达成**：workflow 顶层 `permissions: contents: read`、Dependabot 双生态（npm + github-actions 周更）、SECURITY.md、MIT LICENSE、CoC、CONTRIBUTING。

**待办（OpenSSF Scorecard 得分项）**：

| 项                  | 动作                                                                                                                                               | 优先级 |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Branch-Protection   | GitHub 端开启 main 保护 + 必需状态检查                                                                                                             | P0     |
| Pinned-Dependencies | 第三方 Action 逐步改 commit SHA 固定（stepsecurity.io 可自动生成）                                                                                 | P1     |
| CI-Tests            | 测试门禁上线后设为 required check                                                                                                                  | P1     |
| Scorecard 徽章      | `ossf/scorecard-action@v2`（`publish_results: true` + `id-token: write`，仅 main push/schedule 触发），README 增 `api.securityscorecards.dev` 徽章 | P2     |
| Code-Review         | CODEOWNERS + ≥1 审批（多协作者场景）                                                                                                               | P2     |

## 七、闭环验收清单

- [x] CI 门禁：tsc + oxfmt check + build（真实运行通过，main 全绿）
- [x] 依赖自动更新：Dependabot npm + github-actions（10 个安全 PR 已合并）
- [x] 社区健康文件四件套
- [x] 本地/远程双环境构建验证（本地 905ms、CI 31s）
- [x] Vitest 单测门禁（2026-12-19 落地：20 用例 + coverage artifact，见生产闭环实施总结）
- [ ] Playwright E2E + 浏览器缓存（待续）
- [x] PR Preview 流水线（main→Pages 预发已上线：https://yyc-cube.github.io/YYC3-Website-Builder-App/；PR 直链预览待续）
- [x] Changesets 版本自动化（release.yml + .changeset/）
- [x] 状态持久化 v1（src/state persist + App.tsx 水合）
- [x] OpenSSF Scorecard 徽章与 Branch-Protection（首评 5.3/10；分支保护 strict + 1 审批生效）
- [x] CodeQL SAST（周扫 + push/PR，0 告警）

> 2026-12-19 更新：以上勾选项的落地详情与验证记录见《[2026-12-19-YYC3-WebsiteBuilder-生产闭环实施总结](./2026-12-19-YYC3-WebsiteBuilder-生产闭环实施总结.md)》。

---

© 2026 YanYuCloudCube™（YYC³）· YYC³ Team
