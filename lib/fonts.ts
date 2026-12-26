import { Be_Vietnam_Pro, Inter, JetBrains_Mono, Lora } from "next/font/google";

// Bắt buộc có subset "vietnamese" để dấu tiếng Việt hiển thị đúng font.
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext", "vietnamese"], display: "swap" });

const mono = JetBrains_Mono({
  variable: "--font-mono-face",
  subsets: ["latin", "latin-ext", "vietnamese"],
  display: "swap",
  preload: false,
});

// Hai font tuỳ chọn: không preload, trình duyệt chỉ tải khi website thật sự dùng.
const friendly = Be_Vietnam_Pro({
  variable: "--font-friendly",
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  preload: false,
});

const classic = Lora({
  variable: "--font-classic",
  subsets: ["latin", "latin-ext", "vietnamese"],
  display: "swap",
  preload: false,
});

export const fontClasses = `${inter.variable} ${mono.variable} ${friendly.variable} ${classic.variable}`;
