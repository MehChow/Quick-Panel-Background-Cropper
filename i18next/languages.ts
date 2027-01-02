export const supportedLanguages = ["en", "zh", "es"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];
export type LanguagePreference = "system" | SupportedLanguage;

export const languageNativeLabels: Readonly<Record<SupportedLanguage, string>> =
  {
    en: "English",
    zh: "繁體中文",
    es: "Español",
  };

export function isSupportedLanguage(
  language: string | undefined,
): language is SupportedLanguage {
  return supportedLanguages.includes(language as SupportedLanguage);
}

export function normalizeLanguagePreference(
  value: string | null | undefined,
): LanguagePreference {
  if (value === "system") {
    return "system";
  }

  const normalized = value?.toLowerCase();
  if (isSupportedLanguage(normalized)) {
    return normalized;
  }

  return "system";
}
