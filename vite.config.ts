import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

// GitHub Pages はリポジトリ名のサブパス配信のため base を合わせる。
// ローカル開発(dev/preview)では "/" になるよう環境で切り替える。
const base = process.env.GITHUB_ACTIONS ? "/hello-MapLibre/" : "/";

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
