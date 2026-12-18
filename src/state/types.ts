/**
 * file: types.ts
 * description: YYC³ 网站构建器状态层类型 — 从 App.tsx 提取的领域模型与文档态定义
 * author: YYC³ Team <admin@0379.email>
 * version: v1.0.0
 * created: 2026-12-19
 * updated: 2026-12-19
 * status: active
 * tags: [state, types, domain]
 * language: zh-CN
 * copyright: © 2026 YanYuCloudCube™（YYC³）
 * license: MIT
 */

import type { Block, BlockContent, BlockType, BlockStyles, Page, SiteSettings } from "../app/App";

export type { Block, BlockContent, BlockType, BlockStyles, Page, SiteSettings };

export interface ProjectDoc {
  blocks: Block[];
  pages: Page[];
  activePageId: string;
  siteSettings: SiteSettings;
}

/** 持久化信封：顶层版本号，为未来 schema 迁移预留。 */
export interface PersistedProject {
  version: number;
  data: ProjectDoc;
}

export const PROJECT_SCHEMA_VERSION = 1;
