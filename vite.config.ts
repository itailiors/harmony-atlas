import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'node:path';
import { SITE_CONFIG } from './src/site.config';

function harmonyDevPlugin(): Plugin {
  let cachedPages: Map<string, string> | null = null;
  let cachedSearchJson: string | null = null;

  return {
    name: 'harmony-atlas-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || req.method !== 'GET') return next();
        const urlPath = req.url.split('?')[0] ?? '/';
        const bp = SITE_CONFIG.basePath;

        if (!urlPath.startsWith(bp)) return next();
        const rel = urlPath.slice(bp.length);

        // Let Vite handle asset/source/internal requests
        if (
          rel.startsWith('src/') ||
          rel.startsWith('@') ||
          rel.startsWith('node_modules/') ||
          rel.startsWith('assets/')
        ) {
          return next();
        }

        if (!cachedPages || !cachedSearchJson) {
          const mod = await server.ssrLoadModule('/src/pages/registry.ts');
          const built = mod.buildSitePages();
          cachedPages = new Map<string, string>();
          for (const page of built.pages) {
            cachedPages.set(page.route, page.html);
          }
          cachedSearchJson = JSON.stringify(built.searchIndex);
        }

        if (rel === 'search-index.json') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(cachedSearchJson);
          return;
        }

        const route = rel === '' ? '/' : rel.endsWith('/') ? `/${rel}` : `/${rel}/`;
        const html = cachedPages.get(route);
        if (!html) return next();

        const devHtml = html
          .replace(
            `<link rel="stylesheet" href="${bp}assets/atlas.css">`,
            ''
          )
          .replace(
            `<script type="module" src="${bp}assets/atlas.js"></script>`,
            `<script type="module" src="${bp}src/client/main.ts"></script>`
          );

        const transformed = await server.transformIndexHtml(urlPath, devHtml);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(transformed);
      });
    },
  };
}

const isOffline = process.env.HARMONY_OFFLINE === '1';

export default defineConfig({
  base: isOffline ? './' : SITE_CONFIG.basePath,
  plugins: isOffline ? [] : [harmonyDevPlugin()],
  build: {
    outDir: isOffline ? 'dist-offline' : 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve(__dirname, 'src/client/main.ts'),
      output: isOffline
        ? {
            format: 'iife',
            name: 'HarmonyAtlas',
            inlineDynamicImports: true,
            entryFileNames: 'assets/atlas.js',
            assetFileNames: (info) =>
              info.name?.endsWith('.css') ? 'assets/atlas.css' : 'assets/[name][extname]',
          }
        : {
            entryFileNames: 'assets/atlas.js',
            chunkFileNames: 'assets/[name].js',
            assetFileNames: (info) =>
              info.name?.endsWith('.css') ? 'assets/atlas.css' : 'assets/[name][extname]',
          },
    },
  },
});
