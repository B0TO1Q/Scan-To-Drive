// Shared helpers used by both the Firebase and offline-demo versions. You shouldn't need to edit this file.
import { CONFIG } from "./config.js?v=22";
export { CONFIG };

// Plain-English reason when Firebase won't connect
export const NOT_SET_UP = JSON.stringify(CONFIG.firebase).includes("PASTE");
export function whyFailed(err) {
  if (NOT_SET_UP) return "Firebase isn't connected yet. Paste your Firebase keys into config.js (README step 1).";
  const code = (err && err.code) || "";
  if (code.includes("operation-not-allowed") || code.includes("admin-restricted")) return "Turn on Anonymous sign-in in Firebase: Authentication > Sign-in method (README step 2).";
  if (code.includes("unauthorized-domain")) return "Add this website's address in Firebase: Authentication > Settings > Authorized domains (README step 5).";
  if (code.includes("api-key") || code.includes("invalid-api-key")) return "The apiKey in config.js doesn't look right. Copy it again from Firebase.";
  if (code.includes("permission-denied")) return "Firebase blocked it. Paste firestore.rules into Firestore > Rules and click Publish (README step 3).";
  if (code.includes("network")) return "Couldn't reach Firebase. Check the internet and try again.";
  return "Couldn't connect (" + (code || "unknown error") + "). See README setup steps.";
}

// Escape text before putting it into HTML
export function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function money(n) {
  return "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
}

// Monthly payment estimate
export function payment(amount, months, apr = CONFIG.apr) {
  amount = Math.max(0, Number(amount) || 0);
  const r = apr / 100 / 12;
  if (!months) return 0;
  if (r === 0) return Math.round(amount / months);
  return Math.round((amount * r) / (1 - Math.pow(1 + r, -months)));
}

// Only allow real image data in <img src>
export function safeImg(src) {
  return typeof src === "string" && src.startsWith("data:image/") ? src : "";
}

// Shrink a phone photo so it fits in the free Firebase plan
export function compressImage(file, maxSide = 1000, quality = 0.6) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that photo")); };
    img.src = url;
  });
}

export function timeAgo(ms) {
  if (!ms) return "";
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  const h = Math.round(m / 60);
  return h < 24 ? h + " hr ago" : Math.round(h / 24) + " d ago";
}

export function clock(ms) {
  return new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

// Test drive stages (customer sees the matching message)
export const STAGES = ["Request received", "Keys pulled", "Pulled from its spot", "Gassed and warmed up", "Out front, ready"];
export const STAGE_MSG = [
  "Got it. Your salesperson is grabbing the keys.",
  "Keys are in hand.",
  "Your car is on its way up front.",
  "Gassed and warming up for you.",
  "It's out front. Head to the main door."
];

// Where the sun is over the store right now (altitude and compass direction, in degrees)
export function sunNow(date, lat, lon) {
  const r = Math.PI / 180, d = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const g = (357.529 + 0.98560028 * d) * r, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * r, e = (23.439 - 0.00000036 * d) * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const H = ((gmst * 15 + lon) * r) - ra, la = lat * r;
  const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(la) - Math.tan(dec) * Math.cos(la));
  return { alt: alt / r, az: ((az / r) + 180 + 360) % 360 };
}

// A faint wash of the current light for the top of the customer page
const WASH = [ // sun altitude -> [r, g, b, opacity]
  [-18, [44, 56, 92, 0.16]], [-6, [96, 92, 150, 0.16]], [-1, [214, 140, 120, 0.2]],
  [4, [244, 170, 100, 0.24]], [12, [240, 196, 140, 0.18]], [25, [160, 192, 224, 0.16]], [60, [150, 186, 222, 0.14]]
];
export function lightWash(date = new Date()) {
  const st = CONFIG.store || { lat: 41.585, lon: -73.093 };
  const { alt } = sunNow(date, st.lat, st.lon);
  let i = 0; while (i < WASH.length - 2 && alt > WASH[i + 1][0]) i++;
  const [a0, A] = WASH[i], [a1, B] = WASH[i + 1], t = Math.max(0, Math.min(1, (alt - a0) / (a1 - a0)));
  const c = A.map((v, k) => v + (B[k] - v) * t);
  return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${c[3].toFixed(3)})`;
}
export function greeting(date = new Date()) {
  const h = date.getHours();
  return h >= 4 && h < 12 ? "Good morning." : h >= 12 && h < 17 ? "Good afternoon." : "Good evening.";
}
