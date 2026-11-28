# Scan to Drive

A QR code on every car. Customers scan it to see the car, pick a payment, send trade photos, get their paperwork ready and request a test drive. Everything shows up live on the **Floor Console** for sales, the used car manager and F&I.

There's no build step, no server and no code to compile. The backend is Firebase on its free plan.

| File | What it is |
|---|---|
| `config.js` | **The only file you edit.** Dealer name, APR for estimates, credit app link, Firebase settings |
| `car.html` | Customer page. Opens from the QR code, or customers type a stock number |
| `console.html` | Staff console: Live, Test drives, Cars & QR codes |
| `firestore.rules` | Security rules you paste into Firebase |
| `firebase.js`, `helpers.js`, `style.css` | Shared code and colors |
| `demo.js` | Demo mode: sample cars + pretend shoppers |
| `local.js` | Offline demo (works without Firebase, one device) |
| `index.html` | The site's home page opens the "type your stock number" box |

---

## One-time setup (about 20 minutes)

### 1. Create the Firebase project
1. Go to **console.firebase.google.com** and click **Create a project**. Name it something like `shakers-scan-to-drive`. You can skip Google Analytics.
2. On the project home page, click the **Web** icon `</>`, name the app, and click **Register**.
3. Copy the `apiKey`, `authDomain`, `projectId` and `appId` it shows into the `firebase:` section of `config.js`.

> **Right now the console is in OPEN MODE:** no staff sign-in. Anyone with the console link types a name (or leaves it blank) and gets in. In step 2 you only need **Anonymous**, and you can skip step 4. Before real customers use it, lock it: set `requireSignIn: true` in `config.js` **and** `openMode()` to `false` in `firestore.rules` (then re-publish the rules), and do steps 2 and 4 fully.

### 2. Turn on sign-in
**Build → Authentication → Get started → Sign-in method**, then enable:
- **Anonymous** (customers, so they never have to make an account)
- **Email/Password** (staff)

Then go to the **Users** tab → **Add user** and add each staff member's email and a password.

### 3. Create the database and lock it down
1. **Build → Firestore Database → Create database** (production mode, nearest US region).
2. Open the **Rules** tab, delete what's there, paste the whole `firestore.rules` file and click **Publish**.

### 4. Put staff on the staff list
In Firestore → **Start collection** → name it `staff`. Add one document per person:
- **Document ID:** their email, **all lowercase**
- Field `name` (string), for example `George`
- Field `role` (string), for example `Sales`, `Used Car Manager`, `F&I`, `Manager`

Only people on this list can open the console.

### 5. Put it online (GitHub Pages)
1. Create a new GitHub repo, for example `Scan-to-Drive`, and upload all these files.
2. In the repo, go to **Settings → Pages**, set Source to **Deploy from branch** and branch to `main` / root, then **Save**.
3. Your site is at `https://<your-username>.github.io/Scan-to-Drive/`. That address is the customer page with the stock number box. Staff use `.../Scan-to-Drive/console.html` (bookmark it).
4. Back in Firebase, go to **Authentication → Settings → Authorized domains → Add domain** and enter `<your-username>.github.io`.

### 6. Add the credit app link and phone number
Put the store's existing credit application link in `creditAppUrl` and the sales line in `dealerPhone` in `config.js`. Set `dealerPhone` to `""` to hide the Call button.

---

## Everyday use

**Adding cars:** Console → **Cars & QR codes** → fill in the form → **Save car**. Warranty fills itself in from the year (2020 and newer is dealer warranty, older is As Is). You can change it per car. Add the website photo you already shot.

**Lots of cars at once:** in the Cars tab, use **Paste cars**. One line per car: `Stock, Year, Make, Model, Color, Miles, Price, New/Used`. Leave a spot blank if you don't know it. Cars with no price show "Price: ask us" to customers instead of a payment. Cars marked **New** show "New · factory warranty" and no Buyers Guide badge.

**QR stickers:** click **QR** on a car (or **Print all QR stickers**) and print. Stick each one next to the Buyers Guide, **never over it**.

