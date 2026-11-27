// Shared setup + small helpers. You shouldn't need to edit this file.
import { CONFIG } from "./config.js?v=6";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export { CONFIG };
export const app = initializeApp(CONFIG.firebase);
export const auth = getAuth(app);
export const db = getFirestore(app);

export {
  signInAnonymously, signInWithEmailAndPassword, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
export {
  doc, collection, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, onSnapshot,
  query, orderBy, limit, serverTimestamp, increment, arrayUnion
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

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
