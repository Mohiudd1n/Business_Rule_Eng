const MYMEMORY_API = "https://api.mymemory.translated.net/get";

interface TranslationCache {
  [key: string]: string;
}

const translationCache: TranslationCache = {};

function getCacheKey(text: string, from: string, to: string): string {
  return `${from}-${to}-${text}`;
}

export async function translateText(
  text: string,
  sourceLang: "en" | "ar",
  targetLang: "en" | "ar"
): Promise<string> {
  if (!text || text.trim() === "") return text;
  if (sourceLang === targetLang) return text;

  const cacheKey = getCacheKey(text, sourceLang, targetLang);
  
  if (translationCache[cacheKey]) {
    return translationCache[cacheKey];
  }

  try {
    const langPair = `${sourceLang}|${targetLang}`;
    const url = `${MYMEMORY_API}?q=${encodeURIComponent(text)}&langpair=${langPair}`;
    
    const response = await fetch(url);

    if (!response.ok) {
      console.warn(`Translation API returned ${response.status}`);
      return text;
    }

    const data = await response.json();
    
    if (data.responseStatus !== 200) {
      console.warn(`Translation API error:`, data.responseDetails);
      return text;
    }
    
    const translatedText = data.responseData?.translatedText || text;
    
    translationCache[cacheKey] = translatedText;
    
    return translatedText;
  } catch (error) {
    console.warn("Translation failed:", error);
    return text;
  }
}

export function clearTranslationCache(): void {
  Object.keys(translationCache).forEach(key => delete translationCache[key]);
}
