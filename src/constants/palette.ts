import type { Status } from "./statuses";

export type ThemeName = "light" | "dark";

export type Palette = {
  background: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  inputBackground: string;
  inputBorder: string;
  accent: string;
  onAccent: string;
  danger: string;
  dangerBackground: string;
};

export const palettes: Record<ThemeName, Palette> = {
  light: {
    background: "#F5F7FA",
    card: "#FFFFFF",
    text: "#0F172A",
    muted: "#64748B",
    border: "#E2E8F0",
    inputBackground: "#FFFFFF",
    inputBorder: "#CBD5E1",
    accent: "#1D4ED8",
    onAccent: "#FFFFFF",
    danger: "#B91C1C",
    dangerBackground: "#FEE2E2",
  },
  dark: {
    background: "#0B1220",
    card: "#111827",
    text: "#E5E7EB",
    muted: "#94A3B8",
    border: "#1F2937",
    inputBackground: "#0F172A",
    inputBorder: "#334155",
    accent: "#60A5FA",
    onAccent: "#0B1220",
    danger: "#F87171",
    dangerBackground: "#3B1A1A",
  },
};

// One map for every place a status is coloured (summary, filters, rows,
// badges, form selector). Dark values are lighter so they keep their contrast
// against the dark card colour.
export const statusColours: Record<ThemeName, Record<Status, string>> = {
  light: {
    Applied: "#2563EB",
    Interview: "#B45309",
    Offer: "#15803D",
    Rejected: "#B91C1C",
  },
  dark: {
    Applied: "#60A5FA",
    Interview: "#FBBF24",
    Offer: "#4ADE80",
    Rejected: "#F87171",
  },
};

// Appends a hex alpha pair to a #RRGGBB colour, which gives a soft background
// in the same hue as the status text without a second colour table.
export const tint = (hex: string, alpha = "22") => `${hex}${alpha}`;