**Sticker designs:** pick one in **Cars & QR codes → Sticker design**, then tap **Print all** or **Print QR** on one car. The console remembers your pick.
- **Scan this to drive this car now** (3.5 x 5): the code opens that car's test drive screen directly.
- **Big window card** (5 x 7): "Like this one?" with 3 simple steps.
- **Midnight**: dark, quiet, made for the Lincoln side.
- **Classic** and **Mini** (2", for a window corner; it also opens the test drive screen).
Change the wording or add your own design in `qr-templates.js`.

**No QR? No problem.** Every sticker also prints the website address and a big stock number. Customers who don't use QR codes go to the address, type the stock number, and get the same page. There's also a "Look at a different car" link at the bottom of every car page.

**When a customer scans:**
| Customer does | Who handles it on the console |
|---|---|
| Scans, sees the car and payment | **Live** tab: a new card pops up |
| — | **Sales:** tap *Claim this shopper*. The customer sees your name |
| Sends 4 trade photos + miles | **Used car manager:** *Show trade photos* → type a number → *Send offer* |
| Applies the offer to the payment | Payment updates on the card |
| Checks off license and insurance, opens the credit app | Checklist fills in |
| Taps *I want to drive it* | **Test drives** tab beeps. **Their sales rep** gets the car and taps *Done: …* for each step. The customer's phone updates live. If nobody has claimed the shopper yet, any rep can tap *I'll take this one* |
| Asks a question in chat | Whoever's free replies from their card on the **Live** tab |
| Walks in | Open their card and work the deal |

**Questions and live chat:** every customer screen has an **Ask a question** button and a **Call us** button at the bottom. Questions show up on that shopper's card in the **Live** tab with a red *NEW · needs a reply* tag and a beep. Type a reply and press Enter. The customer sees it instantly with your name, and their chat button gets a red dot if the chat is closed.

When they buy or leave, tap **Close**. Cards also drop off on their own after 24 hours without activity.

Tips:
- Sales reps keep the console open on their phones. Your own test drives are outlined in blue and listed first. Put the **Live** tab on a showroom screen.
- **Hide** a car when it's sold. Its QR then says "stop inside".
- Check the **Scans vs. Drives** columns: lots of scans and no drives usually means a price or photo problem.

---

## After any update to firestore.rules
Copy the whole `firestore.rules` file into Firebase → **Firestore Database → Rules** and tap **Publish**. The site won't pick up rule changes until you do.

## Demo mode (for showing it off)

**Demo mode switch:** in the console, tap **Demo mode: Off** (top right) to turn it on. It adds 4 sample cars (stock D101–D104, with drawn placeholder photos) and starts **pretend shoppers** who scan, change their payment, send trade photos, ask questions in chat, get paperwork ready and request test drives, about one step every 10 seconds, with a new shopper every 2 minutes. Everything it makes is tagged **DEMO**. Claim them, send offers, reply to chats and run their test drives like they're real.
- The pretend shoppers only keep coming while the console that turned demo on stays open.
- Tap **Demo mode: On**, then confirm, to turn it off. It removes every DEMO car, shopper and photo and leaves real ones alone.
- You can also scan a demo car's QR with your own phone and play the customer at the same time.

**Offline demo (no internet / no Firebase):** add `?demo=1` to either link, for example `.../console.html?demo=1` or `.../car.html?c=D101&demo=1`. It also switches on by itself if Firebase can't be reached. A yellow bar says *Offline demo*. Everything is saved only in that browser, but the console and customer page **in two tabs of the same browser** still update each other live. Demo mode turns on automatically the first time.

To change the sample cars or the questions the pretend shoppers ask, edit the lists at the top of `demo.js`.

## Lock it for real customers (about 5 minutes)
Right now the console is in **open mode**: anyone with the console link can use it. That's fine for testing and the GM demo, but before real customers scan cars, lock it so only staff can see shoppers and chats. The easiest way is one shared staff passcode:
1. Firebase → **Security → Authentication → Sign-in method** → turn on **Email/Password**.
2. **Users → Add user**: email `staff@shakers-floor.app` (any made-up address works), password = the staff passcode (8+ characters).
3. Firebase → **Firestore → Data** → collection `staff` → add a document whose ID is that email (lowercase) with a field `name` = `Staff`.
4. In `config.js`: `requireSignIn: true` and `staffEmail: "staff@shakers-floor.app"`.
5. In `firestore.rules`: change `openMode() { return true; }` to `false`, then paste the whole file into **Firestore → Rules → Publish**.

Staff then type their name and the passcode once per device. To change the passcode later, change that user's password in Firebase.

## Built to stay safe
- **No credit data, license photos or insurance photos are collected.** Customers only confirm they have them, and credit goes to the store's own secure application. That keeps this tool out of most of the FTC Safeguards Rule's scope. Still have management or IT sign off before going live.
- Customers can only see their own session. They can't change offers, claims or test drive steps (enforced in `firestore.rules`).
- Payments are always labeled "estimate, not an offer of credit." Trade offers say "subject to an in-person look."
- Nothing is signed on the phone. The deal closes at the desk.

## Linked to the Lot Map
The Lot Map (`Shakers-Lot` repo, same GitHub account) uses this same Firebase project.
- Every scanned car **lights up on the map** (yellow while someone's looking, blue when they ask to drive it).
- The **Live** cards and **Test drives** tickets show where the car is parked, with a **Show on lot map** link.
- `lotId` and `lotMapUrl` in `config.js` point at the map. A second lot later gets its own `lotId`.
- **After updating, re-publish `firestore.rules`** (it now has a `lots` section). Until you do, the map says "Blocked · publish the new Firebase rules".

## Later (not in this version)
- Pull inventory and prices from **vAuto** instead of typing them in
- Push finished leads into **VinSolutions**

## Console window light
The console background is a soft, blurred view out the showroom glass. The sky follows the **real sun over the store**: dawn, daylight, golden hour, sunset, blue hour and night, updated every minute. Tap **Light** in the top bar to switch between **Live**, **Golden hour** (always) and **Plain** (solid dark). The setting is remembered on each device.
- `store` in `config.js` holds the store's location and which way the big windows face (`windowFacing`: 0 north, 90 east, 180 south, 270 west). If the sunset glow sits on the wrong side, change `windowFacing`.

## Changing things
- **After editing any file, phones may show the old version for up to 10 minutes** (GitHub caching). If you change the code (not just `config.js`), bump the `?v=` number in the `./firebase.js?v=` and `./config.js?v=` lines in `car.html`, `console.html` and `firebase.js` so everyone gets the new files right away.
- **Colors:** the top of `style.css`
- **Payment choices, APR, drive times, dealer name:** `config.js`
- **Test drive steps:** `STAGES` and `STAGE_MSG` at the bottom of `firebase.js`
