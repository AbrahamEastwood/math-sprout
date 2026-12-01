import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { pwaManifest } from "../vite.config.js";

describe("PWA manifest", () => {
  it("supports installation from a GitHub Pages project path", () => {
    expect(pwaManifest).toMatchObject({
      name: "Math Sprout",
      short_name: "Sprout",
      display: "standalone",
      start_url: "./",
      scope: "./",
    });

    expect(pwaManifest.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: "icon-192.png", sizes: "192x192" }),
        expect.objectContaining({ src: "icon-512.png", sizes: "512x512" }),
        expect.objectContaining({
          src: "icon-maskable-512.png",
          purpose: "maskable",
        }),
      ]),
    );

    for (const { src, sizes } of pwaManifest.icons) {
      const icon = readFileSync(resolve(process.cwd(), "public", src));
      const [width, height] = sizes.split("x").map(Number);

      expect(icon.readUInt32BE(16)).toBe(width);
      expect(icon.readUInt32BE(20)).toBe(height);
    }
  });
});
