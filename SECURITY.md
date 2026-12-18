---
file: SECURITY.md
title: YYC³ 网站构建器安全政策
description: YYC³ 网站构建器安全漏洞报告流程与支持版本政策
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: stable
tags: [security, policy, vulnerability]
category: community
language: zh-CN
audience: developers,users
complexity: basic
---

# 安全政策

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_

## 一、支持版本

| 版本              | 支持状态           |
| ----------------- | ------------------ |
| main 分支（最新） | ✅ 支持            |
| 历史发布 tag      | 以修复版本发布为准 |

## 二、报告漏洞

我们高度重视安全问题。请 **不要** 通过公开 Issue、PR 或讨论区披露安全漏洞。

报告方式（任选其一）：

1. **GitHub 私密披露**：仓库 → Security → Report a vulnerability（GitHub Security Advisories）。
2. **邮件**：**admin@0379.email**（YYC³ Team）。

报告时请包含：影响版本/提交哈希、漏洞类型与影响、复现步骤或 PoC、缓解建议。请勿包含任何真实密钥、令牌或隐私数据。

我们承诺在 **3 个工作日内** 确认收悉，并在确认后同步处理进度；修复发布前遵守保密约定。

## 三、已知风险面与建议

- 本项目为 Figma Make 导出的 React + Vite 应用，依赖由 Dependabot 周期更新（见 `.github/dependabot.yml`）。
- `.npmrc` 将 `@make-kits` 指向 Figma 私有 registry，`@yyc3` 指向公共 npm registry；请勿在配置中提交任何令牌。
- 仓库使用 Git LFS 管理二进制资源；请勿提交密钥、证书或环境变量文件（`.env*` 已被忽略）。

## 四、安全编码要求

- 新增依赖前评估维护状态与已知 CVE（优先选用近期有更新的包）。
- 不在代码、日志、文档中出现明文密钥。
- 提交前运行 `pnpm install && pnpm build` 确认依赖解析正常。

---

© 2026 YanYuCloudCube™（YYC³）· YYC³ Team
