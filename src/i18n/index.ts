/**
 * file: i18n/index.ts
 * description: YYC³ 双语国际化基础设施 — 基于 @yyc3/i18n-core，默认中文（zh-CN），回退英文（en）
 * author: YYC³ Team <admin@0379.email>
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [i18n, bilingual, yyc3]
 * language: zh-CN
 * copyright: © 2026 YanYuCloudCube™（YYC³）
 * license: MIT
 */

// 浏览器环境须使用 ./browser 子路径导出（主入口 dist/index.js 依赖 Node 内建 crypto/timers）
import { I18nEngine } from "@yyc3/i18n-core/browser";
import { useEffect, useState } from "react";
import type { Locale, TranslationMap } from "@yyc3/i18n-core/browser";

/**
 * YYC³ 设计语言：双语全局全维度覆盖。
 * 当前语种：中文；默认显示：中文；回退：英文。
 * 语言包来源：npm i @yyc3/i18n-core（YYC³ 智能应用链国际化基础设施层）。
 */
export const DEFAULT_LOCALE: Locale = "zh-CN";
export const FALLBACK_LOCALE: Locale = "en";

export const i18n = new I18nEngine({
  locale: DEFAULT_LOCALE,
  fallbackLocale: FALLBACK_LOCALE,
});

// ─── 中文（默认语种）───────────────────────────────────────────────

const zhCN: TranslationMap = {
  app: {
    title: "YYC³ 网站构建器",
    tagline: "言启象限 | 语枢未来",
    taglineAlt: "万象归元于云枢 | 深栈智启新纪元",
    description: "让用户以完全掌控的设计与功能构建、定制并管理网站。",
  },
  editor: {
    topBar: "顶栏",
    blocks: "区块",
    pages: "页面",
    layers: "图层",
    style: "样式",
    content: "内容",
    site: "站点",
    settings: "设置",
    preview: "预览",
    undo: "撤销",
    redo: "重做",
    addSection: "添加区块",
  },
  device: {
    desktop: "桌面端",
    tablet: "平板端",
    mobile: "移动端",
  },
};

// ─── 英文（回退语种）───────────────────────────────────────────────

const en: TranslationMap = {
  app: {
    title: "YYC³ Website Builder",
    tagline: "Words Initiate Quadrants, Language Serves as Core for Future",
    taglineAlt:
      "All things converge in cloud pivot; Deep stacks ignite a new era of intelligence",
    description:
      "Build, customize, and manage websites with full control over design and functionality.",
  },
  editor: {
    topBar: "Top Bar",
    blocks: "Blocks",
    pages: "Pages",
    layers: "Layers",
    style: "Style",
    content: "Content",
    site: "Site",
    settings: "Settings",
    preview: "Preview",
    undo: "Undo",
    redo: "Redo",
    addSection: "Add Section",
  },
  device: {
    desktop: "Desktop",
    tablet: "Tablet",
    mobile: "Mobile",
  },
};

i18n.registerTranslation("zh-CN", zhCN);
i18n.registerTranslation("en", en);

/** 译名函数（中文优先，英文回退）。 */
export function t(key: string, params?: Record<string, string>): string {
  return i18n.t(key, params);
}

/** React Hook：订阅语种变化，返回当前语种与切换函数。 */
export function useLocale(): {
  locale: Locale;
  setLocale: (locale: Locale) => Promise<void>;
} {
  const [locale, setLocaleState] = useState<Locale>(i18n.getLocale());
  useEffect(() => i18n.subscribe(setLocaleState), []);
  return { locale, setLocale: (l) => i18n.setLocale(l) };
}
