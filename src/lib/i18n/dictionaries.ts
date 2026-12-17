import "server-only";
import type { Locale } from "@/config/site";

const dictionaries = {
  fr: () => import("./dictionaries/fr.json").then((module) => module.default),
  ar: () => import("./dictionaries/ar.json").then((module) => module.default),
};

export type Dictionary = Awaited<ReturnType<typeof getDictionary>>;

export const hasLocale = (locale: string): locale is Locale =>
  locale === "fr" || locale === "ar";

export const getDictionary = async (locale: Locale) => dictionaries[locale]();
