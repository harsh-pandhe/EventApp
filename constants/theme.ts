import { Platform } from "react-native";

// ── Color Palette ──
const palette = {
  deepPurple: "#6C3CE1",
  purple: "#8B5CF6",
  lightPurple: "#A78BFA",
  coral: "#FF6B6B",
  coralLight: "#FF8787",
  emerald: "#10B981",
  emeraldLight: "#34D399",
  amber: "#F59E0B",
  amberLight: "#FBBF24",
  slate900: "#0F172A",
  slate800: "#1E293B",
  slate700: "#334155",
  slate600: "#475569",
  slate400: "#94A3B8",
  slate300: "#CBD5E1",
  slate200: "#E2E8F0",
  slate100: "#F1F5F9",
  white: "#FFFFFF",
  red: "#EF4444",
};

export const AppColors = {
  primary: palette.deepPurple,
  primaryLight: palette.purple,
  accent: palette.coral,
  accentLight: palette.coralLight,
  success: palette.emerald,
  successLight: palette.emeraldLight,
  warning: palette.amber,
  warningLight: palette.amberLight,
  danger: palette.red,
  // Status colors (traffic light)
  statusPending: palette.coral,
  statusDoing: palette.amber,
  statusDone: palette.emerald,
  // Backgrounds
  bgDark: palette.slate900,
  bgCard: palette.slate800,
  bgCardHover: palette.slate700,
  bgInput: palette.slate700,
  // Text
  textPrimary: palette.white,
  textSecondary: palette.slate400,
  textMuted: palette.slate600,
  // Border
  border: palette.slate700,
  borderLight: palette.slate600,
};

export const Colors = {
  light: {
    text: "#11181C",
    background: palette.slate100,
    tint: palette.deepPurple,
    icon: palette.slate600,
    tabIconDefault: palette.slate600,
    tabIconSelected: palette.deepPurple,
  },
  dark: {
    text: palette.white,
    background: palette.slate900,
    tint: palette.purple,
    icon: palette.slate400,
    tabIconDefault: palette.slate400,
    tabIconSelected: palette.purple,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};
