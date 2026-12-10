// vite.config.js - Vite build config: React plugin + Tailwind CSS v4 plugin (no tailwind.config.js needed).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
