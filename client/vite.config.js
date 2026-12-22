import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()], // adds JSX support and hot reload
  server: {
    // Forward /api requests to the Express server
    proxy: { "/api": "http://localhost:3000" },
  },
});
