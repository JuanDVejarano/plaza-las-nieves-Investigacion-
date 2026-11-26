import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" para que funcione en cualquier carpeta (GitHub Pages, Netlify, etc.)
export default defineConfig({
  plugins: [react()],
  base: "./",
});
