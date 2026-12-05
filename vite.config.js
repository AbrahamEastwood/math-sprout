import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export const pwaManifest = {
  name: "Math Sprout",
  short_name: "Sprout",
  description: "Kid-friendly arithmetic practice",
  display: "standalone",
  start_url: "./",
  scope: "./",
  theme_color: "#2e7d32",
  background_color: "#ffffff",
  icons: [
    { src: "icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "icon-512.png", sizes: "512x512", type: "image/png" },
    {
      src: "icon-maskable-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
};

export default defineConfig({
  base: "./",
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      manifest: pwaManifest,
    }),
  ],
});
