// src/components/map/constants.js
import * as adventurer from "@dicebear/adventurer";
import * as avataaars from "@dicebear/avataaars";
import * as bigEars from "@dicebear/big-ears";
import * as bigSmile from "@dicebear/big-smile";
import * as bottts from "@dicebear/bottts";
import * as croodles from "@dicebear/croodles";
import * as funEmoji from "@dicebear/fun-emoji";
import * as icons from "@dicebear/icons";
import * as identicon from "@dicebear/identicon";
import * as initials from "@dicebear/initials";
import * as lorelei from "@dicebear/lorelei";
import * as micah from "@dicebear/micah";
import * as miniavs from "@dicebear/miniavs";
import * as notionists from "@dicebear/notionists";
import * as openPeeps from "@dicebear/open-peeps";
import * as personas from "@dicebear/personas";
import * as pixelArt from "@dicebear/pixel-art";
import * as rings from "@dicebear/rings";
import * as thumbs from "@dicebear/thumbs";

export const AVATAR_STYLES = [
  {
    name: "adventurer",
    style: adventurer,
    label: "Adventurer",
    description: "Adventure-themed human characters",
  },
  {
    name: "avataaars",
    style: avataaars,
    label: "Avataaars",
    description: "Sketch-style cartoon faces",
  },
  {
    name: "big-ears",
    style: bigEars,
    label: "Big Ears",
    description: "Cute characters with distinctive ears",
  },
  {
    name: "big-smile",
    style: bigSmile,
    label: "Big Smile",
    description: "Happy and cheerful avatars",
  },
  {
    name: "lorelei",
    style: lorelei,
    label: "Lorelei",
    description: "Elegant human portraits",
  },
  {
    name: "micah",
    style: micah,
    label: "Micah",
    description: "Diverse and inclusive human avatars",
  },
  {
    name: "open-peeps",
    style: openPeeps,
    label: "Open Peeps",
    description: "Hand-drawn library of people",
  },
  {
    name: "personas",
    style: personas,
    label: "Personas",
    description: "Abstract representation of people",
  },
  {
    name: "bottts",
    style: bottts,
    label: "Robots",
    description: "Colorful and playful robots",
  },
  {
    name: "croodles",
    style: croodles,
    label: "Croodles",
    description: "Hand-drawn doodle characters",
  },
  {
    name: "fun-emoji",
    style: funEmoji,
    label: "Fun Emoji",
    description: "Colorful emoji-style faces",
  },
  {
    name: "miniavs",
    style: miniavs,
    label: "Miniavs",
    description: "Tiny and adorable characters",
  },
  {
    name: "pixel-art",
    style: pixelArt,
    label: "Pixel Art",
    description: "Retro 8-bit style avatars",
  },
  {
    name: "thumbs",
    style: thumbs,
    label: "Thumbs",
    description: "Thumbs up with various styles",
  },
  {
    name: "icons",
    style: icons,
    label: "Icons",
    description: "Simple geometric icon shapes",
  },
  {
    name: "identicon",
    style: identicon,
    label: "Identicon",
    description: "GitHub-style unique patterns",
  },
  {
    name: "initials",
    style: initials,
    label: "Initials",
    description: "Text-based initial avatars",
  },
  {
    name: "notionists",
    style: notionists,
    label: "Notionists",
    description: "Notion-inspired avatar style",
  },
  {
    name: "rings",
    style: rings,
    label: "Rings",
    description: "Concentric ring patterns",
  },
];

export const DEFAULT_PALETTE = {
  body: "#e2e8f0",
  head: "#f8fafc",
  accent: "#cbd5e1",
  glow: "#94a3b8",
  base: "#f1f5f9",
  name: "Default",
};

export const PALETTES = [
  {
    body: "#e2e8f0",
    head: "#f8fafc",
    accent: "#cbd5e1",
    glow: "#94a3b8",
    base: "#f1f5f9",
    name: "Classic",
  },
  {
    body: "#38bdf8",
    head: "#e2e8f0",
    accent: "#f472b6",
    glow: "#38bdf8",
    base: "#e0f2fe",
    name: "Ocean",
  },
  {
    body: "#f97316",
    head: "#fff7ed",
    accent: "#fde047",
    glow: "#fb923c",
    base: "#fff7ed",
    name: "Sunset",
  },
  {
    body: "#a855f7",
    head: "#e7e0ff",
    accent: "#22d3ee",
    glow: "#c084fc",
    base: "#f3e8ff",
    name: "Purple",
  },
  {
    body: "#10b981",
    head: "#d1fae5",
    accent: "#facc15",
    glow: "#34d399",
    base: "#d1fae5",
    name: "Forest",
  },
  {
    body: "#f43f5e",
    head: "#ffe4e6",
    accent: "#60a5fa",
    glow: "#fb7185",
    base: "#ffe4e6",
    name: "Rose",
  },
];

export const SIZE_CONFIG = {
  xsmall: { multiplier: 0.5, label: "XSmall", icon: "🔹" },
  small: { multiplier: 0.7, label: "Small", icon: "🔸" },
  medium: { multiplier: 1, label: "Medium", icon: "🔶" },
  large: { multiplier: 1.8, label: "Large", icon: "🔷" },
  xlarge: { multiplier: 2.5, label: "XLarge", icon: "💎" },
};

export const SPEED_CONFIG = {
  slow: { multiplier: 0.5, icon: "🐌", label: "Slow" },
  normal: { multiplier: 1, icon: "🚶", label: "Normal" },
  fast: { multiplier: 1.5, icon: "🏃", label: "Fast" },
};