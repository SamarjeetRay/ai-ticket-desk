import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Only used by vite preview when the build has no configured API URL.
  preview: { proxy: { "/api": "http://localhost:3000" } },
});
