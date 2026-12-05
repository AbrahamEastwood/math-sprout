import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { translations } from "./translations.js";

const supportedLocales = ["en", "nl-BE", "nl-NL", "de", "fr"];
const localizedLocales = supportedLocales.filter((locale) => locale !== "en");

describe("translations", () => {
  it("supports the expected locales", () => {
    expect(Object.keys(translations).sort()).toEqual([...supportedLocales].sort());
  });

  it.each(localizedLocales)("provides all non-empty keys for %s", (locale) => {
    expect(Object.keys(translations.en).sort()).toEqual(
      Object.keys(translations[locale]).sort(),
    );

    for (const key of Object.keys(translations[locale])) {
      expect(translations[locale][key].trim().length, `${locale}.${key}`).toBeGreaterThan(0);
    }
  });

  it.each(localizedLocales)("preserves interpolation placeholders in %s", (locale) => {
    for (const key of Object.keys(translations.en)) {
      const englishPlaceholders = [...translations.en[key].matchAll(/\{(\w+)\}/g)]
        .map((match) => match[1])
        .sort();
      const localizedPlaceholders = [...translations[locale][key].matchAll(/\{(\w+)\}/g)]
        .map((match) => match[1])
        .sort();

      expect(localizedPlaceholders, key).toEqual(englishPlaceholders);
    }
  });

  it("wires all index.html i18n keys and language picker flags", () => {
    const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
    const i18nKeys = [
      ...html.matchAll(/data-i18n(?:-(?:placeholder|aria-label|title))?="([^"]+)"/g),
    ].map((match) => match[1]);

    for (const key of i18nKeys) {
      expect(translations.en, key).toHaveProperty(key);
    }

    const optionLocales = [...html.matchAll(/data-language="([^"]+)"/g)].map((match) => match[1]);
    const selectedFlagLocales = [
      ...html.matchAll(/data-selected-language-flag="([^"]+)"/g),
    ].map((match) => match[1]);

    expect([...optionLocales].sort()).toEqual([...supportedLocales].sort());
    expect([...selectedFlagLocales].sort()).toEqual([...supportedLocales].sort());

    const flagPaths = [...html.matchAll(/src="(assets\/flags\/[^"]+)"/g)].map((match) => match[1]);
    expect(flagPaths.length).toBeGreaterThanOrEqual(supportedLocales.length * 2);
    for (const flagPath of flagPaths) {
      expect(existsSync(resolve(process.cwd(), flagPath)), flagPath).toBe(true);
    }
  });
});
