export const siteConfig = {
  name: "SpeedWash",
  description: "Service de lavage automobile premium en Tunisie",
  address: "Sfax, Tunisie",
  googleMapsUrl:
    "https://www.google.com/maps/place/Speed+wash/@34.7808,10.708136,15z/data=!4m6!3m5!1s0x1301d500765cbcc9:0x76b48fec4c47570b!8m2!3d34.7808!4d10.708136!16s%2Fg%2F11y_xh6gmq?entry=ttu",
  mapEmbedUrl: "https://www.google.com/maps?q=34.7808,10.708136&z=15&output=embed",
  coordinates: { lat: 34.7808, lng: 10.708136 },
  hours: "08:00 - 18:00",
  phone: "+21626337185",
  whatsapp: "21626337185",
  timezone: "Africa/Tunis",
  currency: "TND",
  locales: ["fr", "ar"] as const,
  defaultLocale: "fr" as const,
  openingHours: {
    monday: { open: "08:00", close: "18:00" },
    tuesday: { open: "08:00", close: "18:00" },
    wednesday: { open: "08:00", close: "18:00" },
    thursday: { open: "08:00", close: "18:00" },
    friday: { open: "08:00", close: "18:00" },
    saturday: { open: "08:00", close: "16:00" },
    sunday: null,
  },
  closedDays: ["sunday"],
  services: [
    { id: "exterior", priceTnd: 30, durationMin: 30 },
    { id: "interior", priceTnd: 35, durationMin: 30 },
    { id: "complete", priceTnd: 60, durationMin: 60 },
    { id: "detailing", priceTnd: 150, durationMin: 180 },
  ],
  gallery: [
    // Add downloaded Google Maps photos here, e.g. "/images/gallery/1.jpg"
  ] as string[],
  media: {
    hero: null as string | null,
    beforeAfter: {
      before: null as string | null,
      after: null as string | null,
    },
  },
} as const;

export type Locale = (typeof siteConfig.locales)[number];
export type Service = (typeof siteConfig.services)[number];
