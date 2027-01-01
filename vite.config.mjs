import { createRequire } from 'node:module';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import { collectionConfig } from './src/v2/collection-config.mjs';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';

export default defineConfig(({ mode }) => {
  // Refuse accidental inclusion of private origins before Vite embeds any public environment value.
  collectionConfig({ ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env });

  return {
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
      extensions: [
        ".js",
        ".jsx",
        ".json",
        ".scss",
      ],
    },
    build: {
      target: "ES2022",
      outDir: 'build',
      commonjsOptions: { strictRequires: true },
      rollupOptions: {
        input: path.resolve(__dirname, 'index.html'), // Replace with your entry file path
        output: {
          manualChunks: {
            lodash: ['lodash'],
            koilib: ['koilib'],
            notistack: ['notistack'],
            uuid: ['uuid'],
            ethers: ['ethers'],
            buffer: ['buffer'],
          }
        }
      },

    },
    plugins: [
      // Keep koilib's CommonJS import on its own installed package entry.
      // Other importers retain their own versions and export conditions.
      {
        name: 'koilib-commonjs-entry',
        apply: 'build',
        enforce: 'pre',
        resolveId(source, importer) {
          if (source !== '@noble/hashes/sha256' || !importer) return null;
          if (!/\/node_modules\/koilib\/lib\/[^/]+\.js$/.test(importer)) return null;
          return createRequire(importer).resolve(source);
        },
      },
      react({
        jsxImportSource: '@emotion/react',
        babel: {
          plugins: ['@emotion/babel-plugin'],
        },
      }),
      svgr({ svgrOptions: { icon: true } }),
    ],
  };
});
