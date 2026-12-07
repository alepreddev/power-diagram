import fs from "fs";
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const pkg = JSON.parse(
  fs.readFileSync(path.resolve(import.meta.dirname, "package.json"), "utf-8")
) as { version: string };

export default defineConfig(async () => ({
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
  },
  build: {
    chunkSizeWarningLimit: 2000,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("elkjs")) return "vendor-elk";
          if (id.includes("@dbml")) return "vendor-dbml";
          if (id.includes("@codemirror") || id.includes("@lezer") || id.includes("@uiw")) {
            return "vendor-codemirror";
          }
          if (id.includes("@xyflow")) return "vendor-xyflow";
          if (id.includes("lucide-react") || id.includes("radix-ui") || id.includes("@radix-ui")) {
            return "vendor-ui";
          }
          if (id.includes("react") || id.includes("zustand")) return "vendor-react";
        },
      },
    },
  },
}));
