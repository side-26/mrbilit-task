import Font from 'vite-plugin-font';

const projectFonts = Font.vite({
  include: [/\/fonts\/iranyekan\/(?:light|regular|medium|bold|extra-bold)\.woff2$/i],
  targetType: 'woff2',
  css: {
    $typeName: 'api_interface.InputTemplate.CssProperties',
    localFamily: [],
    polyfill: [],
    fontFamily: 'IRANYekan App',
    fontDisplay: 'swap',
  },
  fontFeature: true,
  languageAreas: false,
  autoSubset: false,
  subsetRemainChars: true,
  reduceMins: false,
  emptyCacheDir: false,
});
import { defineConfig, configDefaults } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    projectFonts,
    {
      // Use the supplied Persian metrics in place of the plugin's CJK defaults.
      name: 'persian-font-metrics',
      enforce: 'pre',
      load(id) {
        if (/_woff2\/metrics\.css\?/.test(id)) return '/* local metrics in font-fallbacks.css */';
      },
    },
  ],
  server: { port: 3000, strictPort: true },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    exclude: [
      ...configDefaults.exclude,
      'src/features/trains/trains.unit.test.ts',
      'src/features/trains/trains.integration.test.ts',
    ],
  },
});
