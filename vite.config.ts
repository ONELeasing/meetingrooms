import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    // e.g. VITE_BASE_PATH=/meetingrooms/ when deploying under a sub-path (GitHub Pages)
    base: env.VITE_BASE_PATH || "/",
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": path.resolve(__dirname, "src") },
    },
    server: { port: 5173 },
    // pdfmake + Thai font are lazy-loaded only when downloading a PDF
    build: { chunkSizeWarningLimit: 1600 },
  };
});
