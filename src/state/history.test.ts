/**
 * file: history.test.ts
 * description: 撤销重做时间线单元测试 — record/undo/redo/合并窗口/上限裁剪/diff 等价性
 * author: YYC³ Team <admin@0379.email>
 * version: v1.0.0
 * created: 2026-12-19
 * updated: 2026-12-19
 * status: active
 * tags: [test, undo, redo]
 * language: zh-CN
 * copyright: © 2026 YanYuCloudCube™（YYC³）
 * license: MIT
 */

import { describe, expect, it } from "vitest";
import {
  canRedo,
  canUndo,
  diffProject,
  historyDepth,
  initialTimeline,
  record,
  redo,
  undo,
  HISTORY_LIMIT,
} from "./history";
import type { ProjectDoc } from "./types";

const doc = (over: Partial<ProjectDoc> = {}): ProjectDoc => ({
  blocks: [
    {
      id: "b1",
      type: "hero",
      label: "Hero",
      visible: true,
      styles: { background: "#111", textColor: "#fff", paddingY: 80, align: "center" },
      content: {
        badge: "",
        heading: "Hello",
        subheading: "",
        body: "",
        ctaText: "",
        ctaUrl: "",
        ctaSecondaryText: "",
        ctaSecondaryUrl: "",
        tagline: "",
        copyright: "",
        submitText: "",
        imageCaption: "",
        navLinks: [],
        features: [],
        testimonials: [],
        pricingPlans: [],
        footerColumns: [],
        socialLinks: [],
      },
    },
  ],
  pages: [{ id: "p1", name: "Home", slug: "/" }],
  activePageId: "p1",
  siteSettings: { name: "S", domain: "d", description: "x", primaryColor: "#6366f1" },
  ...over,
});

describe("timeline undo/redo", () => {
  it("undo 回到前态，redo 恢复", () => {
    let tl = initialTimeline();
    let d = doc();
    const d2 = doc({
      activePageId: "p1",
      siteSettings: { name: "S2", domain: "d", description: "x", primaryColor: "#6366f1" },
    });
    tl = record(tl, "site", diffProject(d, d2));
    d = d2;

    const u = undo(tl, d);
    expect(u.doc.siteSettings.name).toBe("S");
    expect(canUndo(u.timeline)).toBe(false);

    const r = redo(u.timeline, u.doc);
    expect(r.doc.siteSettings.name).toBe("S2");
  });

  it("undo 后新记录丢弃 redo 分支", () => {
    let tl = initialTimeline();
    let d = doc();
    const base = Date.now();
    const d2 = doc({
      activePageId: "p2",
      pages: [
        { id: "p1", name: "Home", slug: "/" },
        { id: "p2", name: "A", slug: "/a" },
      ],
    });
    const d3 = doc({
      activePageId: "p3",
      pages: [
        { id: "p1", name: "Home", slug: "/" },
        { id: "p2", name: "A", slug: "/a" },
        { id: "p3", name: "B", slug: "/b" },
      ],
    });

    // 显式递增时间戳，避免同 key 落入合并窗口
    tl = record(tl, "pages", diffProject(d, d2), base);
    d = d2;
    tl = record(tl, "pages", diffProject(d, d3), base + 10_000);
    d = d3;

    const u = undo(tl, d); // 回到 d2
    expect(u.doc.activePageId).toBe("p2");
    // 分叉：新记录
    const d4 = doc({ activePageId: "p4", pages: [{ id: "p1", name: "Home", slug: "/" }] });
    const tl2 = record(u.timeline, "pages", diffProject(u.doc, d4), base + 20_000);
    expect(canRedo(tl2)).toBe(false);
  });

  it("合并窗口内同 key 连续补丁并入一条", () => {
    let tl = initialTimeline();
    let d = doc();
    const base = Date.now();
    const d2 = doc({
      siteSettings: { name: "A", domain: "d", description: "x", primaryColor: "#6366f1" },
    });
    const d3 = doc({
      siteSettings: { name: "AB", domain: "d", description: "x", primaryColor: "#6366f1" },
    });
    const d4 = doc({
      siteSettings: { name: "ABC", domain: "d", description: "x", primaryColor: "#6366f1" },
    });
    tl = record(tl, "inline", diffProject(d, d2), base);
    tl = record(tl, "inline", diffProject(d2, d3), base + 100);
    tl = record(tl, "inline", diffProject(d3, d4), base + 200);
    expect(historyDepth(tl)).toBe(1); // 合并为一条
    const u = undo(tl, d4);
    expect(u.doc.siteSettings.name).toBe("S"); // 一次 undo 回到初始
  });

  it("超窗不合并", () => {
    let tl = initialTimeline();
    const base = Date.now();
    const d1 = doc();
    const d2 = doc({
      siteSettings: { name: "A", domain: "d", description: "x", primaryColor: "#6366f1" },
    });
    const d3 = doc({
      siteSettings: { name: "AB", domain: "d", description: "x", primaryColor: "#6366f1" },
    });
    tl = record(tl, "inline", diffProject(d1, d2), base);
    tl = record(tl, "inline", diffProject(d2, d3), base + 100_000);
    expect(historyDepth(tl)).toBe(2);
  });

  it("历史条目上限裁剪", () => {
    let tl = initialTimeline();
    let d = doc();
    const base = Date.now();
    for (let i = 0; i < HISTORY_LIMIT + 50; i++) {
      const next = doc({
        siteSettings: { name: `n${i}`, domain: "d", description: "x", primaryColor: "#6366f1" },
      });
      tl = record(tl, `k${i}`, diffProject(d, next), base + i * 1000);
      d = next;
    }
    expect(historyDepth(tl)).toBe(HISTORY_LIMIT);
  });

  it("空补丁不产生历史", () => {
    const tl = initialTimeline();
    const t2 = record(tl, "k", []);
    expect(historyDepth(t2)).toBe(0);
  });

  it("diffProject round-trip：undo 后文档与原始深相等", () => {
    const d1 = doc();
    const d2 = doc({
      blocks: [
        d1.blocks[0],
        {
          ...d1.blocks[0],
          id: "b2",
          type: "features",
          label: "Features",
          visible: false,
        },
      ],
    });
    const patches = diffProject(d1, d2);
    expect(patches.length).toBeGreaterThan(0);
    let tl = initialTimeline();
    tl = record(tl, "blocks", patches);
    const u = undo(tl, d2);
    expect(u.doc).toEqual(d1);
  });

  it("数组增删与属性变更混合补丁：undo 精确回退（回归测试）", () => {
    const d1 = doc();
    const d2 = doc({
      activePageId: "p2",
      pages: [
        { id: "p1", name: "Home", slug: "/" },
        { id: "p2", name: "A", slug: "/a" },
      ],
    });
    const d3 = doc({
      activePageId: "p3",
      pages: [
        { id: "p1", name: "Home", slug: "/" },
        { id: "p2", name: "A", slug: "/a" },
        { id: "p3", name: "B", slug: "/b" },
      ],
    });
    const base = Date.now();
    let tl = initialTimeline();
    let d = d1;
    tl = record(tl, "pages", diffProject(d, d2), base);
    d = d2;
    tl = record(tl, "pages", diffProject(d, d3), base + 10_000);
    d = d3;
    // 连续 undo 两次应精确回到 d1
    const u1 = undo(tl, d);
    expect(u1.doc).toEqual(d2);
    const u2 = undo(u1.timeline, u1.doc);
    expect(u2.doc).toEqual(d1);
  });
});
