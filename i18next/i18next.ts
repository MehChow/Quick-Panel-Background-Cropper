import { getLocales } from "expo-localization";
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import {
  isSupportedLanguage,
  type LanguagePreference,
  type SupportedLanguage,
} from "./languages";
import { enLocale, esLocale, zhLocale } from "./resources";

export function resolveLanguage(
  languageCode: string | null | undefined,
): SupportedLanguage {
  const normalizedLanguageCode = languageCode?.toLowerCase();

  if (isSupportedLanguage(normalizedLanguageCode)) {
    return normalizedLanguageCode;
  }

  return "en";
}

export function getSystemLanguage(): SupportedLanguage {
  return resolveLanguage(getLocales()[0]?.languageCode);
}

export function resolvePreferredLanguage(
  preference: LanguagePreference,
  systemLanguageCode?: string | null,
): SupportedLanguage {
  if (preference !== "system") {
    return preference;
  }

  if (systemLanguageCode !== undefined) {
    return resolveLanguage(systemLanguageCode);
  }

  return getSystemLanguage();
}

export const lng = getSystemLanguage();

const i18n = createInstance();

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources: {
      en: enLocale,
      es: esLocale,
      zh: zhLocale,
    },
    lng,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
