import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

function spaFallbackPlugin(appMode: 'main' | 'admin') {
  return {
    name: 'spa-fallback',
    transformIndexHtml(html: string) {
      if (appMode !== 'admin') return html;
      return html.replace(
        '<title>TrailMap — Casual, Interactive Developer Roadmaps</title>',
        '<title>TrailMap Studio — Admin Control Plane</title>'
      );
    },
    closeBundle() {
      const outDir = process.env.VITE_OUT_DIR || 'dist';
      const distDir = path.resolve(__dirname, outDir);
      const indexHtml = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtml)) return;
      const html = fs.readFileSync(indexHtml, 'utf-8');
      fs.writeFileSync(path.join(distDir, '404.html'), html, 'utf-8');
    },
  };
}

export default defineConfig(({ command }) => {
  const appMode = process.env.VITE_APP_MODE === 'admin' ? 'admin' : 'main';
  const entryFile = path.resolve(
    __dirname,
    appMode === 'admin' ? 'src/AdminApp.tsx' : 'src/MainApp.tsx'
  );

  return {
    base: command === 'build' ? (process.env.VITE_BASE_PATH || '/trailmap/') : '/',
    plugins: [react(), tailwindcss(), spaFallbackPlugin(appMode)],
    resolve: {
      alias: {
        '@app-entry': entryFile,
      },
    },
    build: {
      outDir: process.env.VITE_OUT_DIR || 'dist',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('firebase/auth') || id.includes('@firebase/auth')) return 'fb-auth';
            if (id.includes('firebase/firestore') || id.includes('@firebase/firestore')) return 'fb-store';
            if (id.includes('firebase/app') || id.includes('@firebase/app')) return 'fb-app';
            if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
            if (id.includes('node_modules')) return 'vendor';
            if (id.includes('flagshipRoadmapsData')) return 'data-flagship';
            if (id.includes('roadmapsData')) return 'data-roadmaps';
            if (id.includes('extraRoadmapsData')) return 'data-extra';
            if (id.includes('videoScriptsData')) return 'data-videos';
            if (id.includes('contentData')) return 'data-content';
            return undefined;
          },
        },
      },
    },
  };
});
