export type SmsLocale = "fr" | "ar";

export type SmsTemplateInput = {
  verificationCode: { code: string };
  bookingConfirmed: { date: string; time: string };
  carReady: { shopName?: string };
  freeWashEarned: { shopName?: string };
};

export type SmsTemplateType = keyof SmsTemplateInput;

const TEMPLATES: {
  [K in SmsTemplateType]: { fr: (input: SmsTemplateInput[K]) => string; ar: (input: SmsTemplateInput[K]) => string };
} = {
  verificationCode: {
    fr: ({ code }) => `SpeedWash: votre code est ${code}. Valable 10 min.`,
    ar: ({ code }) => `سبيد واش: رمزك ${code}. صالح 10 د.`,
  },
  bookingConfirmed: {
    fr: ({ date, time }) => `SpeedWash: RDV confirme ${date} ${time}. A bientot.`,
    ar: ({ date, time }) => `سبيد واش: تم حجز موعد ${date} ${time}.`,
  },
  carReady: {
    fr: () => `SpeedWash: votre voiture est prete. Merci!`,
    ar: () => `سبيد واش: سيارتك جاهزة. شكرا!`,
  },
  freeWashEarned: {
    fr: () => `SpeedWash: bravo! Votre prochain lavage est offert.`,
    ar: () => `سبيد واش: مبروك! الغسلة القادمة مجانية.`,
  },
};

export function renderSmsTemplate<K extends SmsTemplateType>(
  type: K,
  locale: SmsLocale,
  input: SmsTemplateInput[K],
): string {
  return TEMPLATES[type][locale](input);
}

export function getSmsTemplatePreview(locale: SmsLocale): Record<SmsTemplateType, string> {
  return {
    verificationCode: renderSmsTemplate("verificationCode", locale, { code: "123456" }),
    bookingConfirmed: renderSmsTemplate("bookingConfirmed", locale, { date: "15/06", time: "10:00" }),
    carReady: renderSmsTemplate("carReady", locale, {}),
    freeWashEarned: renderSmsTemplate("freeWashEarned", locale, {}),
  };
}
