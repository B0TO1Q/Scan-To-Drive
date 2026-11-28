// DEMO MODE: sample cars + pretend shoppers that scan, chat, send trades and ask to drive,
// so the console looks busy when you show it off. Everything it makes is tagged demo: true
// and is removed when you turn Demo mode off. You can change the cars and questions below.

export const DEMO_CARS = [
  { stock: "D101", year: 2021, make: "Ford", model: "Explorer", trim: "XLT", miles: 38400, price: 31995, color: "#4b5563" },
  { stock: "D102", year: 2022, make: "Ford", model: "F-150", trim: "Lariat", miles: 27150, price: 42995, color: "#2b2f35" },
  { stock: "D103", year: 2020, make: "Ford", model: "Escape", trim: "SE", miles: 44900, price: 19995, color: "#56635a" },
  { stock: "D104", year: 2018, make: "Ford", model: "Fusion", trim: "SE", miles: 71200, price: 13495, color: "#6b5d52" }
];

const QUESTIONS = [
  "Does it have heated seats?",
  "Can I do $3,000 down and keep it under $450 a month?",
  "Is the price negotiable?",
  "How many keys come with it?",
  "Has it been in any accidents?",
  "Do you take trades with a loan still on them?"
];
const MILES = ["Under 50k", "50–100k", "100–150k", "150k+"];

// Simple drawn placeholder photo (no real photos needed)
function drawPhoto(title, sub, color, w = 800, h = 600) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, color); grad.addColorStop(1, "#0f1419");
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,255,255,.12)";
  g.beginPath(); g.roundRect(w * .14, h * .48, w * .72, h * .2, 40); g.fill();
  g.beginPath(); g.roundRect(w * .28, h * .34, w * .42, h * .18, 40); g.fill();
  g.fillStyle = "rgba(255,255,255,.22)";
  [[.3, .7], [.7, .7]].forEach(([x, y]) => { g.beginPath(); g.arc(w * x, h * y, h * .08, 0, 7); g.fill(); });
  g.fillStyle = "#fff"; g.textAlign = "center";
  g.font = "700 " + Math.round(h * .08) + "px system-ui, sans-serif"; g.fillText(title, w / 2, h * .17);
  g.font = "600 " + Math.round(h * .045) + "px system-ui, sans-serif"; g.fillStyle = "rgba(255,255,255,.75)"; g.fillText(sub, w / 2, h * .25);
  return c.toDataURL("image/jpeg", 0.6);
}

export async function seedDemo(api) {
  for (const c of DEMO_CARS) {
    const { color, ...car } = c;
    await api.setDoc(api.doc(api.db, "cars", c.stock), {
      ...car, warranty: car.year >= (api.CONFIG.warrantyFromYear || 2020) ? "Dealer warranty" : "As Is",
      spot: "Demo row", hidden: false, demo: true, scans: 0, drives: 0, updatedAt: Date.now(), hasPhoto: true
    }, { merge: true });
    await api.setDoc(api.doc(api.db, "carPhotos", c.stock), { data: drawPhoto([car.year, car.model].join(" "), "DEMO PHOTO", color), at: Date.now() });
  }
}

export async function clearDemo(api) {
  const sess = await api.getDocs(api.collection(api.db, "sessions"));
  for (const d of sess.docs) {
    if (!d.data().demo) continue;
    const photos = await api.getDocs(api.collection(api.db, "sessions", d.id, "photos")).catch(() => ({ docs: [] }));
    for (const p of photos.docs) await api.deleteDoc(api.doc(api.db, "sessions", d.id, "photos", p.id)).catch(() => {});
    await api.deleteDoc(api.doc(api.db, "sessions", d.id)).catch(() => {});
  }
  const cars = await api.getDocs(api.collection(api.db, "cars"));
  for (const d of cars.docs) if (d.data().demo) {
    await api.deleteDoc(api.doc(api.db, "carPhotos", d.id)).catch(() => {});
    await api.deleteDoc(api.doc(api.db, "cars", d.id)).catch(() => {});
  }
}

