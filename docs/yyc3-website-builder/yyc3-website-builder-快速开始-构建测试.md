---
file: yyc3-website-builder-快速开始-构建测试.md
title: YYC³ Website Builder 快速开始与构建测试
description: 环境准备、安装、开发、构建、类型检查与验证流程
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: stable
tags: [quickstart, build, test]
category: developer-docs
language: zh-CN
audience: developers
complexity: basic
---

# YYC³ Website Builder 快速开始与构建测试

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_

---

## 一、环境准备

| 要求    | 版本 | 校验命令          |
| ------- | ---- | ----------------- |
| Node.js | 22   | `node -v`         |
| pnpm    | 10.x | `pnpm -v`         |
| Git LFS | 最新 | `git lfs version` |

工具链版本由 `.mise.toml` 声明，建议 `mise install` 一步到位。

## 二、安装与运行

```bash
git clone git@github.com:YYC-Cube/YYC3-Website-Builder-App.git
cd YYC3-Website-Builder-App
pnpm install
pnpm dev
```

Figma Make 环境内开发服务器常驻 `$PORT`（默认 8443），源码变更热更新；非 Figma 环境下 `pnpm dev` 使用 `vite --config vite.figma.config.ts` 启动。

## 三、构建与静态检查

```bash
npx tsc --noEmit   # 类型检查（零错误为通过线）
pnpm build         # 生产构建（vite.figma.config.ts）
pnpm preview       # 本地预览构建产物
pnpm format        # oxfmt 格式化
```

## 四、验证清单（手工冒烟）

1. 页面加载：编辑器三面板 + 顶栏正常渲染，标题显示「YYC³ 网站构建器 | YYC³ Website Builder」，语言为 `zh-CN`。
2. 图标：浏览器标签 favicon 来自 `public/yyc3-icons/web/favicon-*.png`。
3. 区块编辑：点击区块 → 工具栏出现（上移/下移/复制/显隐/删除）→ 文本进入行内编辑。
4. 历史操作：`undo`/`redo` 正确回退与恢复区块快照。
5. 多端预览：切换 桌面/平板(768px)/移动(375px) 视口宽度生效。
6. 新增区块：Add Section 模态按分组过滤搜索并插入。

## 五、依赖与 registry 说明

`.npmrc` 配置三个 scope：`@jsr` → jsr.io；`@make-kits` → Figma 私有 registry（figma-managed，勿改动）；`@yyc3` → **公共 npm registry**（文件尾部覆盖声明，用于安装 `@yyc3/i18n-core` 等自研包）。若 Figma 重新生成 `.npmrc`，需保留尾部的 `@yyc3` 覆盖行。

---

© 2026 YanYuCloudCube™（YYC³）· YYC³ Team
