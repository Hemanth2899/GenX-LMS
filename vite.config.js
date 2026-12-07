import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// HashRouter is used, so the site works from any sub-path (GitHub Pages included).
export default defineConfig({ plugins: [react()], base: './' });