// Pretend shoppers. Runs only while the console that turned Demo mode on stays open.
export function startSim(api) {
  const timers = [];
  let stopped = false;
  const later = (sec, fn) => timers.push(setTimeout(() => { if (!stopped) fn().catch((e) => console.warn("demo step", e)); }, sec * 1000));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  let n = 0;

  function shopper(startIn, car, question, fullVisit) {
    let sid = null;
    const ref = () => api.doc(api.db, "sessions", sid);
    const save = (fields, text) => api.updateDoc(ref(), {
      ...fields, updatedAt: api.serverTimestamp(),
      ...(text ? { log: api.arrayUnion({ t: Date.now(), text }) } : {})
    });
    later(startIn, async () => {
      const r = await api.addDoc(api.collection(api.db, "sessions"), {
        uid: api.auth.currentUser.uid, demo: true, stock: car.stock,
        carTitle: [car.year, car.make, car.model, car.trim].join(" "), price: car.price, status: "open",
        createdAt: api.serverTimestamp(), updatedAt: api.serverTimestamp(),
        term: 60, down: 2000, payment: api.payment(car.price - 2000, 60),
        claimedBy: null, claimedName: null, offer: null, offerApplied: false,
        tradeStatus: "none", tradeMiles: null, photoCount: 0,
        docs: { license: false, insurance: false, credit: false },
        driveRequested: false, driveWhen: null, driveStage: 0,
        log: [{ t: Date.now(), text: "Scanned the window QR (demo shopper)" }]
      });
      sid = r.id;
      api.updateDoc(api.doc(api.db, "cars", car.stock), { scans: api.increment(1) }).catch(() => {});
    });
    later(startIn + 7, () => save({ term: 72, down: 3000, payment: api.payment(car.price - 3000, 72) }));
    later(startIn + 18, async () => {
      if (!fullVisit) return;
      for (const label of ["Front", "Rear", "Driver side", "Dash + miles"]) {
        await api.addDoc(api.collection(api.db, "sessions", sid, "photos"),
          { label, data: drawPhoto("Trade-in", label + " (demo)", "#4a5361", 480, 360), at: Date.now() });
      }
      const miles = pick(MILES);
      await save({ tradeStatus: "sent", tradeMiles: miles, photoCount: 4 }, "Trade sent: 4 photos, " + miles + " mi");
    });
    later(startIn + 28, () => save({
      chat: api.arrayUnion({ t: Date.now(), from: "customer", text: question }),
      lastMsgFrom: "customer", lastMsgAt: Date.now()
    }));
    later(startIn + 40, () => save({ "docs.license": true, "docs.insurance": true }, "Has license and insurance ready"));
    later(startIn + 50, () => fullVisit ? save({ "docs.credit": true }, "Started the credit app (store's secure system)") : Promise.resolve());
    later(startIn + 60, async () => {
      const when = pick(api.CONFIG.driveTimes || ["Right now"]);
      await save({ driveRequested: true, driveWhen: when, driveRequestedAt: Date.now() }, "DRIVE REQUEST: " + when);
      api.updateDoc(api.doc(api.db, "cars", car.stock), { drives: api.increment(1) }).catch(() => {});
    });
  }

  // First three shoppers, staggered
  shopper(1, DEMO_CARS[0], QUESTIONS[0], true);
  shopper(25, DEMO_CARS[2], QUESTIONS[1], true);
  shopper(55, DEMO_CARS[1], QUESTIONS[3], false);
  // Then a new shopper every 2 minutes
  const loop = setInterval(() => {
    if (stopped) return;
    n++;
    shopper(0, pick(DEMO_CARS), pick(QUESTIONS), n % 2 === 1);
  }, 120000);

  return () => { stopped = true; timers.forEach(clearTimeout); clearInterval(loop); };
}
