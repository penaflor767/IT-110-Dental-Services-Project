// Vite build configuration.
// It enables React JSX and Tailwind CSS processing for development and production builds.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [react(), tailwindcss()] });
