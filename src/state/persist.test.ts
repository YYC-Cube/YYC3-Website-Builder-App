/**
 * file: persist.test.ts
 * description: 状态持久化单元测试 — 序列化 round-trip、版本迁移、损坏数据降级、合并写调度
 * author: YYC³ Team <admin@0379.email>
 * version: v1.0.0
 * created: 2026-12-19
 * updated: 2026-12-19
 * status: active
 * tags: [test, persistence]
 * language: zh-CN
 * copyright: © 2026 YanYuCloudCube™（YYC³）
 * license: MIT
 */

import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  clearStorage,
  createSaveScheduler,
  deserialize,
  exportProject,
  importProject,
  loadFromStorage,
  saveToStorage,
  serialize,
} from "./persist";
import { PROJECT_SCHEMA_VERSION, type ProjectDoc } from "./types";

const doc: ProjectDoc = {
  blocks: [],
  pages: [{ id: "p1", name: "Home", slug: "/" }],
  activePageId: "p1",
  siteSettings: { name: "S", domain: "d", description: "x", primaryColor: "#6366f1" },
};

describe("persist", () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("serialize/deserialize round-trip 等价", () => {
    const raw = serialize(doc);
    const back = deserialize(raw);
    expect(back).toEqual(doc);
    const env = JSON.parse(raw);
    expect(env.version).toBe(PROJECT_SCHEMA_VERSION);
  });

  it("无版本号数据按 v0 迁移", () => {
    const raw = JSON.stringify({ data: doc }); // 旧格式：无 version
    const back = deserialize(raw);
    expect(back).toEqual(doc);
  });

  it("损坏 JSON 降级为 null（不抛异常）", () => {
    expect(deserialize("{broken")).toBeNull();
    expect(deserialize("null")).toBeNull();
    expect(deserialize("42")).toBeNull();
  });

  it("结构不合法降级为 null", () => {
    expect(deserialize(JSON.stringify({ version: 1, data: { blocks: "no" } }))).toBeNull();
  });

  it("storage save/load/clear 闭环", () => {
    saveToStorage(doc);
    expect(loadFromStorage()).toEqual(doc);
    clearStorage();
    expect(loadFromStorage()).toBeNull();
  });

  it("导出/导入文件级 round-trip", () => {
    const blob = exportProject(doc);
    expect(blob.type).toBe("application/json");
    const text = JSON.stringify(JSON.parse(JSON.stringify(doc)));
    const back = importProject(JSON.stringify({ version: 1, data: JSON.parse(text) }));
    expect(back).toEqual(doc);
  });

  it("合并写调度：窗口内多次 save 只写一次", () => {
    vi.useFakeTimers();
    const write = vi.fn();
    const sched = createSaveScheduler(write, 250, 1000);
    sched.save(doc);
    sched.save({ ...doc, activePageId: "p2" });
    sched.save({ ...doc, activePageId: "p3" });
    expect(write).not.toHaveBeenCalled();
    vi.advanceTimersByTime(300);
    expect(write).toHaveBeenCalledTimes(1);
    // 尾部写入为最后一次的文档
    expect(write.mock.calls[0][0].activePageId).toBe("p3");
    vi.useRealTimers();
  });

  it("合并写调度：超上限强制冲刷", () => {
    vi.useFakeTimers();
    const write = vi.fn();
    const sched = createSaveScheduler(write, 250, 1000);
    sched.save(doc);
    vi.advanceTimersByTime(1100);
    expect(write).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
