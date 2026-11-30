import "server-only";

// Simple, fast in-memory translation cache to prevent repeated calls
const translationCache = new Map<string, string>();

/**
 * Universal text translation between English, Marathi, Hindi (or auto-detected source).
 * Uses public Google Translate endpoint with caching and graceful fallbacks.
 * Works with arbitrary text — zero task-specific rules.
 */
export async function translateText(
  text: string,
  targetLang: "en" | "mr" | "hi",
  sourceLang: string = "auto"
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  const cacheKey = `${sourceLang}->${targetLang}:${trimmed}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(
      trimmed
    )}`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return trimmed;
    }

    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const translated = data[0].map((item: unknown[]) => (item && item[0] ? item[0] : "")).join("");
      if (translated) {
        translationCache.set(cacheKey, translated);
        return translated;
      }
    }
    return trimmed;
  } catch (error) {
    // If translation fails (timeout, offline, etc.), return original text safely
    return trimmed;
  }
}

export type TaskTranslationInput = {
  titleEn?: string | null;
  descriptionEn?: string | null;
  titleMr?: string | null;
  descriptionMr?: string | null;
  titleHi?: string | null;
  descriptionHi?: string | null;
  title?: string | null;
  description?: string | null;
};

export type TaskTranslationOutput = {
  titleEn: string;
  descriptionEn: string | null;
  titleMr: string;
  descriptionMr: string | null;
  titleHi: string;
  descriptionHi: string | null;
  title: string;
  description: string | null;
};

/**
 * Automatically completes missing language versions for a task.
 * Detects whatever language the manager entered and translates into the remaining languages.
 */
export async function autoTranslateTaskFields(input: TaskTranslationInput): Promise<TaskTranslationOutput> {
  let titleEn = input.titleEn?.trim() || "";
  let descEn = input.descriptionEn?.trim() || "";
  let titleMr = input.titleMr?.trim() || "";
  let descMr = input.descriptionMr?.trim() || "";
  let titleHi = input.titleHi?.trim() || "";
  let descHi = input.descriptionHi?.trim() || "";

  // If a generic title was passed
  const genericTitle = input.title?.trim() || "";
  const genericDesc = input.description?.trim() || "";

  // Determine primary title and description source
  let primaryTitle = titleEn || titleMr || titleHi || genericTitle;
  let primaryDesc = descEn || descMr || descHi || genericDesc;

  // Detect likely source language if not explicitly single
  let sourceLang = "auto";
  if (titleEn && !titleMr && !titleHi) sourceLang = "en";
  else if (titleMr && !titleEn && !titleHi) sourceLang = "mr";
  else if (titleHi && !titleEn && !titleMr) sourceLang = "hi";

  // Translate missing titles in parallel
  const [genTitleEn, genTitleMr, genTitleHi] = await Promise.all([
    titleEn ? Promise.resolve(titleEn) : translateText(primaryTitle, "en", sourceLang),
    titleMr ? Promise.resolve(titleMr) : translateText(primaryTitle, "mr", sourceLang),
    titleHi ? Promise.resolve(titleHi) : translateText(primaryTitle, "hi", sourceLang),
  ]);

  // Translate missing descriptions in parallel
  const [genDescEn, genDescMr, genDescHi] = await Promise.all([
    descEn ? Promise.resolve(descEn) : primaryDesc ? translateText(primaryDesc, "en", sourceLang) : Promise.resolve(""),
    descMr ? Promise.resolve(descMr) : primaryDesc ? translateText(primaryDesc, "mr", sourceLang) : Promise.resolve(""),
    descHi ? Promise.resolve(descHi) : primaryDesc ? translateText(primaryDesc, "hi", sourceLang) : Promise.resolve(""),
  ]);

  titleEn = genTitleEn || primaryTitle;
  titleMr = genTitleMr || primaryTitle;
  titleHi = genTitleHi || primaryTitle;
  descEn = genDescEn || primaryDesc;
  descMr = genDescMr || primaryDesc;
  descHi = genDescHi || primaryDesc;

  // Canonical title/desc defaults to English if present, else primary
  const canonicalTitle = titleEn || primaryTitle;
  const canonicalDesc = descEn || primaryDesc || null;

  return {
    titleEn,
    descriptionEn: descEn || null,
    titleMr,
    descriptionMr: descMr || null,
    titleHi,
    descriptionHi: descHi || null,
    title: canonicalTitle,
    description: canonicalDesc,
  };
}

