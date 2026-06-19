import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev server runs on :3000 (allowed by the backend CORS config) and proxies
// /api to the Spring Boot backend on :8081 so no CORS issues in development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://localhost:8081",
        changeOrigin: true,
      },
    },
  },
});
