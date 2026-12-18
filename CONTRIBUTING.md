---
file: CONTRIBUTING.md
title: YYC³ Website Builder 贡献指南
description: YYC³ 网站构建器项目贡献流程 — 环境准备、分支规范、提交规范、评审与合并
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: stable
tags: [contributing, community, workflow]
category: community
language: zh-CN
audience: developers
complexity: basic
---

# YYC³ Website Builder 贡献指南

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**

感谢关注并参与 YYC³ 网站构建器（YYC3-Website-Builder-App）！请阅读本指南后再提交贡献。

## 一、行为准则

参与本项目即表示同意 [行为准则](./CODE_OF_CONDUCT.md)。

## 二、环境准备

| 要求    | 版本 | 说明                                      |
| ------- | ---- | ----------------------------------------- |
| Node.js | 22   | 见 `.mise.toml`，建议通过 mise 安装       |
| pnpm    | 10.x | 包管理器，`npm i -g pnpm` 或 mise         |
| Git     | 最新 | 需启用 Git LFS（仓库含 PNG 等二进制资源） |

```bash
git clone git@github.com:YYC-Cube/YYC3-Website-Builder-App.git
cd YYC3-Website-Builder-App
pnpm install
pnpm dev      # 开发服务器（Vite）
pnpm build    # 生产构建
pnpm format   # oxfmt 格式化
npx tsc --noEmit  # 类型检查
```

## 三、开发流程

1. 从 `main` 拉出功能分支：`git checkout -b feat/your-feature`
2. 开发并保证：构建通过、类型检查零错误、不引入新的依赖风险。
3. 遵循仓库内标规文档：`docs/YYC3-团队通用-标规文档`（命名规范、标头标尾、文档闭环）。
4. 提交前运行格式化与类型检查。

## 四、提交规范

采用 Conventional Commits：

```
<type>(<scope>): <subject>

type: feat | fix | docs | style | refactor | perf | test | build | ci | chore
```

示例：`fix(ci): 移除 workspace 子目录的 Dependabot 更新冲突`

## 五、Pull Request

- 一个 PR 聚焦一个变更主题，避免混合无关改动。
- 描述中说明：变更原因、影响范围、验证方式（构建/测试结果）。
- 所有新增文档须包含标规要求的 front matter 标头。
- CI 与类型检查通过后方可合并。

## 六、问题反馈

- Bug：提交 Issue，附复现步骤、环境信息、日志摘要。
- 安全漏洞：**不要**提交公开 Issue，参见 [安全政策](./SECURITY.md)。

## 七、许可

提交即表示你同意以 [MIT License](./LICENSE) 授权你的贡献。

---

© 2026 YanYuCloudCube™（YYC³）· YYC³ Team
