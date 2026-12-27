import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
const base = process.env.PAGES_BUILD === "true" ? "/simplechess/" : "/";
export default defineConfig({
  base,
  build: { outDir: process.env.PAGES_BUILD === "true" ? "dist-pages" : "dist" },
  plugins: [
    {
      name: "english-manifest",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "manifest-en.webmanifest",
          source: JSON.stringify({
            name: "Simplechess – a moment of chess",
            short_name: "Simplechess",
            lang: "en",
            description: "Play chess at your own pace, even offline.",
            theme_color: "#203d36",
            background_color: "#f5f2ea",
            display: "standalone",
            start_url: base,
            scope: base,
            id: base,
            icons: [
              {
                src: `${base}icon-192.png`,
                sizes: "192x192",
                type: "image/png",
              },
              {
                src: `${base}icon-512.png`,
                sizes: "512x512",
                type: "image/png",
              },
              {
                src: `${base}maskable-512.png`,
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
              },
            ],
          }),
        });
      },
    },
    VitePWA({
      registerType: "prompt",
      scope: base,
      base,
      includeAssets: ["*.png", "*.svg"],
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,webmanifest}"],
        cleanupOutdatedCaches: true,
        navigateFallback: `${base}index.html`,
        navigateFallbackAllowlist: [new RegExp(`^${base}`)],
      },
      manifest: {
        name: "Simplechess – en stund schack",
        short_name: "Simplechess",
        lang: "sv",
        description: "Spela schack i din egen takt, även offline.",
        theme_color: "#203d36",
        background_color: "#f5f2ea",
        display: "standalone",
        start_url: base,
        scope: base,
        id: base,
        icons: [
          { src: `${base}icon-192.png`, sizes: "192x192", type: "image/png" },
          { src: `${base}icon-512.png`, sizes: "512x512", type: "image/png" },
          {
            src: `${base}maskable-512.png`,
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
  server: { host: "0.0.0.0", port: 4175 },
  preview: { host: "0.0.0.0", port: 4175, strictPort: true },
});
