import QRCode from "qrcode";
import { mkdir } from "node:fs/promises";

const base = (process.argv[2] || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
const url = `${base}/scan`;

await mkdir("public", { recursive: true });
await QRCode.toFile("public/qr-shop.png", url, {
  width: 1024,
  margin: 2,
  color: { dark: "#000000", light: "#ffffff" },
});
console.log(`QR code written to public/qr-shop.png -> ${url}`);
