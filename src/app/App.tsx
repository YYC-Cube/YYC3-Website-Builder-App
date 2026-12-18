import { useState, useRef, useEffect, useCallback } from "react";
import {
  type ProjectDoc,
  type Timeline,
  initialTimeline,
  record as recordHistory,
  undo as undoDoc,
  redo as redoDoc,
  canUndo,
  canRedo,
  historyDepth,
  diffProject,
  loadFromStorage,
  saveToStorage,
  createSaveScheduler,
} from "../state";
import {
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Eye,
  Globe,
  Settings,
  Plus,
  Layers,
  FileText,
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ArrowRight,
  Star,
  Users,
  Zap,
  Mail,
  Check,
  Layout,
  Menu,
  ChevronUp,
  ChevronDown,
  EyeOff,
  Type,
  Minus,
  Image,
  Square,
  Copy,
  MousePointer,
  Grid3X3,
  Code,
  X,
  Palette,
  Search,
  GripVertical,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type BlockType =
  | "navigation"
  | "hero"
  | "features"
  | "about"
  | "testimonials"
  | "pricing"
  | "cta"
  | "contact"
  | "footer"
  | "text"
  | "image"
  | "divider"
  | "spacer";

type DeviceMode = "desktop" | "tablet" | "mobile";
type LeftTab = "blocks" | "pages" | "layers";
type RightTab = "style" | "content" | "site";

interface NavLink {
  id: string;
  label: string;
  url: string;
}
interface Feature {
  id: string;
  emoji: string;
  title: string;
  description: string;
}
interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
}
interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  popular: boolean;
  ctaText: string;
}
interface FooterColumn {
  id: string;
  title: string;
  links: string[];
}
interface SocialLink {
  id: string;
  label: string;
}

export interface BlockContent {
  badge: string;
  heading: string;
  subheading: string;
  body: string;
  ctaText: string;
  ctaUrl: string;
  ctaSecondaryText: string;
  ctaSecondaryUrl: string;
  tagline: string;
  copyright: string;
  submitText: string;
  imageCaption: string;
  navLinks: NavLink[];
  features: Feature[];
  testimonials: Testimonial[];
  pricingPlans: PricingPlan[];
  footerColumns: FooterColumn[];
  socialLinks: SocialLink[];
}

export interface BlockStyles {
  background: string;
  textColor: string;
  paddingY: number;
  align: "left" | "center" | "right";
}

export interface Block {
  id: string;
  type: BlockType;
  label: string;
  visible: boolean;
  styles: BlockStyles;
  content: BlockContent;
}

export interface Page {
  id: string;
  name: string;
  slug: string;
}

export interface SiteSettings {
  name: string;
  domain: string;
  description: string;
  primaryColor: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

let counter = 0;
function uid() {
  return `id_${Date.now()}_${++counter}`;
}

const STYLE_PRESETS: Record<BlockType, Partial<BlockStyles>> = {
  navigation: { background: "#0a0a14", textColor: "#ffffff", paddingY: 1 },
  hero: { background: "#0f0f24", textColor: "#ffffff", paddingY: 7, align: "center" },
  features: { background: "#ffffff", textColor: "#111111", paddingY: 5, align: "center" },
  about: { background: "#f8f8ff", textColor: "#111111", paddingY: 5, align: "left" },
  testimonials: { background: "#07070f", textColor: "#ffffff", paddingY: 5, align: "center" },
  pricing: { background: "#ffffff", textColor: "#111111", paddingY: 5, align: "center" },
  cta: { background: "#4f46e5", textColor: "#ffffff", paddingY: 5, align: "center" },
  contact: { background: "#f8f8ff", textColor: "#111111", paddingY: 5, align: "center" },
  footer: { background: "#07070f", textColor: "#ffffff", paddingY: 4, align: "left" },
  text: { background: "#ffffff", textColor: "#111111", paddingY: 4, align: "left" },
  image: { background: "#f1f5f9", textColor: "#111111", paddingY: 3, align: "center" },
  divider: { background: "transparent", textColor: "#cccccc", paddingY: 1 },
  spacer: { background: "transparent", textColor: "#aaaaaa", paddingY: 3 },
};

const LABELS: Record<BlockType, string> = {
  navigation: "Navigation",
  hero: "Hero Section",
  features: "Features",
  about: "About",
  testimonials: "Testimonials",
  pricing: "Pricing",
  cta: "Call to Action",
  contact: "Contact Form",
  footer: "Footer",
  text: "Text Block",
  image: "Image",
  divider: "Divider",
  spacer: "Spacer",
};

function emptyContent(): BlockContent {
  return {
    badge: "",
    heading: "",
    subheading: "",
    body: "",
    ctaText: "",
    ctaUrl: "#",
    ctaSecondaryText: "",
    ctaSecondaryUrl: "#",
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
  };
}

function makeBlock(type: BlockType): Block {
  const base = emptyContent();
  const overrides: Partial<BlockContent> = (() => {
    switch (type) {
      case "navigation":
        return {
          heading: "YourBrand",
          navLinks: [
            { id: uid(), label: "Features", url: "#features" },
            { id: uid(), label: "Pricing", url: "#pricing" },
            { id: uid(), label: "About", url: "#about" },
            { id: uid(), label: "Blog", url: "#blog" },
          ],
          ctaSecondaryText: "Sign in",
          ctaSecondaryUrl: "#",
          ctaText: "Get Started",
          ctaUrl: "#",
        };
      case "hero":
        return {
          badge: "Now with AI assistance",
          heading: "Build Something Remarkable",
          subheading: "The modern platform for teams who ship fast and think big.",
          ctaText: "Get Started Free",
          ctaUrl: "#",
          ctaSecondaryText: "View Demo →",
          ctaSecondaryUrl: "#",
        };
      case "features":
        return {
          heading: "Everything You Need",
          subheading: "Powerful features designed for the way teams actually work.",
          features: [
            {
              id: uid(),
              emoji: "⚡",
              title: "Lightning Fast",
              description: "Built for speed from the ground up with zero compromise.",
            },
            {
              id: uid(),
              emoji: "🔒",
              title: "Secure by Default",
              description: "Enterprise-grade security out of the box, always on.",
            },
            {
              id: uid(),
              emoji: "🎨",
              title: "Fully Customizable",
              description: "Make it exactly yours with powerful no-code controls.",
            },
          ],
        };
      case "about":
        return {
          heading: "Our Story",
          body: "We started with one mission: make the web accessible to everyone. Today, thousands of teams trust us to build their online presence.",
          ctaText: "Learn more",
          ctaUrl: "#",
        };
      case "testimonials":
        return {
          heading: "Loved by Teams Worldwide",
          subheading: "Don't take our word for it.",
          testimonials: [
            {
              id: uid(),
              name: "Sarah K.",
              role: "CTO at Pulse",
              text: "This changed how we ship products entirely. Remarkable platform.",
            },
            {
              id: uid(),
              name: "James L.",
              role: "Founder, Drift",
              text: "I can't imagine building a site without it anymore. Pure 10x.",
            },
            {
              id: uid(),
              name: "Mia R.",
              role: "Designer, Arc",
              text: "Finally a tool that gets out of the way and lets me create freely.",
            },
          ],
        };
      case "pricing":
        return {
          heading: "Simple, Transparent Pricing",
          subheading: "No hidden fees. No surprises. Cancel anytime.",
          pricingPlans: [
            {
              id: uid(),
              name: "Starter",
              price: "$0",
              period: "/mo",
              features: ["5 pages", "1 GB storage", "Community support"],
              popular: false,
              ctaText: "Get Started",
            },
            {
              id: uid(),
              name: "Pro",
              price: "$29",
              period: "/mo",
              features: ["Unlimited pages", "10 GB storage", "Priority support", "Custom domain"],
              popular: true,
              ctaText: "Get Started",
            },
            {
              id: uid(),
              name: "Scale",
              price: "$99",
              period: "/mo",
              features: ["Everything in Pro", "100 GB storage", "Dedicated support", "Team seats"],
              popular: false,
              ctaText: "Contact Sales",
            },
          ],
        };
      case "cta":
        return {
          heading: "Ready to get started?",
          subheading: "Join 50,000+ companies already growing with us.",
          ctaText: "Start Free Trial",
          ctaUrl: "#",
        };
      case "contact":
        return {
          heading: "Get in Touch",
          subheading:
            "We'd love to hear from you. Send us a message and we'll respond within 24 hours.",
          submitText: "Send Message",
        };
      case "footer":
        return {
          heading: "YourBrand",
          tagline: "Building the web for everyone, one site at a time.",
          footerColumns: [
            { id: uid(), title: "Product", links: ["Features", "Pricing", "Changelog", "Docs"] },
            { id: uid(), title: "Company", links: ["About", "Blog", "Careers", "Press"] },
            { id: uid(), title: "Legal", links: ["Privacy", "Terms", "Cookies", "Security"] },
          ],
          copyright: "© 2025 YourBrand. All rights reserved.",
          socialLinks: [
            { id: uid(), label: "Twitter" },
            { id: uid(), label: "GitHub" },
            { id: uid(), label: "LinkedIn" },
          ],
        };
      case "text":
        return {
          heading: "Your Heading Here",
          body: "Add your content here. Click to edit this text block and make it uniquely yours.",
        };
      default:
        return {};
    }
  })();

  return {
    id: uid(),
    type,
    label: LABELS[type],
    visible: true,
    styles: {
      background: "#ffffff",
      textColor: "#111111",
      paddingY: 4,
      align: "left",
      ...STYLE_PRESETS[type],
    },
    content: { ...base, ...overrides },
  };
}

export const INITIAL_BLOCKS: Block[] = [
  makeBlock("navigation"),
  makeBlock("hero"),
  makeBlock("features"),
  makeBlock("testimonials"),
  makeBlock("cta"),
  makeBlock("footer"),
];

export const INITIAL_PAGES: Page[] = [
  { id: "p1", name: "Home", slug: "/" },
  { id: "p2", name: "About", slug: "/about" },
  { id: "p3", name: "Pricing", slug: "/pricing" },
  { id: "p4", name: "Contact", slug: "/contact" },
];

const BG_SWATCHES = [
  "#ffffff",
  "#f8f8ff",
  "#f1f5f9",
  "#e2e8f0",
  "#334155",
  "#1e293b",
  "#0f0f24",
  "#07070f",
  "#4f46e5",
  "#7c3aed",
  "#dc2626",
  "#f97316",
  "#16a34a",
  "#0891b2",
  "#1a1a2e",
  "#0a0a14",
];
const TEXT_SWATCHES = [
  "#111111",
  "#374151",
  "#6b7280",
  "#9ca3af",
  "#ffffff",
  "#e2e8f0",
  "#f8f8ff",
  "#a5b4fc",
  "#f97316",
  "#dc2626",
  "#4ade80",
  "#38bdf8",
];

const BLOCK_LIBRARY = [
  {
    group: "Sections",
    items: [
      { type: "navigation" as BlockType, icon: Menu, label: "Navigation" },
      { type: "hero" as BlockType, icon: Layout, label: "Hero" },
      { type: "features" as BlockType, icon: Grid3X3, label: "Features" },
      { type: "about" as BlockType, icon: Users, label: "About" },
      { type: "testimonials" as BlockType, icon: Star, label: "Testimonials" },
      { type: "pricing" as BlockType, icon: Zap, label: "Pricing" },
      { type: "cta" as BlockType, icon: ArrowRight, label: "Call to Action" },
      { type: "contact" as BlockType, icon: Mail, label: "Contact" },
      { type: "footer" as BlockType, icon: Code, label: "Footer" },
    ],
  },
  {
    group: "Elements",
    items: [
      { type: "text" as BlockType, icon: Type, label: "Text" },
      { type: "image" as BlockType, icon: Image, label: "Image" },
      { type: "divider" as BlockType, icon: Minus, label: "Divider" },
      { type: "spacer" as BlockType, icon: Square, label: "Spacer" },
    ],
  },
];

// ─── EditableText ─────────────────────────────────────────────────────────────

function EditableText({
  value,
  onChange,
  style,
  placeholder = "Type here...",
  block = false,
}: {
  value: string;
  onChange: (v: string) => void;
  style?: React.CSSProperties;
  placeholder?: string;
  block?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.textContent = value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Tag = block ? "div" : "span";
  return (
    <Tag
      ref={ref as any}
      contentEditable
      suppressContentEditableWarning
      data-ph={placeholder}
      onInput={(e: React.FormEvent) => onChange((e.currentTarget as HTMLElement).textContent ?? "")}
      style={
        {
          ...style,
          outline: "1.5px solid rgba(99,102,241,0.55)",
          outlineOffset: 2,
          borderRadius: 3,
          cursor: "text",
          minHeight: "1em",
          display: block ? "block" : "inline-block",
          minWidth: 24,
        } as React.CSSProperties
      }
    />
  );
}

// ─── Shared style helpers ─────────────────────────────────────────────────────

const PX = "2.5rem";

// ─── Block Renderers ──────────────────────────────────────────────────────────

function NavBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = "0.85rem";
  const upd = (p: Partial<BlockContent>) => onChange(p);
  const updLink = (id: string, patch: Partial<NavLink>) =>
    upd({ navLinks: c.navLinks.map((l) => (l.id === id ? { ...l, ...patch } : l)) });

  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              background: "#6366f1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{ width: 10, height: 10, borderRadius: 3, background: "white", opacity: 0.9 }}
            />
          </div>
          {editing ? (
            <EditableText
              value={c.heading}
              onChange={(v) => upd({ heading: v })}
              style={{ fontWeight: 700, fontSize: 14, color: s.textColor }}
              placeholder="Brand name"
            />
          ) : (
            <span style={{ fontWeight: 700, fontSize: 14 }}>{c.heading}</span>
          )}
        </div>

        {/* Nav links */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            alignItems: "center",
            flexWrap: "wrap",
            flex: 1,
            justifyContent: "center",
          }}
        >
          {c.navLinks.map((link) => (
            <div key={link.id} style={{ display: "flex", alignItems: "center", gap: 3 }}>
              {editing ? (
                <EditableText
                  value={link.label}
                  onChange={(v) => updLink(link.id, { label: v })}
                  style={{ fontSize: 12, opacity: 0.8, color: s.textColor }}
                />
              ) : (
                <span style={{ fontSize: 12, opacity: 0.8 }}>{link.label}</span>
              )}
              {editing && (
                <button
                  onClick={() => upd({ navLinks: c.navLinks.filter((l) => l.id !== link.id) })}
                  style={{
                    background: "rgba(239,68,68,0.2)",
                    border: "none",
                    borderRadius: 3,
                    width: 14,
                    height: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "#f87171",
                  }}
                >
                  <X style={{ width: 8, height: 8 }} />
                </button>
              )}
            </div>
          ))}
          {editing && (
            <button
              onClick={() =>
                upd({ navLinks: [...c.navLinks, { id: uid(), label: "Link", url: "#" }] })
              }
              style={{
                fontSize: 10,
                color: "#6366f1",
                background: "rgba(99,102,241,0.1)",
                border: "1px solid rgba(99,102,241,0.3)",
                borderRadius: 5,
                padding: "0.15rem 0.4rem",
                cursor: "pointer",
              }}
            >
              + Link
            </button>
          )}
        </div>

