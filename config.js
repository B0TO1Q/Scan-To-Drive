// ============================================================
//  SCAN TO DRIVE — SETTINGS
//  This is the only file you need to edit.
// ============================================================

export const CONFIG = {
  // Shown at the top of every page
  dealerName: "Shaker's Family Ford",

  // Used ONLY for the payment estimate on the customer page.
  // It is always labeled "estimate, not an offer of credit".
  apr: 6.9,

  // Payment choices the customer can tap
  terms: [48, 60, 72],
  downs: [0, 2000, 4000, 6000],

  // Link to the store's EXISTING secure credit application.
  // Scan to Drive never collects or stores credit information.
  creditAppUrl: "https://PASTE-YOUR-CREDIT-APP-LINK-HERE",

  // "Call us" button on every customer screen. Leave "" to hide it.
  dealerPhone: "+1-860-000-0000",

  // Test drive time choices
  driveTimes: ["Right now, I'm on the lot", "In 30 minutes", "Tomorrow morning"],

  // Lot Map link-up. lotId must match LOT_ID in the Lot Map page (Shakers-Lot/index.html).
  // When a second lot gets its own map, it gets its own lotId.
  lotId: "ford",
  lotMapUrl: "../Shakers-Lot/",

  // Console "window light": where the store is and which way the big showroom
  // windows face (degrees: 0 = north, 90 = east, 180 = south, 270 = west).
  // Change windowFacing if the sunset glow shows up on the wrong side.
  store: { lat: 41.585, lon: -73.093, windowFacing: 200 },

  // Store warranty rule: this model year and newer = dealer warranty,
  // older = As Is. (Pre-fills the "Add car" form; you can change it per car.)
  warrantyFromYear: 2020,

  // Staff sign-in for the console.
  //   false = anyone with the console link gets in (just type a name, or leave it blank).
  //   true  = only staff with an email + password on the staff list (README step 4).
  // If you change this, also change openMode() at the top of firestore.rules to match.
  requireSignIn: false,

  // Optional: one shared staff login. Make one user in Firebase (Authentication > Users),
  // e.g. staff@shakers-floor.app, put that email here, and staff just type its password
  // as a "passcode". Leave "" to have each person sign in with their own email.
  staffEmail: "",

  // Paste your Firebase web app settings here (README step 1).
  // These are safe to be public; the security comes from firestore.rules.
  firebase: {
    apiKey: "AIzaSyCb73wfw5vyyZAUrzg3rDKYOTiSdOK85RE",
    authDomain: "scantodrive-a3a55.firebaseapp.com",
    projectId: "scantodrive-a3a55",
    appId: "1:556964608884:web:fb6e2789f6d9db76a80a21"
  }
};
