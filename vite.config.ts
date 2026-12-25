import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    VitePWA({
      registerType: "prompt",
      includeAssets: ["*.png", "*.svg"],
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,webmanifest}"],
        cleanupOutdatedCaches: true,
      },
      manifest: {
        name: "Simplechess – en stund schack",
        short_name: "Simplechess",
        lang: "sv",
        description: "Spela schack i din egen takt, även offline.",
        theme_color: "#203d36",
        background_color: "#f5f2ea",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/maskable-512.png",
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
