import { describe, expect, it } from "vitest";
import { createT, getMessages, LANGUAGES } from "@/i18n";
import { en } from "@/i18n/en";

describe("translations", () => {
  it("every language has every key, none empty", () => {
    for (const lang of LANGUAGES) {
      const m = getMessages(lang);
      expect(Object.keys(m).sort()).toEqual(Object.keys(en).sort());
      for (const [k, v] of Object.entries(m)) expect(v.trim(), `${lang}:${k}`).not.toBe("");
    }
  });

  it("placeholders match across languages", () => {
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");
    for (const lang of ["mr", "hi"] as const) {
      const m = getMessages(lang);
      for (const k of Object.keys(en) as (keyof typeof en)[]) expect(vars(m[k]), `${lang}:${k}`).toBe(vars(en[k]));
    }
  });

  it("uses the agreed wording", () => {
    expect(createT(getMessages("mr"))("home.markPresent")).toBe("उपस्थिती लावा");
    expect(createT(getMessages("hi"))("home.markPresent")).toBe("उपस्थित दर्ज करें");
    expect(createT(getMessages("mr"))("home.myTasks")).toBe("माझी कामे");
    expect(createT(getMessages("hi"))("home.myTasks")).toBe("मेरे काम");
    expect(createT(getMessages("mr"))("home.alreadyPresent")).toBe("आजची उपस्थिती आधीच लावली आहे.");
    expect(createT(getMessages("mr"))("err.saveFailed")).toBe("माहिती सेव्ह करता आली नाही. कृपया पुन्हा प्रयत्न करा.");
  });

  it("Marathi and Hindi are really translated (not English left behind)", () => {
    const latinOnly = /^[\x00-\x7F₹…–]+$/;
    const allowed = new Set(["app.name"]);
    for (const lang of ["mr", "hi"] as const) {
      const m = getMessages(lang);
      const leftovers = Object.entries(m).filter(([k, v]) => !allowed.has(k) && latinOnly.test(v.replace(/\{\w+\}/g, "")));
      expect(leftovers, lang).toEqual([]);
    }
  });
});
