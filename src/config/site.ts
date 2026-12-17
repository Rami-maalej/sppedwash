export const siteConfig = {
  name: "SpeedWash",
  description: "Service de lavage automobile premium en Tunisie",
  address: "Sfax, Tunisie",
  googleMapsUrl: "https://www.google.com/maps/place/Speed+wash/@38.3207675,30.0117575,5z/data=!4m10!1m2!2m1!1sspeed+wash+!3m6!1s0x1301d500765cbcc9:0x76b48fec4c47570b!8m2!3d34.7808!4d10.708136!15sCgpzcGVlZCB3YXNokgELZ2FzX3N0YXRpb27gAQA!16s%2Fg%2F11y_xh6gmq?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D",
  hours: "09:00 - 19:00",
  phone: "+21626337185",
  timezone: "Africa/Tunis",
  currency: "TND",
  locales: ["fr", "ar"] as const,
  defaultLocale: "fr" as const,
  services: [
    { id: "exterior", priceTnd: 30 },
    { id: "interior", priceTnd: 35 },
    { id: "complete", priceTnd: 60 },
    { id: "detailing", priceTnd: 150 },
  ],
  gallery: [
    // Add downloaded Google Maps photos here, e.g. "/images/gallery/1.jpg"
  ] as string[],
} as const;

export type Locale = (typeof siteConfig.locales)[number];
export type Service = (typeof siteConfig.services)[number];
