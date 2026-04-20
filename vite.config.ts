import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": "/src",
      "@/hooks": "/src/hooks",
      "@/pages": "/src/pages",
      "@/components": "/src/components",
      "@/styles": "/src/styles",
      "@/utils": "/src/utils",
      "@/mock": "/src/mock",
    },
  },
});
