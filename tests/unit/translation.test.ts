import { describe, expect, it } from "vitest";
import { autoTranslateTaskFields, translateText } from "@/server/translate";

describe("Universal Task Translation", () => {
  it("translates arbitrary English task into Marathi and Hindi", async () => {
    const res = await autoTranslateTaskFields({
      titleEn: "Pay the electricity bill",
      descriptionEn: "Use the online portal before 5 PM",
    });

    expect(res.titleEn).toBe("Pay the electricity bill");
    expect(res.titleMr).toBeTruthy();
    expect(res.titleHi).toBeTruthy();
    expect(res.descriptionMr).toBeTruthy();
    expect(res.descriptionHi).toBeTruthy();
    // One task in database
    expect(res.title).toBe("Pay the electricity bill");
  });

  it("translates arbitrary Marathi task into English and Hindi", async () => {
    const res = await autoTranslateTaskFields({
      titleMr: "गाडी धुवून स्वच्छ करा",
      descriptionMr: "आतली धूळ आणि मॅट झटकून घ्या",
    });

    expect(res.titleMr).toBe("गाडी धुवून स्वच्छ करा");
    expect(res.titleEn).toBeTruthy();
    expect(res.titleHi).toBeTruthy();
  });

  it("translates arbitrary Hindi task into English and Marathi", async () => {
    const res = await autoTranslateTaskFields({
      titleHi: "बिजली का बिल जमा करें",
      descriptionHi: "शाम 5 बजे से पहले",
    });

    expect(res.titleHi).toBe("बिजली का बिल जमा करें");
    expect(res.titleEn).toBeTruthy();
    expect(res.titleMr).toBeTruthy();
  });

  it("handles empty or whitespace gracefully without throwing", async () => {
    const res = await translateText("", "mr");
    expect(res).toBe("");
  });
});

