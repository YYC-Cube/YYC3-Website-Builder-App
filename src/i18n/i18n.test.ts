/**
 * file: i18n.test.ts
 * description: i18n 词典回退单元测试 — zh-CN 默认、en 回退、缺失键回退行为
 * author: YYC³ Team <admin@0379.email>
 * version: v1.0.0
 * created: 2026-12-19
 * updated: 2026-12-19
 * status: active
 * tags: [test, i18n]
 * language: zh-CN
 * copyright: © 2026 YanYuCloudCube™（YYC³）
 * license: MIT
 */

import { describe, expect, it } from "vitest";
import { i18n, t } from "../i18n";

describe("i18n 词典", () => {
  it("默认语种为 zh-CN", () => {
    expect(i18n.getLocale()).toBe("zh-CN");
  });

  it("zh-CN 词条可取", () => {
    expect(t("app.title")).toBe("YYC³ 网站构建器");
  });

  it("缺失键回退到键名本身（不抛异常）", () => {
    expect(t("no.such.key")).toBe("no.such.key");
  });

  it("en 词条存在（回退语种完备性）", () => {
    const en = i18n.getTranslations("en");
    expect((en as Record<string, unknown>)?.app).toBeDefined();
  });
});
