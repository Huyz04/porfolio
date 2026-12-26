import type { CSSProperties } from "react";
import type { Theme } from "./types";

export const COLOR_PRESETS = [
  { value: "#5558ee", label: "Chàm" },
  { value: "#2563eb", label: "Xanh dương" },
  { value: "#0d9488", label: "Xanh ngọc" },
  { value: "#15803d", label: "Xanh lá" },
  { value: "#b45309", label: "Hổ phách" },
  { value: "#dc2626", label: "Đỏ" },
  { value: "#db2777", label: "Hồng" },
  { value: "#334155", label: "Than chì" },
] as const;

export const DEFAULT_THEME: Theme = {
  color: "#5558ee",
  font: "modern",
  corners: "soft",
  mode: "light",
  hero: "split",
};

export const isHexColor = (value: string) => /^#[0-9a-f]{6}$/i.test(value);

function luminance(hex: string): number {
  const channel = (offset: number) => {
    const v = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** Chữ trắng hay đen trên nền màu thương hiệu (chọn bên tương phản hơn). */
export const textOn = (hex: string) => (luminance(hex) > 0.36 ? "#0b0b12" : "#ffffff");

/** Biến CSS + thuộc tính cho phần tử bọc website. Màu phụ, màu nhạt được suy ra trong globals.css. */
export function themeProps(theme: Theme) {
  const color = isHexColor(theme.color) ? theme.color : DEFAULT_THEME.color;
  return {
    style: { "--brand": color, "--brand-fg": textOn(color) } as CSSProperties,
    "data-font": theme.font,
    "data-corners": theme.corners,
  };
}
