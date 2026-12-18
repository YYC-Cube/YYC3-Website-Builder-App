/**
 * file: history.ts
 * description: 纯函数撤销重做时间线 — 结构共享的 JSON Patch 模式（对标 Craft.js immer Patches 思路，零依赖实现）
 * author: YYC³ Team <admin@0379.email>
 * version: v1.0.0
 * created: 2026-12-19
 * updated: 2026-12-19
 * status: active
 * tags: [state, undo, redo, history]
 * language: zh-CN
 * copyright: © 2026 YanYuCloudCube™（YYC³）
 * license: MIT
 */

import type { ProjectDoc } from "./types";

/**
 * 路径式补丁：path 为文档态内的 JSON Pointer 简化数组（如 ["blocks", 3, "visible"]）。
 * 采用「前后值快照对」而非双向补丁，实现简单且天然支持任意嵌套与数组移动。
 */
export interface DocPatch {
  path: (string | number)[];
  before: unknown;
  after: unknown;
}

export interface HistoryEntry {
  /** 合并窗口标识：同一 mergeKey 且在窗口期内的连续补丁合并为一条历史。 */
  key: string;
  patches: DocPatch[];
}

export const HISTORY_LIMIT = 500;
/** 行内编辑合并窗口（ms）：窗口内的同 key 补丁并入最近一条历史（对标 Craft.js throttle 500ms）。 */
export const MERGE_WINDOW_MS = 500;

export interface Timeline {
  entries: HistoryEntry[];
  /** pointer 指向当前态；>=0 即可 undo。 */
  pointer: number;
  lastAt: number;
}

export const initialTimeline = (): Timeline => ({
  entries: [],
  pointer: -1,
  lastAt: 0,
});

/**
 * 记录一次变更（before/after 均为文档快照时由 diff 产生补丁）。
 * 合并规则：距上次记录 < MERGE_WINDOW_MS 且 key 相同 → 并入最近一条（该条仍保持 redo-able）。
 * 新记录会丢弃 pointer 之后的 redo 分支。
 */
export function record(tl: Timeline, key: string, patches: DocPatch[], now = Date.now()): Timeline {
  if (patches.length === 0) return tl;
  const { entries, pointer, lastAt } = tl;
  const last = entries[pointer];
  const canMerge =
    pointer >= 0 && last !== undefined && last.key === key && now - lastAt < MERGE_WINDOW_MS;
  if (canMerge) {
    const merged: HistoryEntry = { key, patches: [...last.patches, ...patches] };
    const nextEntries = entries.slice(0, pointer + 1);
    nextEntries[pointer] = merged;
    return { entries: nextEntries, pointer, lastAt: now };
  }
  const nextEntries = entries.slice(0, pointer + 1);
  nextEntries.push({ key, patches });
  const overflow = nextEntries.length - HISTORY_LIMIT;
  const trimmed = overflow > 0 ? nextEntries.slice(overflow) : nextEntries;
  return { entries: trimmed, pointer: trimmed.length - 1, lastAt: now };
}

function getByPath(doc: ProjectDoc, path: (string | number)[]): unknown {
  let cur: unknown = doc;
  for (const seg of path) {
    if (cur === null || cur === undefined) return undefined;
    if (typeof seg === "number") {
      cur = (cur as unknown[])[seg];
    } else {
      cur = (cur as Record<string, unknown>)[seg];
    }
  }
  return cur;
}

function setByPath(doc: unknown, path: (string | number)[], value: unknown): unknown {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  if (typeof head === "number") {
    const arr = [...(doc as unknown[])];
    if (value === undefined && rest.length === 0) {
      // 数组元素删除：splice 而非留洞
      arr.splice(head, 1);
    } else {
      arr[head] = setByPath(arr[head], rest, value);
    }
    return arr;
  }
  const obj = { ...(doc as Record<string, unknown>) };
  obj[head] = setByPath(obj[head], rest, value);
  return obj;
}

function applyPatches(
  doc: ProjectDoc,
  entry: HistoryEntry,
  pick: (p: DocPatch) => unknown,
  reverse: boolean,
): ProjectDoc {
  let cur: unknown = doc;
  const patches = reverse ? [...entry.patches].reverse() : entry.patches;
  for (const p of patches) {
    cur = setByPath(cur, p.path, pick(p));
  }
  return cur as ProjectDoc;
}

export function undo(tl: Timeline, doc: ProjectDoc): { timeline: Timeline; doc: ProjectDoc } {
  if (tl.pointer < 0) return { timeline: tl, doc };
  const entry = tl.entries[tl.pointer];
  return {
    timeline: { ...tl, pointer: tl.pointer - 1 },
    // 逆序应用 before 值（从最新补丁回退到最旧）
    doc: applyPatches(doc, entry, (p) => p.before, true),
  };
}

export function redo(tl: Timeline, doc: ProjectDoc): { timeline: Timeline; doc: ProjectDoc } {
  if (tl.pointer >= tl.entries.length - 1) return { timeline: tl, doc };
  const entry = tl.entries[tl.pointer + 1];
  return {
    timeline: { ...tl, pointer: tl.pointer + 1 },
    doc: applyPatches(doc, entry, (p) => p.after, false),
  };
}

export const canUndo = (tl: Timeline): boolean => tl.pointer >= 0;
export const canRedo = (tl: Timeline): boolean => tl.pointer < tl.entries.length - 1;
export const historyDepth = (tl: Timeline): number => tl.entries.length;

/**
 * 通用快照 diff：浅比较路径叶子，产出 DocPatch 列表（before/after 值对）。
 * 覆盖 blocks 数组长度变化与对象属性变化；深层未变化分支结构共享。
 */
export function diffProject(before: ProjectDoc, after: ProjectDoc): DocPatch[] {
  const patches: DocPatch[] = [];
  const walk = (b: unknown, a: unknown, path: (string | number)[]) => {
    if (b === a) return;
    const bArr = Array.isArray(b);
    const aArr = Array.isArray(a);
    if (bArr !== aArr) {
      patches.push({ path, before: b, after: a });
      return;
    }
    if (bArr && aArr) {
      if (b.length !== a.length) {
        // 数组长度变化：整组替换为单一补丁，避免多补丁间索引相互依赖（undo 逆序错位）
        patches.push({ path, before: b, after: a });
        return;
      }
      for (let i = 0; i < b.length; i++) {
        const bv = b[i];
        const av = a[i];
        if (bv !== av) {
          if (isPlain(bv) && isPlain(av)) walk(bv, av, [...path, i]);
          else patches.push({ path: [...path, i], before: bv, after: av });
        }
      }
      return;
    }
    if (isPlain(b) && isPlain(a)) {
      const keys = new Set([...Object.keys(b), ...Object.keys(a)]);
      for (const k of keys) {
        const bv = (b as Record<string, unknown>)[k];
        const av = (a as Record<string, unknown>)[k];
        walk(bv, av, [...path, k]);
      }
      return;
    }
    patches.push({ path, before: b, after: a });
  };
  walk(before, after, []);
  return patches;
}

function isPlain(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