        {/* CTAs */}
        <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
          {editing ? (
            <EditableText
              value={c.ctaSecondaryText}
              onChange={(v) => upd({ ctaSecondaryText: v })}
              style={{
                fontSize: 11,
                padding: "0.3rem 0.6rem",
                border: `1px solid ${s.textColor}40`,
                borderRadius: 6,
                opacity: 0.7,
                color: s.textColor,
              }}
              placeholder="Sign in"
            />
          ) : (
            <span
              style={{
                fontSize: 11,
                padding: "0.3rem 0.75rem",
                border: `1px solid ${s.textColor}40`,
                borderRadius: 6,
                opacity: 0.7,
              }}
            >
              {c.ctaSecondaryText}
            </span>
          )}
          {editing ? (
            <EditableText
              value={c.ctaText}
              onChange={(v) => upd({ ctaText: v })}
              style={{
                fontSize: 11,
                padding: "0.3rem 0.6rem",
                background: "#6366f1",
                color: "#fff",
                borderRadius: 6,
              }}
              placeholder="Get Started"
            />
          ) : (
            <span
              style={{
                fontSize: 11,
                padding: "0.3rem 0.75rem",
                background: "#6366f1",
                color: "#fff",
                borderRadius: 6,
              }}
            >
              {c.ctaText}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function HeroBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  const ta = s.align === "center" ? "center" : s.align === "right" ? "right" : "left";
  const jc = s.align === "center" ? "center" : s.align === "right" ? "flex-end" : "flex-start";

  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
        textAlign: ta,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginBottom: "1.25rem",
          justifyContent: jc,
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#818cf8",
            display: "inline-block",
          }}
        />
        {editing ? (
          <EditableText
            value={c.badge}
            onChange={(v) => onChange({ badge: v })}
            style={{
              fontSize: 11,
              color: "#a5b4fc",
              padding: "0.15rem 0.5rem",
              border: "1px solid rgba(99,102,241,0.35)",
              borderRadius: 999,
              background: "rgba(99,102,241,0.1)",
            }}
            placeholder="Badge text"
          />
        ) : (
          <span
            style={{
              fontSize: 11,
              color: "#a5b4fc",
              padding: "0.2rem 0.75rem",
              border: "1px solid rgba(99,102,241,0.35)",
              borderRadius: 999,
              background: "rgba(99,102,241,0.1)",
            }}
          >
            {c.badge}
          </span>
        )}
      </div>
      {editing ? (
        <EditableText
          value={c.heading}
          onChange={(v) => onChange({ heading: v })}
          style={{
            fontSize: 38,
            fontWeight: 700,
            lineHeight: "1.15",
            letterSpacing: "-0.02em",
            color: s.textColor,
            width: "100%",
          }}
          block
          placeholder="Main heading"
        />
      ) : (
        <h1
          style={{
            fontSize: 38,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            marginBottom: "1rem",
          }}
        >
          {c.heading}
        </h1>
      )}
      <div style={{ height: "1rem" }} />
      {editing ? (
        <EditableText
          value={c.subheading}
          onChange={(v) => onChange({ subheading: v })}
          style={{
            fontSize: 15,
            opacity: 0.65,
            maxWidth: 500,
            lineHeight: "1.65",
            color: s.textColor,
          }}
          block
          placeholder="Subheading"
        />
      ) : (
        <p
          style={{
            fontSize: 15,
            opacity: 0.65,
            maxWidth: 500,
            margin: `0 ${ta === "center" ? "auto" : "0"} 2rem`,
            lineHeight: 1.65,
          }}
        >
          {c.subheading}
        </p>
      )}
      <div style={{ height: "1.5rem" }} />
      <div style={{ display: "flex", gap: "0.75rem", justifyContent: jc, flexWrap: "wrap" }}>
        <span
          style={{
            padding: "0.6rem 1.5rem",
            background: "#6366f1",
            color: "#fff",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            display: "inline-block",
          }}
        >
          {editing ? (
            <EditableText
              value={c.ctaText}
              onChange={(v) => onChange({ ctaText: v })}
              style={{ color: "#fff" }}
              placeholder="CTA text"
            />
          ) : (
            c.ctaText
          )}
        </span>
        <span
          style={{
            padding: "0.6rem 1.5rem",
            background: "transparent",
            color: s.textColor,
            border: `1px solid ${s.textColor}30`,
            borderRadius: 8,
            fontSize: 13,
            display: "inline-block",
          }}
        >
          {editing ? (
            <EditableText
              value={c.ctaSecondaryText}
              onChange={(v) => onChange({ ctaSecondaryText: v })}
              style={{ color: s.textColor }}
              placeholder="Secondary CTA"
            />
          ) : (
            c.ctaSecondaryText
          )}
        </span>
      </div>
    </div>
  );
}

function FeaturesBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  const ta = s.align === "center" ? "center" : "left";
  const mx = ta === "center" ? "auto" : "0";
  const updFeature = (id: string, patch: Partial<Feature>) =>
    onChange({ features: c.features.map((f) => (f.id === id ? { ...f, ...patch } : f)) });

  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
      }}
    >
      <div style={{ textAlign: ta, marginBottom: "2.25rem" }}>
        {editing ? (
          <EditableText
            value={c.heading}
            onChange={(v) => onChange({ heading: v })}
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: s.textColor,
              display: "block",
              marginBottom: "0.5rem",
            }}
            block
            placeholder="Section heading"
          />
        ) : (
          <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: "0.5rem" }}>{c.heading}</h2>
        )}
        {editing ? (
          <EditableText
            value={c.subheading}
            onChange={(v) => onChange({ subheading: v })}
            style={{
              fontSize: 13,
              opacity: 0.55,
              color: s.textColor,
              maxWidth: 480,
              margin: `0 ${mx}`,
              display: "block",
            }}
            block
            placeholder="Subheading"
          />
        ) : (
          <p style={{ fontSize: 13, opacity: 0.55, maxWidth: 480, margin: `0 ${mx}` }}>
            {c.subheading}
          </p>
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${Math.min(c.features.length, 3)}, 1fr)`,
          gap: "1rem",
        }}
      >
        {c.features.map((f) => (
          <div
            key={f.id}
            style={{
              padding: "1.25rem",
              borderRadius: 10,
              border: `1px solid ${s.textColor}12`,
              background: `${s.textColor}05`,
              position: "relative",
            }}
          >
            {editing && (
              <button
                onClick={() => onChange({ features: c.features.filter((x) => x.id !== f.id) })}
                style={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  background: "rgba(239,68,68,0.15)",
                  border: "none",
                  borderRadius: 4,
                  width: 18,
                  height: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#f87171",
                }}
              >
                <X style={{ width: 10, height: 10 }} />
              </button>
            )}
            <div style={{ marginBottom: "0.75rem" }}>
              {editing ? (
                <EditableText
                  value={f.emoji}
                  onChange={(v) => updFeature(f.id, { emoji: v })}
                  style={{ fontSize: 22, display: "inline-block" }}
                  placeholder="Emoji"
                />
              ) : (
                <span style={{ fontSize: 22 }}>{f.emoji}</span>
              )}
            </div>
            {editing ? (
              <EditableText
                value={f.title}
                onChange={(v) => updFeature(f.id, { title: v })}
                style={{
                  fontWeight: 600,
                  fontSize: 13,
                  marginBottom: "0.35rem",
                  color: s.textColor,
                  display: "block",
                }}
                block
                placeholder="Feature title"
              />
            ) : (
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: "0.35rem" }}>
                {f.title}
              </div>
            )}
            {editing ? (
              <EditableText
                value={f.description}
                onChange={(v) => updFeature(f.id, { description: v })}
                style={{
                  fontSize: 12,
                  opacity: 0.55,
                  lineHeight: "1.6",
                  color: s.textColor,
                  display: "block",
                }}
                block
                placeholder="Description"
              />
            ) : (
              <div style={{ fontSize: 12, opacity: 0.55, lineHeight: 1.6 }}>{f.description}</div>
            )}
          </div>
        ))}
        {editing && (
          <button
            onClick={() =>
              onChange({
                features: [
                  ...c.features,
                  {
                    id: uid(),
                    emoji: "✨",
                    title: "New Feature",
                    description: "Describe this feature.",
                  },
                ],
              })
            }
            style={{
              padding: "1.25rem",
              borderRadius: 10,
              border: `1.5px dashed rgba(99,102,241,0.3)`,
              background: "rgba(99,102,241,0.04)",
              color: "#6b6b8a",
              fontSize: 12,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <Plus style={{ width: 14, height: 14 }} />
            Add feature
          </button>
        )}
      </div>
    </div>
  );
}

function AboutBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "3rem",
          alignItems: "center",
        }}
      >
        <div>
          {editing ? (
            <EditableText
              value={c.heading}
              onChange={(v) => onChange({ heading: v })}
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: s.textColor,
                display: "block",
                marginBottom: "1rem",
              }}
              block
              placeholder="Heading"
            />
          ) : (
            <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: "1rem" }}>{c.heading}</h2>
          )}
          {editing ? (
            <EditableText
              value={c.body}
              onChange={(v) => onChange({ body: v })}
              style={{
                fontSize: 13,
                opacity: 0.65,
                lineHeight: "1.75",
                color: s.textColor,
                display: "block",
                marginBottom: "1.25rem",
              }}
              block
              placeholder="Body text"
            />
          ) : (
            <p style={{ fontSize: 13, opacity: 0.65, lineHeight: 1.75, marginBottom: "1.25rem" }}>
              {c.body}
            </p>
          )}
          <span style={{ fontSize: 13, color: "#6366f1", fontWeight: 500 }}>
            {editing ? (
              <EditableText
                value={c.ctaText}
                onChange={(v) => onChange({ ctaText: v })}
                style={{ color: "#6366f1" }}
                placeholder="Link text"
              />
            ) : (
              c.ctaText
            )}{" "}
            →
          </span>
        </div>
        <div
          style={{
            borderRadius: 12,
            overflow: "hidden",
            height: 200,
            background: "linear-gradient(135deg,rgba(99,102,241,0.15),rgba(168,85,247,0.15))",
            border: "1px solid rgba(99,102,241,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {editing ? (
            <div style={{ textAlign: "center", opacity: 0.4 }}>
              <Image style={{ width: 28, height: 28, margin: "0 auto 6px", color: "#6366f1" }} />
              <span style={{ fontSize: 11, color: "#6366f1" }}>Image placeholder</span>
            </div>
          ) : (
            <span style={{ fontSize: 40, opacity: 0.3 }}>🖼</span>
          )}
        </div>
      </div>
    </div>
  );
}

function TestimonialsBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  const ta = s.align === "center" ? "center" : "left";
  const mx = ta === "center" ? "auto" : "0";
  const updT = (id: string, patch: Partial<Testimonial>) =>
    onChange({ testimonials: c.testimonials.map((t) => (t.id === id ? { ...t, ...patch } : t)) });

  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
      }}
    >
      <div style={{ textAlign: ta, marginBottom: "2rem" }}>
        {editing ? (
          <EditableText
            value={c.heading}
            onChange={(v) => onChange({ heading: v })}
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: s.textColor,
              display: "block",
              marginBottom: "0.5rem",
            }}
            block
            placeholder="Heading"
          />
        ) : (
          <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: "0.5rem" }}>{c.heading}</h2>
        )}
        {editing ? (
          <EditableText
            value={c.subheading}
            onChange={(v) => onChange({ subheading: v })}
            style={{
              fontSize: 13,
              opacity: 0.5,
              color: s.textColor,
              maxWidth: 420,
              margin: `0 ${mx}`,
              display: "block",
            }}
            block
            placeholder="Subheading"
          />
        ) : (
          <p style={{ fontSize: 13, opacity: 0.5, maxWidth: 420, margin: `0 ${mx}` }}>
            {c.subheading}
          </p>
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${Math.min(c.testimonials.length, 3)}, 1fr)`,
          gap: "1rem",
        }}
      >
        {c.testimonials.map((t) => (
          <div
            key={t.id}
            style={{
              padding: "1.25rem",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.04)",
              position: "relative",
            }}
          >
            {editing && (
              <button
                onClick={() =>
                  onChange({ testimonials: c.testimonials.filter((x) => x.id !== t.id) })
                }
                style={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  background: "rgba(239,68,68,0.15)",
                  border: "none",
                  borderRadius: 4,
                  width: 18,
                  height: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#f87171",
                }}
              >
                <X style={{ width: 10, height: 10 }} />
              </button>
            )}
            <div
              style={{ color: "#fbbf24", fontSize: 11, marginBottom: "0.75rem", letterSpacing: 2 }}
            >
              ★★★★★
            </div>
            {editing ? (
              <EditableText
                value={t.text}
                onChange={(v) => updT(t.id, { text: v })}
                style={{
                  fontSize: 12,
                  opacity: 0.8,
                  lineHeight: "1.65",
                  color: s.textColor,
                  display: "block",
                  marginBottom: "1rem",
                }}
                block
                placeholder="Testimonial text"
              />
            ) : (
              <p style={{ fontSize: 12, opacity: 0.75, marginBottom: "1rem", lineHeight: 1.65 }}>
                {t.text}
              </p>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: "rgba(99,102,241,0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                {(t.name || "?")[0]}
              </div>
              <div>
                {editing ? (
                  <EditableText
                    value={t.name}
                    onChange={(v) => updT(t.id, { name: v })}
                    style={{ fontSize: 12, fontWeight: 600, color: s.textColor, display: "block" }}
                    placeholder="Name"
                  />
                ) : (
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{t.name}</div>
                )}
                {editing ? (
                  <EditableText
                    value={t.role}
                    onChange={(v) => updT(t.id, { role: v })}
                    style={{ fontSize: 11, opacity: 0.5, color: s.textColor, display: "block" }}
                    placeholder="Role"
                  />
                ) : (
                  <div style={{ fontSize: 11, opacity: 0.5 }}>{t.role}</div>
                )}
              </div>
            </div>
          </div>
        ))}
        {editing && (
          <button
            onClick={() =>
              onChange({
                testimonials: [
                  ...c.testimonials,
                  {
                    id: uid(),
                    name: "New Person",
                    role: "Role, Company",
                    text: "Amazing product that transformed our workflow completely.",
                  },
                ],
              })
            }
            style={{
              padding: "1.25rem",
              borderRadius: 10,
              border: "1.5px dashed rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.02)",
              color: "#6b6b8a",
              fontSize: 12,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <Plus style={{ width: 14, height: 14 }} />
            Add testimonial
          </button>
        )}
      </div>
    </div>
  );
}

function PricingBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  const ta = s.align === "center" ? "center" : "left";
  const mx = ta === "center" ? "auto" : "0";
  const updPlan = (id: string, patch: Partial<PricingPlan>) =>
    onChange({ pricingPlans: c.pricingPlans.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const updFeatureInPlan = (planId: string, idx: number, val: string) => {
    const plan = c.pricingPlans.find((p) => p.id === planId);
    if (!plan) return;
    const features = [...plan.features];
    features[idx] = val;
    updPlan(planId, { features });
  };

  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
      }}
    >
      <div style={{ textAlign: ta, marginBottom: "2rem" }}>
        {editing ? (
          <EditableText
            value={c.heading}
            onChange={(v) => onChange({ heading: v })}
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: s.textColor,
              display: "block",
              marginBottom: "0.5rem",
            }}
            block
            placeholder="Heading"
          />
        ) : (
          <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: "0.5rem" }}>{c.heading}</h2>
        )}
        {editing ? (
          <EditableText
            value={c.subheading}
            onChange={(v) => onChange({ subheading: v })}
            style={{
              fontSize: 13,
              opacity: 0.55,
              color: s.textColor,
              maxWidth: 460,
              margin: `0 ${mx}`,
              display: "block",
            }}
            block
            placeholder="Subheading"
          />
        ) : (
          <p style={{ fontSize: 13, opacity: 0.55, maxWidth: 460, margin: `0 ${mx}` }}>
            {c.subheading}
          </p>
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${Math.min(c.pricingPlans.length, 3)}, 1fr)`,
          gap: "1rem",
        }}
      >
        {c.pricingPlans.map((p) => (
          <div
            key={p.id}
            style={{
              padding: "1.25rem",
              borderRadius: 10,
              border: p.popular ? "2px solid #6366f1" : `1px solid ${s.textColor}15`,
              background: p.popular ? "rgba(99,102,241,0.07)" : `${s.textColor}04`,
              position: "relative",
            }}
          >
            {editing && (
              <div style={{ position: "absolute", top: 6, right: 6, display: "flex", gap: 3 }}>
                <button
                  onClick={() => updPlan(p.id, { popular: !p.popular })}
                  style={{
                    fontSize: 9,
                    padding: "0.15rem 0.4rem",
                    background: p.popular ? "rgba(99,102,241,0.3)" : "rgba(99,102,241,0.1)",
                    border: "1px solid rgba(99,102,241,0.3)",
                    borderRadius: 4,
                    color: "#a5b4fc",
                    cursor: "pointer",
                  }}
                >
                  {p.popular ? "★ Popular" : "☆ Set popular"}
                </button>
                <button
                  onClick={() =>
                    onChange({ pricingPlans: c.pricingPlans.filter((x) => x.id !== p.id) })
                  }
                  style={{
                    background: "rgba(239,68,68,0.15)",
                    border: "none",
                    borderRadius: 4,
                    width: 18,
                    height: 18,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "#f87171",
                  }}
                >
                  <X style={{ width: 10, height: 10 }} />
                </button>
              </div>
            )}
            {p.popular && (
              <div
                style={{
                  fontSize: 10,
                  color: "#818cf8",
                  fontWeight: 600,
                  marginBottom: "0.5rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Most Popular
              </div>
            )}
            {editing ? (
              <EditableText
                value={p.name}
                onChange={(v) => updPlan(p.id, { name: v })}
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  marginBottom: "0.25rem",
                  color: s.textColor,
                  display: "block",
                }}
                placeholder="Plan name"
              />
            ) : (
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: "0.25rem" }}>{p.name}</div>
            )}
            <div style={{ display: "flex", alignItems: "baseline", gap: 2, marginBottom: "1rem" }}>
              {editing ? (
                <EditableText
                  value={p.price}
                  onChange={(v) => updPlan(p.id, { price: v })}
                  style={{ fontSize: 26, fontWeight: 700, color: s.textColor }}
                  placeholder="$0"
                />
              ) : (
                <span style={{ fontSize: 26, fontWeight: 700 }}>{p.price}</span>
              )}
              {editing ? (
                <EditableText
                  value={p.period}
                  onChange={(v) => updPlan(p.id, { period: v })}
                  style={{ fontSize: 11, opacity: 0.5, color: s.textColor }}
                  placeholder="/mo"
                />
              ) : (
                <span style={{ fontSize: 11, opacity: 0.5 }}>{p.period}</span>
              )}
            </div>
            <div style={{ marginBottom: "1.25rem" }}>
              {p.features.map((f, i) => (
                <div
                  key={i}
                  style={{
                    fontSize: 11,
                    opacity: 0.7,
                    display: "flex",
                    gap: 5,
                    marginBottom: 5,
                    alignItems: "flex-start",
                  }}
                >
                  <Check
                    style={{ width: 12, height: 12, color: "#818cf8", marginTop: 1, flexShrink: 0 }}
                  />
                  {editing ? (
                    <EditableText
                      value={f}
                      onChange={(v) => updFeatureInPlan(p.id, i, v)}
                      style={{ fontSize: 11, color: s.textColor, flex: 1 }}
                      placeholder="Feature"
                    />
                  ) : (
                    f
                  )}
                  {editing && (
                    <button
                      onClick={() =>
                        updPlan(p.id, { features: p.features.filter((_, j) => j !== i) })
                      }
                      style={{
                        background: "rgba(239,68,68,0.15)",
                        border: "none",
                        borderRadius: 3,
                        width: 14,
                        height: 14,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        color: "#f87171",
                        flexShrink: 0,
                      }}
                    >
                      <X style={{ width: 8, height: 8 }} />
                    </button>
                  )}
                </div>
              ))}
              {editing && (
                <button
                  onClick={() => updPlan(p.id, { features: [...p.features, "New feature"] })}
                  style={{
                    fontSize: 10,
                    color: "#6366f1",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    padding: "2px 0",
                  }}
                >
                  + Add feature
                </button>
              )}
            </div>
            <button
              style={{
                width: "100%",
                padding: "0.45rem",
                borderRadius: 7,
                border: p.popular ? "none" : `1px solid ${s.textColor}20`,
                background: p.popular ? "#6366f1" : "transparent",
                color: p.popular ? "#fff" : s.textColor,
                fontSize: 12,
                fontWeight: 500,
                cursor: "default",
              }}
            >
              {editing ? (
                <EditableText
                  value={p.ctaText}
                  onChange={(v) => updPlan(p.id, { ctaText: v })}
                  style={{ color: p.popular ? "#fff" : s.textColor }}
                  placeholder="Button text"
                />
              ) : (
                p.ctaText
              )}
            </button>
          </div>
        ))}
        {editing && (
          <button
            onClick={() =>
              onChange({
                pricingPlans: [
                  ...c.pricingPlans,
                  {
                    id: uid(),
                    name: "New Plan",
                    price: "$0",
                    period: "/mo",
                    features: ["Feature one", "Feature two"],
                    popular: false,
                    ctaText: "Get Started",
                  },
                ],
              })
            }
            style={{
              padding: "1.25rem",
              borderRadius: 10,
              border: `1.5px dashed ${s.textColor}20`,
              background: `${s.textColor}03`,
              color: "#6b6b8a",
              fontSize: 12,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <Plus style={{ width: 14, height: 14 }} />
            Add plan
          </button>
        )}
      </div>
    </div>
  );
}

function CtaBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
        textAlign: "center",
      }}
    >
      {editing ? (
        <EditableText
          value={c.heading}
          onChange={(v) => onChange({ heading: v })}
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: s.textColor,
            display: "block",
            marginBottom: "0.75rem",
          }}
          block
          placeholder="Heading"
        />
      ) : (
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: "0.75rem" }}>{c.heading}</h2>
      )}
      {editing ? (
        <EditableText
          value={c.subheading}
          onChange={(v) => onChange({ subheading: v })}
          style={{
            fontSize: 14,
            opacity: 0.8,
            color: s.textColor,
            display: "block",
            marginBottom: "2rem",
          }}
          block
          placeholder="Subheading"
        />
      ) : (
        <p style={{ fontSize: 14, opacity: 0.8, marginBottom: "2rem" }}>{c.subheading}</p>
      )}
      <span
        style={{
          display: "inline-block",
          padding: "0.7rem 2rem",
          background: "#fff",
          color: "#4f46e5",
          borderRadius: 9,
          fontSize: 14,
          fontWeight: 700,
        }}
      >
        {editing ? (
          <EditableText
            value={c.ctaText}
            onChange={(v) => onChange({ ctaText: v })}
            style={{ color: "#4f46e5" }}
            placeholder="Button text"
          />
        ) : (
          c.ctaText
        )}
      </span>
    </div>
  );
}

function ContactBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        {editing ? (
          <EditableText
            value={c.heading}
            onChange={(v) => onChange({ heading: v })}
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: s.textColor,
              display: "block",
              marginBottom: "0.5rem",
            }}
            block
            placeholder="Heading"
          />
        ) : (
          <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: "0.5rem" }}>{c.heading}</h2>
        )}
        {editing ? (
          <EditableText
            value={c.subheading}
            onChange={(v) => onChange({ subheading: v })}
            style={{ fontSize: 13, opacity: 0.55, color: s.textColor, display: "block" }}
            block
            placeholder="Subheading"
          />
        ) : (
          <p style={{ fontSize: 13, opacity: 0.55 }}>{c.subheading}</p>
        )}
      </div>
      <div style={{ maxWidth: 440, margin: "0 auto" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.75rem",
            marginBottom: "0.75rem",
          }}
        >
          {["First name", "Last name"].map((ph) => (
            <input
              key={ph}
              disabled
              placeholder={ph}
              style={{
                padding: "0.5rem 0.75rem",
                borderRadius: 7,
                border: `1px solid ${s.textColor}18`,
                background: `${s.textColor}06`,
                fontSize: 12,
                color: s.textColor,
                boxSizing: "border-box" as const,
              }}
            />
          ))}
        </div>
        <input
          disabled
          placeholder="Email address"
          style={{
            width: "100%",
            padding: "0.5rem 0.75rem",
            borderRadius: 7,
            border: `1px solid ${s.textColor}18`,
            background: `${s.textColor}06`,
            fontSize: 12,
            color: s.textColor,
            marginBottom: "0.75rem",
            boxSizing: "border-box" as const,
          }}
        />
        <textarea
          disabled
          placeholder="Your message..."
          style={{
            width: "100%",
            height: 80,
            padding: "0.5rem 0.75rem",
            borderRadius: 7,
            border: `1px solid ${s.textColor}18`,
            background: `${s.textColor}06`,
            fontSize: 12,
            color: s.textColor,
            resize: "none",
            marginBottom: "0.75rem",
            boxSizing: "border-box" as const,
          }}
        />
        <button
          style={{
            width: "100%",
            padding: "0.6rem",
            background: "#6366f1",
            color: "#fff",
            borderRadius: 7,
            border: "none",
            fontSize: 13,
            fontWeight: 600,
            cursor: "default",
          }}
        >
          {editing ? (
            <EditableText
              value={c.submitText || "Send Message"}
              onChange={(v) => onChange({ submitText: v })}
              style={{ color: "#fff" }}
              placeholder="Button text"
            />
          ) : (
            c.submitText || "Send Message"
          )}
        </button>
      </div>
    </div>
  );
}

function FooterBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  const updCol = (id: string, patch: Partial<FooterColumn>) =>
    onChange({
      footerColumns: c.footerColumns.map((col) => (col.id === id ? { ...col, ...patch } : col)),
    });
  const updColLink = (colId: string, idx: number, val: string) => {
    const col = c.footerColumns.find((c) => c.id === colId);
    if (!col) return;
    const links = [...col.links];
    links[idx] = val;
    updCol(colId, { links });
  };

  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `1.5fr ${c.footerColumns.map(() => "1fr").join(" ")}`,
          gap: "2rem",
          marginBottom: "2rem",
        }}
      >
        {/* Brand col */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: "0.75rem" }}>
            <div style={{ width: 18, height: 18, borderRadius: 5, background: "#6366f1" }} />
            {editing ? (
              <EditableText
                value={c.heading}
                onChange={(v) => onChange({ heading: v })}
                style={{ fontWeight: 700, fontSize: 13, color: s.textColor }}
                placeholder="Brand name"
              />
            ) : (
              <span style={{ fontWeight: 700, fontSize: 13 }}>{c.heading}</span>
            )}
          </div>
          {editing ? (
            <EditableText
              value={c.tagline}
              onChange={(v) => onChange({ tagline: v })}
              style={{
                fontSize: 11,
                opacity: 0.45,
                lineHeight: "1.7",
                color: s.textColor,
                display: "block",
              }}
              block
              placeholder="Tagline"
            />
          ) : (
            <p style={{ fontSize: 11, opacity: 0.45, lineHeight: 1.7 }}>{c.tagline}</p>
          )}
        </div>
        {/* Link columns */}
        {c.footerColumns.map((col) => (
          <div key={col.id} style={{ position: "relative" }}>
            {editing && (
              <button
                onClick={() =>
                  onChange({ footerColumns: c.footerColumns.filter((x) => x.id !== col.id) })
                }
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  background: "rgba(239,68,68,0.15)",
                  border: "none",
                  borderRadius: 4,
                  width: 16,
                  height: 16,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#f87171",
                }}
              >
                <X style={{ width: 9, height: 9 }} />
              </button>
            )}
            {editing ? (
              <EditableText
                value={col.title}
                onChange={(v) => updCol(col.id, { title: v })}
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  opacity: 0.4,
                  textTransform: "uppercase" as const,
                  letterSpacing: "0.08em",
                  marginBottom: "0.75rem",
                  color: s.textColor,
                  display: "block",
                }}
                placeholder="Column title"
              />
            ) : (
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  opacity: 0.4,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: "0.75rem",
                }}
              >
                {col.title}
              </div>
            )}
            {col.links.map((link, i) => (
              <div
                key={i}
                style={{ display: "flex", gap: 4, alignItems: "center", marginBottom: "0.4rem" }}
              >
                {editing ? (
                  <EditableText
                    value={link}
                    onChange={(v) => updColLink(col.id, i, v)}
                    style={{ fontSize: 12, opacity: 0.6, color: s.textColor }}
                    placeholder="Link"
                  />
                ) : (
                  <span style={{ fontSize: 12, opacity: 0.6 }}>{link}</span>
                )}
                {editing && (
                  <button
                    onClick={() => updCol(col.id, { links: col.links.filter((_, j) => j !== i) })}
                    style={{
                      background: "rgba(239,68,68,0.12)",
                      border: "none",
                      borderRadius: 3,
                      width: 13,
                      height: 13,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      color: "#f87171",
                      flexShrink: 0,
                    }}
                  >
                    <X style={{ width: 7, height: 7 }} />
                  </button>
                )}
              </div>
            ))}
            {editing && (
              <button
                onClick={() => updCol(col.id, { links: [...col.links, "New link"] })}
                style={{
                  fontSize: 10,
                  color: "#6366f1",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "2px 0",
                }}
              >
                + Add link
              </button>
            )}
          </div>
        ))}
        {editing && (
          <button
            onClick={() =>
              onChange({
                footerColumns: [
                  ...c.footerColumns,
                  { id: uid(), title: "New Column", links: ["Link one", "Link two"] },
                ],
              })
            }
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              color: "#6b6b8a",
              background: "rgba(255,255,255,0.04)",
              border: "1.5px dashed rgba(255,255,255,0.12)",
              borderRadius: 8,
              padding: "0.5rem",
              cursor: "pointer",
              justifyContent: "center",
            }}
          >
            <Plus style={{ width: 12, height: 12 }} />
            Add column
          </button>
        )}
      </div>
      <div
        style={{
          borderTop: `1px solid ${s.textColor}15`,
          paddingTop: "1rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        {editing ? (
          <EditableText
            value={c.copyright}
            onChange={(v) => onChange({ copyright: v })}
            style={{ fontSize: 11, opacity: 0.35, color: s.textColor }}
            placeholder="© 2025 Brand. All rights reserved."
          />
        ) : (
          <span style={{ fontSize: 11, opacity: 0.35 }}>{c.copyright}</span>
        )}
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          {c.socialLinks.map((sl, i) => (
            <div key={sl.id} style={{ display: "flex", gap: 3, alignItems: "center" }}>
              {editing ? (
                <EditableText
                  value={sl.label}
                  onChange={(v) =>
                    onChange({
                      socialLinks: c.socialLinks.map((x) =>
                        x.id === sl.id ? { ...x, label: v } : x,
                      ),
                    })
                  }
                  style={{ fontSize: 11, opacity: 0.35, color: s.textColor }}
                  placeholder="Social"
                />
              ) : (
                <span style={{ fontSize: 11, opacity: 0.35 }}>{sl.label}</span>
              )}
              {editing && (
                <button
                  onClick={() =>
                    onChange({ socialLinks: c.socialLinks.filter((x) => x.id !== sl.id) })
                  }
                  style={{
                    background: "rgba(239,68,68,0.12)",
                    border: "none",
                    borderRadius: 3,
                    width: 13,
                    height: 13,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "#f87171",
                  }}
                >
                  <X style={{ width: 7, height: 7 }} />
                </button>
              )}
            </div>
          ))}
          {editing && (
            <button
              onClick={() =>
                onChange({ socialLinks: [...c.socialLinks, { id: uid(), label: "Social" }] })
              }
              style={{
                fontSize: 10,
                color: "#6366f1",
                background: "transparent",
                border: "none",
                cursor: "pointer",
              }}
            >
              + Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function TextBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  const ta = s.align === "center" ? "center" : s.align === "right" ? "right" : "left";
  return (
    <div
      style={{
        background: s.background,
        color: s.textColor,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
        textAlign: ta,
      }}
    >
      {editing ? (
        <EditableText
          value={c.heading}
          onChange={(v) => onChange({ heading: v })}
          style={{
            fontSize: 22,
            fontWeight: 700,
            marginBottom: "0.75rem",
            color: s.textColor,
            display: "block",
          }}
          block
          placeholder="Heading"
        />
      ) : (
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: "0.75rem" }}>{c.heading}</h2>
      )}
      {editing ? (
        <EditableText
          value={c.body}
          onChange={(v) => onChange({ body: v })}
          style={{
            fontSize: 14,
            opacity: 0.65,
            lineHeight: "1.75",
            color: s.textColor,
            display: "block",
          }}
          block
          placeholder="Body text"
        />
      ) : (
        <p style={{ fontSize: 14, opacity: 0.65, lineHeight: 1.75 }}>{c.body}</p>
      )}
    </div>
  );
}

function ImageBlock({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const { styles: s, content: c } = block;
  const py = `${s.paddingY * 0.75}rem`;
  return (
    <div
      style={{
        background: s.background,
        paddingTop: py,
        paddingBottom: py,
        paddingLeft: PX,
        paddingRight: PX,
      }}
    >
      <div
        style={{
          borderRadius: 10,
          overflow: "hidden",
          height: 180,
          background: "linear-gradient(135deg,rgba(99,102,241,0.12),rgba(168,85,247,0.08))",
          border: "1px solid rgba(99,102,241,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <Image style={{ width: 30, height: 30, opacity: 0.25, color: "#6366f1" }} />
        <span style={{ fontSize: 11, opacity: 0.35, color: "#6366f1" }}>Click to add image</span>
      </div>
      {editing && (
        <div style={{ marginTop: "0.5rem" }}>
          <EditableText
            value={c.imageCaption || ""}
            onChange={(v) => onChange({ imageCaption: v })}
            style={{
              fontSize: 11,
              opacity: 0.55,
              color: s.textColor,
              textAlign: "center",
              display: "block",
            }}
            block
            placeholder="Image caption (optional)"
          />
        </div>
      )}
      {!editing && c.imageCaption && (
        <p
          style={{
            fontSize: 11,
            opacity: 0.55,
            textAlign: "center",
            marginTop: "0.5rem",
            color: s.textColor,
          }}
        >
          {c.imageCaption}
        </p>
      )}
    </div>
  );
}

// ─── Dispatch Renderer ────────────────────────────────────────────────────────

function BlockContent({
  block,
  editing,
  onChange,
}: {
  block: Block;
  editing: boolean;
  onChange: (p: Partial<BlockContent>) => void;
}) {
  const props = { block, editing, onChange };
  switch (block.type) {
    case "navigation":
      return <NavBlock {...props} />;
    case "hero":
      return <HeroBlock {...props} />;
    case "features":
      return <FeaturesBlock {...props} />;
    case "about":
      return <AboutBlock {...props} />;
    case "testimonials":
      return <TestimonialsBlock {...props} />;
    case "pricing":
      return <PricingBlock {...props} />;
    case "cta":
      return <CtaBlock {...props} />;
    case "contact":
      return <ContactBlock {...props} />;
    case "footer":
      return <FooterBlock {...props} />;
    case "text":
      return <TextBlock {...props} />;
    case "image":
      return <ImageBlock {...props} />;
    case "divider":
      return (
        <div
          style={{
            paddingTop: `${block.styles.paddingY * 0.4}rem`,
            paddingBottom: `${block.styles.paddingY * 0.4}rem`,
            paddingLeft: PX,
            paddingRight: PX,
          }}
        >
          <div style={{ height: 1, background: `${block.styles.textColor}25` }} />
        </div>
      );
    case "spacer":
      return (
        <div
          style={{
            height: `${block.styles.paddingY}rem`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontSize: 10,
              opacity: 0.2,
              fontFamily: "JetBrains Mono,monospace",
              color: "#888",
            }}
          >
            SPACER · {block.styles.paddingY}rem
          </span>
        </div>
      );
  }
}

// ─── Canvas Block Wrapper ─────────────────────────────────────────────────────

function CanvasBlock({
  block,
  selected,
  onSelect,
  onMove,
  onDelete,
  onDuplicate,
  onToggleVisible,
  onContentChange,
  isFirst,
  isLast,
}: {
  block: Block;
  selected: boolean;
  onSelect: () => void;
  onMove: (d: -1 | 1) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onToggleVisible: () => void;
  onContentChange: (p: Partial<BlockContent>) => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <div
      style={{
        position: "relative",
        opacity: block.visible ? 1 : 0.3,
        outline: selected ? "2px solid #6366f1" : "2px solid transparent",
        outlineOffset: -2,
        transition: "outline-color 0.1s",
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Hover ring when not selected */}
      {!selected && (
        <div
          className="group-hover-ring"
          style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none" }}
        />
      )}

      {/* Toolbar */}
      {selected && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#4f46e5",
            paddingLeft: "0.75rem",
            paddingRight: "0.5rem",
            paddingTop: "0.3rem",
            paddingBottom: "0.3rem",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <GripVertical style={{ width: 12, height: 12, color: "rgba(255,255,255,0.5)" }} />
            <span
              style={{
                fontFamily: "JetBrains Mono,monospace",
                fontSize: 10,
                color: "rgba(255,255,255,0.85)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              {block.label}
            </span>
          </div>
          <div style={{ display: "flex", gap: 2 }}>
            {(
              [
                { icon: ChevronUp, fn: () => onMove(-1), disabled: isFirst, title: "Move up" },
                { icon: ChevronDown, fn: () => onMove(1), disabled: isLast, title: "Move down" },
                { icon: Copy, fn: onDuplicate, disabled: false, title: "Duplicate" },
                { icon: EyeOff, fn: onToggleVisible, disabled: false, title: "Toggle visibility" },
                { icon: Trash2, fn: onDelete, disabled: false, title: "Delete" },
              ] as { icon: any; fn: () => void; disabled: boolean; title: string }[]
            ).map(({ icon: Icon, fn, disabled, title }) => (
              <button
                key={title}
                title={title}
                onClick={fn}
                disabled={disabled}
                style={{
                  background: "rgba(255,255,255,0.15)",
                  border: "none",
                  borderRadius: 4,
                  width: 22,
                  height: 22,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: disabled ? "not-allowed" : "pointer",
                  opacity: disabled ? 0.3 : 1,
                  color: "#fff",
                }}
              >
                <Icon style={{ width: 11, height: 11 }} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Padding for toolbar */}
      {selected && <div style={{ height: 30 }} />}

      <BlockContent block={block} editing={selected} onChange={onContentChange} />
    </div>
  );
}

// ─── Add Section Modal ────────────────────────────────────────────────────────

function AddSectionModal({
  onAdd,
  onClose,
}: {
  onAdd: (type: BlockType) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = BLOCK_LIBRARY.map((g) => ({
    ...g,
    items: g.items.filter((i) => i.label.toLowerCase().includes(search.toLowerCase())),
  })).filter((g) => g.items.length > 0);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(4,4,16,0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#0e0e1a",
          borderRadius: 14,
          border: "1px solid rgba(99,102,241,0.25)",
          width: 540,
          maxHeight: "80vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "1.25rem 1.25rem 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 15, color: "#e2e2f0" }}>Add Section</span>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "#6b6b8a",
              cursor: "pointer",
            }}
          >
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>
        <div style={{ padding: "0.75rem 1.25rem" }}>
          <div style={{ position: "relative" }}>
            <Search
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                width: 13,
                height: 13,
                color: "#6b6b8a",
              }}
            />
            <input
              autoFocus
              placeholder="Search sections..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                paddingLeft: 32,
                paddingRight: 10,
                paddingTop: "0.45rem",
                paddingBottom: "0.45rem",
                background: "#121220",
                border: "1px solid rgba(99,102,241,0.2)",
                borderRadius: 8,
                fontSize: 13,
                color: "#e2e2f0",
                boxSizing: "border-box",
              }}
            />
          </div>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "0.25rem 1.25rem 1.25rem" }}>
          {filtered.map((group) => (
            <div key={group.group} style={{ marginBottom: "1.25rem" }}>
              <div
                style={{
                  fontSize: 9,
                  fontFamily: "JetBrains Mono,monospace",
                  color: "#6b6b8a",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  marginBottom: "0.5rem",
                }}
              >
                {group.group}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.5rem" }}>
                {group.items.map(({ type, icon: Icon, label }) => (
                  <button
                    key={type}
                    onClick={() => {
                      onAdd(type);
                      onClose();
                    }}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                      padding: "1rem 0.5rem",
                      background: "#121220",
                      border: "1px solid rgba(99,102,241,0.12)",
                      borderRadius: 10,
                      cursor: "pointer",
                      color: "#9292b0",
                      fontSize: 12,
                      fontWeight: 500,
                      transition: "all 0.12s",
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget;
                      el.style.background = "rgba(99,102,241,0.12)";
                      el.style.color = "#a5b4fc";
                      el.style.borderColor = "rgba(99,102,241,0.35)";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget;
                      el.style.background = "#121220";
                      el.style.color = "#9292b0";
                      el.style.borderColor = "rgba(99,102,241,0.12)";
                    }}
                  >
                    <Icon style={{ width: 20, height: 20 }} />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Swatch Picker ────────────────────────────────────────────────────────────

function SwatchPicker({
  label,
  value,
  swatches,
  onChange,
}: {
  label: string;
  value: string;
  swatches: string[];
  onChange: (v: string) => void;
}) {
  const LABEL_STYLE = {
    fontSize: 9,
    fontFamily: "JetBrains Mono,monospace",
    color: "#6b6b8a",
    textTransform: "uppercase" as const,
    letterSpacing: "0.08em",
    marginBottom: "0.4rem",
  };
  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <div style={LABEL_STYLE}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 5,
            background: value,
            border: "1px solid rgba(255,255,255,0.15)",
            flexShrink: 0,
          }}
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            flex: 1,
            background: "#121220",
            border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: 6,
            padding: "0.25rem 0.5rem",
            fontSize: 11,
            fontFamily: "JetBrains Mono,monospace",
            color: "#e2e2f0",
          }}
        />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8,1fr)", gap: 4 }}>
        {swatches.map((c) => (
          <button
            key={c}
            onClick={() => onChange(c)}
            style={{
              width: "100%",
              aspectRatio: "1",
              borderRadius: 4,
              background: c,
              border: value === c ? "2px solid #6366f1" : "1px solid rgba(255,255,255,0.12)",
              cursor: "pointer",
              position: "relative",
            }}
          >
            {value === c && (
              <Check
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%,-50%)",
                  width: 10,
                  height: 10,
                  color: "#fff",
                  filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.8))",
                }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  // 状态层：持久化文档（localStorage v1 + 合并写调度）与 patch 时间线撤销重做
  const initialDocRef = useRef<ProjectDoc | null>(null);
  if (initialDocRef.current === null) {
    initialDocRef.current = loadFromStorage() ?? {
      blocks: INITIAL_BLOCKS,
      pages: INITIAL_PAGES,
      activePageId: "p1",
      siteSettings: {
        name: "My Website",
        domain: "mywebsite.com",
        description: "A beautiful website built with Webcraft.",
        primaryColor: "#6366f1",
      },
    };
  }
  const initialDoc = initialDocRef.current;
  const saveSchedulerRef = useRef(createSaveScheduler((doc) => saveToStorage(doc)));
  const timelineRef = useRef<Timeline>(initialTimeline());

  const [blocks, setBlocks] = useState<Block[]>(initialDoc.blocks);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pages, setPages] = useState<Page[]>(initialDoc.pages);
  const [activePageId, setActivePageId] = useState(initialDoc.activePageId);
  const [leftTab, setLeftTab] = useState<LeftTab>("blocks");
  const [rightTab, setRightTab] = useState<RightTab>("style");
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [blockSearch, setBlockSearch] = useState("");
  const [historyIdx, setHistoryIdx] = useState(0);
  const [newPageName, setNewPageName] = useState("");
  const [addingPage, setAddingPage] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(initialDoc.siteSettings);

  const selectedBlock = blocks.find((b) => b.id === selectedId) ?? null;

  // 文档态快照（供 commit 计算补丁与持久化）
  const docOf = (b: Block[], p: Page[], pid: string, s: SiteSettings): ProjectDoc => ({
    blocks: b,
    pages: p,
    activePageId: pid,
    siteSettings: s,
  });
  const docRef = useRef<ProjectDoc>(initialDoc);
  docRef.current = docOf(blocks, pages, activePageId, siteSettings);

  const persist = useCallback(() => {
    saveSchedulerRef.current.save(docRef.current);
  }, []);

  const commit = useCallback(
    (next: Block[]) => {
      const before = docRef.current;
      const after = docOf(next, before.pages, before.activePageId, before.siteSettings);
      const patches = diffProject(before, after);
      timelineRef.current = recordHistory(timelineRef.current, "blocks", patches);
      docRef.current = after;
      setHistoryIdx((i) => i + 1);
      setBlocks(next);
      persist();
    },
    [persist],
  );

  const undo = () => {
    const { timeline, doc } = undoDoc(timelineRef.current, docRef.current);
    if (timeline === timelineRef.current) return;
    timelineRef.current = timeline;
    docRef.current = doc;
    setHistoryIdx((i) => i - 1);
    setBlocks(doc.blocks);
    setPages(doc.pages);
    setActivePageId(doc.activePageId);
    setSiteSettings(doc.siteSettings);
    persist();
  };
  const redo = () => {
    const { timeline, doc } = redoDoc(timelineRef.current, docRef.current);
    if (timeline === timelineRef.current) return;
    timelineRef.current = timeline;
    docRef.current = doc;
    setHistoryIdx((i) => i + 1);
    setBlocks(doc.blocks);
    setPages(doc.pages);
    setActivePageId(doc.activePageId);
    setSiteSettings(doc.siteSettings);
    persist();
  };

  const addBlock = (type: BlockType) => {
    const b = makeBlock(type);
    const idx = selectedId ? blocks.findIndex((x) => x.id === selectedId) + 1 : blocks.length;
    const next = [...blocks.slice(0, idx), b, ...blocks.slice(idx)];
    commit(next);
    setSelectedId(b.id);
    setRightTab("content");
  };

  const deleteBlock = (id: string) => {
    commit(blocks.filter((b) => b.id !== id));
    if (selectedId === id) setSelectedId(null);
  };
  const duplicateBlock = (id: string) => {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx < 0) return;
    const clone = { ...blocks[idx], id: uid() };
    commit([...blocks.slice(0, idx + 1), clone, ...blocks.slice(idx + 1)]);
    setSelectedId(clone.id);
  };
  const moveBlock = (id: string, dir: -1 | 1) => {
    const idx = blocks.findIndex((b) => b.id === id);
    const ni = idx + dir;
    if (ni < 0 || ni >= blocks.length) return;
    const next = [...blocks];
    [next[idx], next[ni]] = [next[ni], next[idx]];
    commit(next);
  };
  const toggleVisible = (id: string) =>
    setBlocks(blocks.map((b) => (b.id === id ? { ...b, visible: !b.visible } : b)));

  const updateStyles = (id: string, patch: Partial<BlockStyles>) =>
    setBlocks((bs) =>
      bs.map((b) => (b.id === id ? { ...b, styles: { ...b.styles, ...patch } } : b)),
    );

  const updateContent = (id: string, patch: Partial<BlockContent>) =>
    setBlocks((bs) =>
      bs.map((b) => (b.id === id ? { ...b, content: { ...b.content, ...patch } } : b)),
    );

  const canvasWidth = device === "desktop" ? "100%" : device === "tablet" ? 768 : 375;

  const LABEL_S = {
    fontSize: 9,
    fontFamily: "JetBrains Mono,monospace",
    color: "#6b6b8a",
    textTransform: "uppercase" as const,
    letterSpacing: "0.1em",
  };
  const TAB = (active: boolean) => ({
    background: active ? "rgba(99,102,241,0.15)" : "transparent",
    color: active ? "#a5b4fc" : "#6b6b8a",
    border: "none",
    borderRadius: 6,
    padding: "0.3rem 0.5rem",
    fontSize: 11,
    cursor: "pointer",
    fontWeight: active ? 600 : 400,
    display: "flex",
    alignItems: "center",
    gap: 4,
    flex: 1,
    justifyContent: "center",
    paddingTop: "0.35rem",
    paddingBottom: "0.35rem",
  });

  const filteredLib = BLOCK_LIBRARY.map((g) => ({
    ...g,
    items: g.items.filter((i) => i.label.toLowerCase().includes(blockSearch.toLowerCase())),
  })).filter((g) => g.items.length > 0);

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#07070f",
        fontFamily: "Outfit,sans-serif",
        color: "#e2e2f0",
        overflow: "hidden",
      }}
    >
      {showAddModal && <AddSectionModal onAdd={addBlock} onClose={() => setShowAddModal(false)} />}

      {/* ── Top Bar ── */}
      <div
        style={{
          height: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1rem",
          background: "#0a0a16",
          borderBottom: "1px solid rgba(99,102,241,0.14)",
          flexShrink: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Layout style={{ width: 14, height: 14, color: "#fff" }} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: "-0.01em" }}>Webcraft</span>
          <div style={{ width: 1, height: 18, background: "rgba(99,102,241,0.25)" }} />
          <input
            value={siteSettings.name}
            onChange={(e) => setSiteSettings({ ...siteSettings, name: e.target.value })}
            style={{
              background: "transparent",
              border: "none",
              fontSize: 13,
              color: "#c8c8e0",
              fontWeight: 500,
              outline: "none",
              width: 160,
            }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              display: "flex",
              gap: 2,
              background: "#121220",
              borderRadius: 8,
              padding: 3,
              border: "1px solid rgba(99,102,241,0.12)",
            }}
          >
            {(
              [
                ["desktop", Monitor],
                ["tablet", Tablet],
                ["mobile", Smartphone],
              ] as [DeviceMode, any][]
            ).map(([d, Icon]) => (
              <button
                key={d}
                onClick={() => setDevice(d)}
                style={{
                  width: 30,
                  height: 26,
                  borderRadius: 5,
                  border: "none",
                  background: device === d ? "#6366f1" : "transparent",
                  color: device === d ? "#fff" : "#6b6b8a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <Icon style={{ width: 13, height: 13 }} />
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            <button
              onClick={undo}
              disabled={!canUndo(timelineRef.current)}
              style={{
                width: 30,
                height: 30,
                borderRadius: 6,
                border: "1px solid rgba(99,102,241,0.15)",
                background: "transparent",
                color: historyIdx === 0 ? "#3a3a5a" : "#a5b4fc",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: historyIdx === 0 ? "not-allowed" : "pointer",
              }}
            >
              <Undo2 style={{ width: 13, height: 13 }} />
            </button>
            <button
              onClick={redo}
              disabled={!canRedo(timelineRef.current)}
              style={{
                width: 30,
                height: 30,
                borderRadius: 6,
                border: "1px solid rgba(99,102,241,0.15)",
                background: "transparent",
                color: !canRedo(timelineRef.current) ? "#3a3a5a" : "#a5b4fc",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: !canRedo(timelineRef.current) ? "not-allowed" : "pointer",
              }}
            >
              <Redo2 style={{ width: 13, height: 13 }} />
            </button>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "0.35rem 0.875rem",
              background: "transparent",
              border: "1px solid rgba(99,102,241,0.25)",
              borderRadius: 7,
              color: "#a5b4fc",
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <Eye style={{ width: 13, height: 13 }} />
            Preview
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "0.35rem 0.875rem",
              background: "#6366f1",
              border: "none",
              borderRadius: 7,
              color: "#fff",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Globe style={{ width: 13, height: 13 }} />
            Publish
          </button>
        </div>
      </div>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* ── Left Panel ── */}
        <div
          style={{
            width: 236,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            background: "#0a0a16",
            borderRight: "1px solid rgba(99,102,241,0.14)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 2,
              padding: "0.5rem 0.5rem 0",
              borderBottom: "1px solid rgba(99,102,241,0.1)",
            }}
          >
            {(
              [
                ["blocks", Grid3X3, "Blocks"],
                ["pages", FileText, "Pages"],
                ["layers", Layers, "Layers"],
              ] as [LeftTab, any, string][]
            ).map(([id, Icon, label]) => (
              <button key={id} onClick={() => setLeftTab(id)} style={TAB(leftTab === id)}>
                <Icon style={{ width: 12, height: 12 }} />
                {label}
              </button>
            ))}
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "0.75rem" }}>
            {/* Blocks tab */}
            {leftTab === "blocks" && (
              <div>
                <div style={{ position: "relative", marginBottom: "0.75rem" }}>
                  <Search
                    style={{
                      position: "absolute",
                      left: 8,
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: 12,
                      height: 12,
                      color: "#6b6b8a",
                    }}
                  />
                  <input
                    placeholder="Search blocks..."
                    value={blockSearch}
                    onChange={(e) => setBlockSearch(e.target.value)}
                    style={{
                      width: "100%",
                      paddingLeft: 26,
                      paddingRight: 8,
                      paddingTop: "0.35rem",
                      paddingBottom: "0.35rem",
                      background: "#121220",
                      border: "1px solid rgba(99,102,241,0.15)",
                      borderRadius: 7,
                      fontSize: 11,
                      color: "#e2e2f0",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                {filteredLib.map((group) => (
                  <div key={group.group} style={{ marginBottom: "1rem" }}>
                    <div style={{ ...LABEL_S, marginBottom: "0.4rem" }}>{group.group}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
                      {group.items.map(({ type, icon: Icon, label }) => (
                        <button
                          key={type}
                          onClick={() => addBlock(type)}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 5,
                            padding: "0.65rem 0.25rem",
                            background: "#121220",
                            border: "1px solid rgba(99,102,241,0.12)",
                            borderRadius: 8,
                            cursor: "pointer",
                            color: "#9292b0",
                            fontSize: 10,
                            fontWeight: 500,
                          }}
                          onMouseEnter={(e) => {
                            const el = e.currentTarget;
                            el.style.background = "rgba(99,102,241,0.1)";
                            el.style.color = "#a5b4fc";
                            el.style.borderColor = "rgba(99,102,241,0.3)";
                          }}
                          onMouseLeave={(e) => {
                            const el = e.currentTarget;
                            el.style.background = "#121220";
                            el.style.color = "#9292b0";
                            el.style.borderColor = "rgba(99,102,241,0.12)";
                          }}
                        >
                          <Icon style={{ width: 16, height: 16 }} />
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pages tab */}
            {leftTab === "pages" && (
              <div>
                <div style={{ ...LABEL_S, marginBottom: "0.5rem" }}>Pages</div>
                {pages.map((page) => (
                  <div
                    key={page.id}
                    onClick={() => setActivePageId(page.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.5rem 0.6rem",
                      borderRadius: 7,
                      marginBottom: 4,
                      cursor: "pointer",
                      background:
                        activePageId === page.id ? "rgba(99,102,241,0.15)" : "transparent",
                      border: `1px solid ${activePageId === page.id ? "rgba(99,102,241,0.3)" : "transparent"}`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <FileText
                        style={{
                          width: 12,
                          height: 12,
                          color: activePageId === page.id ? "#a5b4fc" : "#6b6b8a",
                        }}
                      />
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: activePageId === page.id ? 600 : 400,
                          color: activePageId === page.id ? "#e2e2f0" : "#9292b0",
                        }}
                      >
                        {page.name}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 10,
                        fontFamily: "JetBrains Mono,monospace",
                        color: "#4a4a6a",
                      }}
                    >
                      {page.slug}
                    </span>
                  </div>
                ))}
                {addingPage ? (
                  <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                    <input
                      autoFocus
                      value={newPageName}
                      onChange={(e) => setNewPageName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newPageName.trim()) {
                          const slug = "/" + newPageName.trim().toLowerCase().replace(/\s+/g, "-");
                          setPages([...pages, { id: uid(), name: newPageName.trim(), slug }]);
                          setNewPageName("");
                          setAddingPage(false);
                        }
                        if (e.key === "Escape") {
                          setAddingPage(false);
                          setNewPageName("");
                        }
                      }}
                      placeholder="Page name (Enter to save)"
                      style={{
                        flex: 1,
                        padding: "0.35rem 0.5rem",
                        background: "#121220",
                        border: "1px solid rgba(99,102,241,0.3)",
                        borderRadius: 6,
                        fontSize: 11,
                        color: "#e2e2f0",
                      }}
                    />
                    <button
                      onClick={() => setAddingPage(false)}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#6b6b8a",
                        cursor: "pointer",
                      }}
                    >
                      <X style={{ width: 13, height: 13 }} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setAddingPage(true)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      width: "100%",
                      padding: "0.45rem 0.6rem",
                      marginTop: 6,
                      background: "transparent",
                      border: "1px dashed rgba(99,102,241,0.2)",
                      borderRadius: 7,
                      color: "#6b6b8a",
                      fontSize: 11,
                      cursor: "pointer",
                    }}
                  >
                    <Plus style={{ width: 12, height: 12 }} />
                    Add page
                  </button>
                )}
              </div>
            )}

            {/* Layers tab */}
            {leftTab === "layers" && (
              <div>
                <div style={{ ...LABEL_S, marginBottom: "0.5rem" }}>Layers ({blocks.length})</div>
                {blocks.map((block, i) => (
                  <div
                    key={block.id}
                    onClick={() => {
                      setSelectedId(block.id);
                      setRightTab("style");
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      padding: "0.45rem 0.6rem",
                      borderRadius: 7,
                      marginBottom: 3,
                      cursor: "pointer",
                      background: selectedId === block.id ? "rgba(99,102,241,0.15)" : "transparent",
                      border: `1px solid ${selectedId === block.id ? "rgba(99,102,241,0.3)" : "transparent"}`,
                      opacity: block.visible ? 1 : 0.45,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 10,
                        fontFamily: "JetBrains Mono,monospace",
                        color: "#4a4a6a",
                        width: 14,
                      }}
                    >
                      {i + 1}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        flex: 1,
                        color: selectedId === block.id ? "#e2e2f0" : "#9292b0",
                      }}
                    >
                      {block.label}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleVisible(block.id);
                      }}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: block.visible ? "#4a4a6a" : "#6366f1",
                        cursor: "pointer",
                        padding: 2,
                      }}
                    >
                      <EyeOff style={{ width: 11, height: 11 }} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Canvas ── */}
        <div
          onClick={() => setSelectedId(null)}
          style={{
            flex: 1,
            overflowY: "auto",
            background: "#040410",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "1.5rem 1rem",
          }}
        >
          <div
            style={{
              width: canvasWidth,
              minHeight: "calc(100vh - 3rem)",
              background: "#fff",
              borderRadius: device !== "desktop" ? 12 : 0,
              boxShadow:
                device !== "desktop"
                  ? "0 0 0 1px rgba(99,102,241,0.3), 0 24px 64px rgba(0,0,0,0.6)"
                  : "0 0 0 1px rgba(99,102,241,0.15)",
              overflow: "hidden",
              transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {blocks.length === 0 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 400,
                  gap: 12,
                  color: "#6b6b8a",
                }}
              >
                <MousePointer style={{ width: 32, height: 32, opacity: 0.3 }} />
                <div style={{ fontSize: 13 }}>Add blocks from the left panel</div>
              </div>
            )}
            {blocks.map((block, i) => (
              <CanvasBlock
                key={block.id}
                block={block}
                selected={selectedId === block.id}
                onSelect={() => {
                  setSelectedId(block.id);
                  setRightTab("style");
                }}
                onMove={(dir) => moveBlock(block.id, dir)}
                onDelete={() => deleteBlock(block.id)}
                onDuplicate={() => duplicateBlock(block.id)}
                onToggleVisible={() => toggleVisible(block.id)}
                onContentChange={(patch) => updateContent(block.id, patch)}
                isFirst={i === 0}
                isLast={i === blocks.length - 1}
              />
            ))}
          </div>

          {/* Add section button */}
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              marginTop: "1.25rem",
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "0.6rem 1.5rem",
              background: "rgba(99,102,241,0.1)",
              border: "1.5px dashed rgba(99,102,241,0.35)",
              borderRadius: 9,
              color: "#a5b4fc",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.background = "rgba(99,102,241,0.18)";
              el.style.borderColor = "rgba(99,102,241,0.6)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.background = "rgba(99,102,241,0.1)";
              el.style.borderColor = "rgba(99,102,241,0.35)";
            }}
          >
            <Plus style={{ width: 15, height: 15 }} />
            Add section
          </button>
        </div>

        {/* ── Right Panel ── */}
        <div
          style={{
            width: 272,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            background: "#0a0a16",
            borderLeft: "1px solid rgba(99,102,241,0.14)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 2,
              padding: "0.5rem 0.5rem 0",
              borderBottom: "1px solid rgba(99,102,241,0.1)",
            }}
          >
            {(
              [
                ["style", Palette, "Style"],
                ["content", Type, "Content"],
                ["site", Settings, "Site"],
              ] as [RightTab, any, string][]
            ).map(([id, Icon, label]) => (
              <button key={id} onClick={() => setRightTab(id)} style={TAB(rightTab === id)}>
                <Icon style={{ width: 12, height: 12 }} />
                {label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "0.875rem" }}>
            {/* Style tab */}
            {rightTab === "style" && !selectedBlock && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  height: 200,
                  color: "#6b6b8a",
                  textAlign: "center",
                }}
              >
                <MousePointer style={{ width: 28, height: 28, opacity: 0.3 }} />
                <div style={{ fontSize: 12 }}>
                  Select a block
                  <br />
                  to edit its styles
                </div>
              </div>
            )}

            {rightTab === "style" &&
              selectedBlock &&
              (() => {
                const sb = selectedBlock;
                return (
                  <div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "#e2e2f0",
                        marginBottom: "1rem",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <div
                        style={{ width: 6, height: 6, borderRadius: "50%", background: "#6366f1" }}
                      />
                      {sb.label}
                    </div>
                    <SwatchPicker
                      label="Background"
                      value={sb.styles.background}
                      swatches={BG_SWATCHES}
                      onChange={(v) => updateStyles(sb.id, { background: v })}
                    />
                    <SwatchPicker
                      label="Text Color"
                      value={sb.styles.textColor}
                      swatches={TEXT_SWATCHES}
                      onChange={(v) => updateStyles(sb.id, { textColor: v })}
                    />
                    {/* Padding */}
                    <div style={{ marginBottom: "1.25rem" }}>
                      <div style={{ ...LABEL_S, marginBottom: "0.5rem" }}>Vertical Padding</div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <button
                          onClick={() =>
                            updateStyles(sb.id, { paddingY: Math.max(0, sb.styles.paddingY - 1) })
                          }
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 6,
                            background: "#121220",
                            border: "1px solid rgba(99,102,241,0.15)",
                            color: "#a5b4fc",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Minus style={{ width: 12, height: 12 }} />
                        </button>
                        <span
                          style={{
                            flex: 1,
                            textAlign: "center",
                            fontFamily: "JetBrains Mono,monospace",
                            fontSize: 13,
                            color: "#e2e2f0",
                          }}
                        >
                          {sb.styles.paddingY}rem
                        </span>
                        <button
                          onClick={() =>
                            updateStyles(sb.id, { paddingY: Math.min(20, sb.styles.paddingY + 1) })
                          }
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 6,
                            background: "#121220",
                            border: "1px solid rgba(99,102,241,0.15)",
                            color: "#a5b4fc",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Plus style={{ width: 12, height: 12 }} />
                        </button>
                      </div>
                    </div>
                    {/* Alignment */}
                    <div style={{ marginBottom: "1.25rem" }}>
                      <div style={{ ...LABEL_S, marginBottom: "0.5rem" }}>Alignment</div>
                      <div style={{ display: "flex", gap: 4 }}>
                        {(
                          [
                            ["left", AlignLeft],
                            ["center", AlignCenter],
                            ["right", AlignRight],
                          ] as ["left" | "center" | "right", any][]
                        ).map(([a, Icon]) => (
                          <button
                            key={a}
                            onClick={() => updateStyles(sb.id, { align: a })}
                            style={{
                              flex: 1,
                              height: 30,
                              borderRadius: 6,
                              border: "1px solid rgba(99,102,241,0.15)",
                              background:
                                sb.styles.align === a ? "rgba(99,102,241,0.2)" : "#121220",
                              color: sb.styles.align === a ? "#a5b4fc" : "#6b6b8a",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Icon style={{ width: 13, height: 13 }} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                      <button
                        onClick={() => toggleVisible(sb.id)}
                        style={{
                          flex: 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 5,
                          padding: "0.4rem",
                          borderRadius: 7,
                          background: "#121220",
                          border: "1px solid rgba(99,102,241,0.15)",
                          color: "#a5b4fc",
                          fontSize: 11,
                          cursor: "pointer",
                        }}
                      >
                        <EyeOff style={{ width: 12, height: 12 }} />
                        {sb.visible ? "Hide" : "Show"}
                      </button>
                      <button
                        onClick={() => duplicateBlock(sb.id)}
                        style={{
                          flex: 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 5,
                          padding: "0.4rem",
                          borderRadius: 7,
                          background: "#121220",
                          border: "1px solid rgba(99,102,241,0.15)",
                          color: "#a5b4fc",
                          fontSize: 11,
                          cursor: "pointer",
                        }}
                      >
                        <Copy style={{ width: 12, height: 12 }} />
                        Duplicate
                      </button>
                    </div>
                    <button
                      onClick={() => deleteBlock(sb.id)}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 5,
                        padding: "0.4rem",
                        borderRadius: 7,
                        background: "rgba(239,68,68,0.08)",
                        border: "1px solid rgba(239,68,68,0.2)",
                        color: "#f87171",
                        fontSize: 11,
                        cursor: "pointer",
                      }}
                    >
                      <Trash2 style={{ width: 12, height: 12 }} />
                      Delete Block
                    </button>
                  </div>
                );
              })()}

            {/* Content tab */}
            {rightTab === "content" && !selectedBlock && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  height: 200,
                  color: "#6b6b8a",
                  textAlign: "center",
                }}
              >
                <Type style={{ width: 28, height: 28, opacity: 0.3 }} />
                <div style={{ fontSize: 12 }}>
                  Select a block
                  <br />
                  to edit its content
                </div>
              </div>
            )}

            {rightTab === "content" &&
              selectedBlock &&
              (() => {
                const sb = selectedBlock;
                const c = sb.content;
                const FIELD = (label: string, key: keyof BlockContent, multiline = false) => (
                  <div key={key} style={{ marginBottom: "0.875rem" }}>
                    <div style={{ ...LABEL_S, marginBottom: "0.35rem" }}>{label}</div>
                    {multiline ? (
                      <textarea
                        value={c[key] as string}
                        onChange={(e) => updateContent(sb.id, { [key]: e.target.value })}
                        rows={3}
                        style={{
                          width: "100%",
                          padding: "0.4rem 0.6rem",
                          background: "#121220",
                          border: "1px solid rgba(99,102,241,0.18)",
                          borderRadius: 7,
                          fontSize: 12,
                          color: "#e2e2f0",
                          resize: "vertical",
                          boxSizing: "border-box" as const,
                          fontFamily: "Outfit,sans-serif",
                          lineHeight: 1.6,
                        }}
                      />
                    ) : (
                      <input
                        value={c[key] as string}
                        onChange={(e) => updateContent(sb.id, { [key]: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "0.4rem 0.6rem",
                          background: "#121220",
                          border: "1px solid rgba(99,102,241,0.18)",
                          borderRadius: 7,
                          fontSize: 12,
                          color: "#e2e2f0",
                          boxSizing: "border-box" as const,
                        }}
                      />
                    )}
                  </div>
                );

                return (
                  <div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "#e2e2f0",
                        marginBottom: "0.75rem",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <div
                        style={{ width: 6, height: 6, borderRadius: "50%", background: "#f97316" }}
                      />
                      {sb.label}
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "#6366f1",
                        background: "rgba(99,102,241,0.08)",
                        border: "1px solid rgba(99,102,241,0.15)",
                        borderRadius: 6,
                        padding: "0.4rem 0.6rem",
                        marginBottom: "0.875rem",
                        lineHeight: 1.5,
                      }}
                    >
                      Click text directly on the canvas to edit inline. Use fields below for URLs.
                    </div>

                    {/* URL fields (can't edit inline) */}
                    {(sb.type === "hero" || sb.type === "cta" || sb.type === "about") && (
                      <>
                        {FIELD("CTA URL", "ctaUrl")}
                        {sb.type === "hero" && FIELD("Secondary CTA URL", "ctaSecondaryUrl")}
                      </>
                    )}
                    {sb.type === "navigation" && (
                      <>
                        <div style={{ ...LABEL_S, marginBottom: "0.5rem" }}>Nav Link URLs</div>
                        {c.navLinks.map((l, i) => (
                          <div
                            key={l.id}
                            style={{
                              display: "flex",
                              gap: 5,
                              marginBottom: 5,
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{
                                fontSize: 11,
                                color: "#9292b0",
                                width: 60,
                                flexShrink: 0,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {l.label}
                            </span>
                            <input
                              value={l.url}
                              onChange={(e) =>
                                updateContent(sb.id, {
                                  navLinks: c.navLinks.map((x) =>
                                    x.id === l.id ? { ...x, url: e.target.value } : x,
                                  ),
                                })
                              }
                              style={{
                                flex: 1,
                                padding: "0.3rem 0.5rem",
                                background: "#121220",
                                border: "1px solid rgba(99,102,241,0.18)",
                                borderRadius: 6,
                                fontSize: 11,
                                color: "#e2e2f0",
                                fontFamily: "JetBrains Mono,monospace",
                              }}
                            />
                          </div>
                        ))}
                      </>
                    )}

                    {/* Spacer-specific padding control */}
                    {sb.type === "spacer" && (
                      <div style={{ marginBottom: "0.875rem" }}>
                        <div style={{ ...LABEL_S, marginBottom: "0.5rem" }}>
                          Spacer Height (rem)
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <button
                            onClick={() =>
                              updateStyles(sb.id, { paddingY: Math.max(1, sb.styles.paddingY - 1) })
                            }
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 6,
                              background: "#121220",
                              border: "1px solid rgba(99,102,241,0.15)",
                              color: "#a5b4fc",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Minus style={{ width: 12, height: 12 }} />
                          </button>
                          <span
                            style={{
                              flex: 1,
                              textAlign: "center",
                              fontFamily: "JetBrains Mono,monospace",
                              fontSize: 13,
                            }}
                          >
                            {sb.styles.paddingY}
                          </span>
                          <button
                            onClick={() =>
                              updateStyles(sb.id, {
                                paddingY: Math.min(24, sb.styles.paddingY + 1),
                              })
                            }
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 6,
                              background: "#121220",
                              border: "1px solid rgba(99,102,241,0.15)",
                              color: "#a5b4fc",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Plus style={{ width: 12, height: 12 }} />
                          </button>
                        </div>
                      </div>
                    )}

                    {sb.type === "text" && (
                      <>
                        {FIELD("Heading", "heading")}
                        {FIELD("Body Text", "body", true)}
                      </>
                    )}
                    {sb.type === "image" && FIELD("Image Caption", "imageCaption")}
                  </div>
                );
              })()}

            {/* Site tab */}
            {rightTab === "site" && (
              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#e2e2f0",
                    marginBottom: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <div
                    style={{ width: 6, height: 6, borderRadius: "50%", background: "#22d3ee" }}
                  />
                  Site Settings
                </div>
                {[
                  ["Site Name", "name"],
                  ["Domain", "domain"],
                  ["Meta Description", "description"],
                ].map(([label, key]) => (
                  <div key={key} style={{ marginBottom: "0.875rem" }}>
                    <div style={{ ...LABEL_S, marginBottom: "0.35rem" }}>{label}</div>
                    <input
                      value={(siteSettings as any)[key]}
                      onChange={(e) => setSiteSettings({ ...siteSettings, [key]: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "0.4rem 0.6rem",
                        background: "#121220",
                        border: "1px solid rgba(99,102,241,0.18)",
                        borderRadius: 7,
                        fontSize: 12,
                        color: "#e2e2f0",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                ))}
                <div style={{ marginBottom: "0.875rem" }}>
                  <div style={{ ...LABEL_S, marginBottom: "0.35rem" }}>Primary Color</div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <input
                      type="color"
                      value={siteSettings.primaryColor}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, primaryColor: e.target.value })
                      }
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 6,
                        border: "1px solid rgba(99,102,241,0.2)",
                        cursor: "pointer",
                        padding: 2,
                      }}
                    />
                    <input
                      value={siteSettings.primaryColor}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, primaryColor: e.target.value })
                      }
                      style={{
                        flex: 1,
                        padding: "0.4rem 0.6rem",
                        background: "#121220",
                        border: "1px solid rgba(99,102,241,0.18)",
                        borderRadius: 7,
                        fontSize: 12,
                        color: "#e2e2f0",
                        fontFamily: "JetBrains Mono,monospace",
                      }}
                    />
                  </div>
                </div>
                <div
                  style={{
                    marginTop: "1.25rem",
                    padding: "0.875rem",
                    background: "#121220",
                    borderRadius: 10,
                    border: "1px solid rgba(99,102,241,0.12)",
                  }}
                >
                  <div style={{ ...LABEL_S, marginBottom: "0.75rem" }}>SEO Preview</div>
                  <div style={{ fontSize: 14, color: "#60a5fa", fontWeight: 500, marginBottom: 2 }}>
                    {siteSettings.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#4ade80",
                      marginBottom: 4,
                      fontFamily: "JetBrains Mono,monospace",
                    }}
                  >
                    {siteSettings.domain}
                  </div>
                  <div style={{ fontSize: 11, color: "#9ca3af", lineHeight: 1.5 }}>
                    {siteSettings.description}
                  </div>
                </div>
                <div style={{ marginTop: "1rem" }}>
                  <div style={{ ...LABEL_S, marginBottom: "0.5rem" }}>Stats</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                    {[
                      { label: "Sections", value: blocks.length },
                      { label: "Visible", value: blocks.filter((b) => b.visible).length },
                      { label: "Pages", value: pages.length },
                      { label: "History", value: historyDepth(timelineRef.current) },
                    ].map(({ label, value }) => (
                      <div
                        key={label}
                        style={{
                          padding: "0.6rem",
                          background: "#121220",
                          borderRadius: 7,
                          border: "1px solid rgba(99,102,241,0.1)",
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            fontFamily: "JetBrains Mono,monospace",
                            fontSize: 18,
                            fontWeight: 500,
                            color: "#a5b4fc",
                          }}
                        >
                          {value}
                        </div>
                        <div style={{ fontSize: 10, color: "#6b6b8a", marginTop: 2 }}>{label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
