/**
 * file: persist.ts
 * description: YYC³ 网站构建器状态持久化 — 版本化 JSON 信封 + localStorage v1 + 链式迁移 + 合并写调度
 * author: YYC³ Team <admin@0379.email>
 * version: v1.0.0
 * created: 2026-12-19
 * updated: 2026-12-19
 * status: active
 * tags: [state, persistence, migrate]
 * language: zh-CN
 * copyright: © 2026 YanYuCloudCube™（YYC³）
 * license: MIT
 */

import { PROJECT_SCHEMA_VERSION, type PersistedProject, type ProjectDoc } from "./types";

const STORAGE_KEY = "yyc3-website-builder:project";

/**
 * 迁移链：migrations[v] 将版本 v 的数据升到 v+1。
 * 纯函数、可单测；新增 schema 变更时追加一档。
 */
const migrations: Record<number, (data: unknown) => unknown> = {
  // v0 → v1：历史数据不带版本号，视为 v0（结构兼容，直接透传 + 规范化）。
  0: (data) => data,
};

export function migrate(data: unknown, fromVersion: number): ProjectDoc {
  let cur = data;
  let v = fromVersion;
  while (v < PROJECT_SCHEMA_VERSION) {
    const step = migrations[v];
    if (!step) {
      throw new Error(`no migration from version ${v} (target ${PROJECT_SCHEMA_VERSION})`);
    }
    cur = step(cur);
    v += 1;
  }
  return cur as ProjectDoc;
}

function isValidDoc(v: unknown): v is ProjectDoc {
  if (typeof v !== "object" || v === null) return false;
  const d = v as Record<string, unknown>;
  return (
    Array.isArray(d.blocks) &&
    Array.isArray(d.pages) &&
    typeof d.activePageId === "string" &&
    typeof d.siteSettings === "object" &&
    d.siteSettings !== null
  );
}

export function serialize(doc: ProjectDoc): string {
  const envelope: PersistedProject = { version: PROJECT_SCHEMA_VERSION, data: doc };
  return JSON.stringify(envelope);
}

export function deserialize(raw: string): ProjectDoc | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const env = parsed as Record<string, unknown>;
    const version = typeof env.version === "number" ? env.version : 0;
    const doc = migrate(env.data, version);
    return isValidDoc(doc) ? doc : null;
  } catch {
    return null;
  }
}

export function saveToStorage(doc: ProjectDoc, storage?: Storage): void {
  const s = storage ?? safeLocalStorage();
  if (!s) return;
  s.setItem(STORAGE_KEY, serialize(doc));
}

export function loadFromStorage(storage?: Storage): ProjectDoc | null {
  const s = storage ?? safeLocalStorage();
  if (!s) return null;
  const raw = s.getItem(STORAGE_KEY);
  return raw === null ? null : deserialize(raw);
}

export function clearStorage(storage?: Storage): void {
  const s = storage ?? safeLocalStorage();
  if (!s) return;
  s.removeItem(STORAGE_KEY);
}

/**
 * 合并写调度器（防写放大，对标行业实践 250ms 静默 + 1000ms 上限）：
 * 窗口内多次 save 请求合并为至多一次尾部写入。
 */
export function createSaveScheduler(
  write: (doc: ProjectDoc) => void,
  quietMs = 250,
  maxMs = 1000,
): { save: (doc: ProjectDoc) => void; flush: () => void; cancel: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let deadline: ReturnType<typeof setTimeout> | null = null;
  let pending: ProjectDoc | null = null;
  const flush = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (deadline !== null) {
      clearTimeout(deadline);
      deadline = null;
    }
    if (pending !== null) {
      const doc = pending;
      pending = null;
      write(doc);
    }
  };
  return {
    save(doc: ProjectDoc) {
      pending = doc;
      if (timer === null) {
        timer = setTimeout(flush, quietMs);
        deadline = setTimeout(flush, maxMs);
      }
    },
    flush,
    cancel() {
      pending = null;
      flush();
    },
  };
}

function safeLocalStorage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

/** 导出/导入（文件级 round-trip，复用同一信封格式）。 */
export function exportProject(doc: ProjectDoc): Blob {
  return new Blob([serialize(doc)], { type: "application/json" });
}

export function importProject(raw: string): ProjectDoc | null {
  return deserialize(raw);
}
