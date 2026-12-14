# Putting MushtaqTrack on the App Store

Everything the app needs is already in this repository. The Xcode project is
`ios-app/ios/App/App.xcodeproj`, and it builds as it is, with nothing to
install but Xcode. You do the parts that need your Apple account; the steps are
below in order.

---

## Part 1 – Clean the online data before launch (once)

The game's code now uses fresh leaderboards (board version `N`), so nobody sees
old times or ghosts. To remove the old records from the database as well:

1. Go to <https://console.firebase.google.com> and open the MushtaqTrack project.
2. **Firestore Database → Data.** For each of these collections, click the
   three dots next to its name → **Delete collection**, type the name and confirm:
   - `times` (all leaderboard times and ghosts)
   - `players` (names)
   - `community` (shared tracks; skip this one if you want to keep them)
   - `reports` (if it exists)
3. **Realtime Database → Data.** Hover over `rooms` → click the **trash bin** →
   confirm. This clears old race rooms, City presence and chat.
4. (Optional) **Authentication → Users**: delete the old anonymous users. Players
   just get a new id the next time they play.

## Part 2 – Make yourself the owner (once)

This lets you read player reports and remove things that break the rules.

1. Open <https://rauf-mushtaq.github.io/mushtaqtrack/> in the browser you'll use
   to look after the game, and pick a name.
2. Firebase console → **Authentication → Users** → copy the **User UID** of the
   newest user.
3. In `online-config.js`, set `ownerUid: '<that UID>'` (both places).
4. In `firestore.rules`, replace `PASTE_YOUR_PLAYER_ID_HERE` with the same UID.
   Then paste the whole file into **Firestore Database → Rules** and click
   **Publish**. (The new rules also allow players to send reports, so this step
   is needed before release.)
5. Commit and push. Or just tell Claude the UID and it will do steps 3–4 in the repo.

## Part 3 – Run the app from Xcode

1. On your Mac, install **Xcode** from the Mac App Store and open it once.
2. **Xcode → Settings → Accounts → +** → Apple ID → sign in with your developer
   account.
3. In Terminal:
   ```
   git clone https://github.com/rauf-mushtaq/mushtaqtrack.git
   open mushtaqtrack/ios-app/ios/App/App.xcodeproj
   ```
4. In Xcode, click **App** at the top of the left sidebar → target **App** →
   **Signing & Capabilities**:
   - tick **Automatically manage signing**;
   - **Team**: choose your developer team;
   - **Bundle Identifier**: `io.github.raufmushtaq.mushtaqtrack`. If Xcode says
     it is taken, change it to something unique, such as
     `uk.co.yourname.mushtaqtrack`.
5. Pick a simulator (for example iPhone 16) or your own iPhone/iPad from the bar at
   the top and press **▶ Run**. For a real device, the first time: on the phone go to
   **Settings → Privacy & Security → Developer Mode → On**.
6. Play a race, open the City, try the online leaderboard and check that ↺ and
   the touch buttons work.

## Part 4 – Create the app in App Store Connect

1. <https://appstoreconnect.apple.com> → **Apps → + → New App**.
   - Platform: **iOS**
   - Name: **MushtaqTrack** (if it's taken, try "MushtaqTrack Racing")
   - Primary language: English (UK)
   - Bundle ID: the one from Part 3 (it appears in the list after step 3.4;
     otherwise register it at developer.apple.com → Identifiers)
   - SKU: `mushtaqtrack-1`
   - User access: Full access

## Part 5 – Upload a build

1. In Xcode, choose **Any iOS Device (arm64)** as the destination.
2. **Product → Archive**. When the Organizer opens: **Distribute App → App Store
   Connect → Distribute** (keep the default options).
3. After 10–30 minutes the build appears in App Store Connect under **TestFlight**.
   If it asks about encryption, the answer is already in the app (no
   non-exempt encryption).
4. Optional but recommended: add yourself as an internal tester in TestFlight,
   install the **TestFlight** app on your iPhone and play it for a day.

## Part 6 – Fill in the listing

App Store Connect → your app → **iOS App 1.0 Prepare for Submission**.

**Screenshots.** Drag in the files from `app-store/screenshots/`:
- iPhone 6.9" display: the eight `iphone-*.jpg` files (2868 × 1320)
- iPad 13" display: the eight `ipad-*.jpg` files (2752 × 2064)

**Promotional text** (can be changed any time):
> Brand-new leaderboards for launch – set the first times on every track!

**Description:**
> MushtaqTrack is a fast, low-poly stunt racer. Throw your car through loops,
> giant jumps, banked turns and wall rides, then race your own ghost to shave off
> every hundredth of a second.
>
> • Dozens of hand-built tracks, from short sprints to huge loops
> • Race the clock and your best ghost, and climb the online leaderboards
> • Drive around an open City with other players and chat
> • Build your own tracks in the editor and share them with everyone
> • Unlock and paint cars in the Garage
> • Night tracks, drifting, checkpoints and instant restarts
> • Touch controls for iPhone and iPad, or plug in a controller or keyboard
>
> No ads. No tracking. (From 1.1: optional Pro cars to buy.)

**Keywords** (100 characters max):
> racing,stunt,car,loop,track,time trial,ghost,drift,editor,racer,arcade,low poly,speedrun

**Support URL:** `https://rauf-mushtaq.github.io/mushtaqtrack/support.html`
**Marketing URL:** `https://rauf-mushtaq.github.io/mushtaqtrack/` (optional)
**Copyright:** `2026 Rauf Mushtaq`
**Version:** 1.0 – under **Build**, click **+** and pick the uploaded build.

**App information** (left sidebar):
- Subtitle: `Stunt racing with loops & jumps`
- Category: **Games**, subcategories **Racing** and **Arcade**
- Content rights: "No, it does not contain, show, or access third-party
  content" is wrong, because players share tracks and chat. Choose **Yes** and
  confirm that you have the rights or licences (the music and fonts are
  licensed; see `THIRD-PARTY.txt` in the app).

**Age rating** (questionnaire):
- Cartoon or fantasy violence: None
- Every other content question: None
- **User-generated content: Yes** (chat, names, shared tracks)
- Messaging and chat: Yes
- Unrestricted web access: No · Gambling: No · Contests: No
- Expect **12+** or **13+**.

**App Privacy** → Privacy Policy URL:
`https://rauf-mushtaq.github.io/mushtaqtrack/privacy.html`. Then **Get Started**:
- "Do you collect data?" → **Yes**
- **Identifiers → User ID** (the anonymous player id): App Functionality; *not*
  linked to identity; *not* used for tracking.
- **User Content → Other User Content** (name, chat, shared tracks): App
  Functionality; not linked to identity; not used for tracking.
- **Usage Data → Product Interaction** is not collected. Choose **Other Data → Other
  Data Types** (race times and ghosts): App Functionality; not linked; not
  tracking.
- Nothing else (no contact info, location, purchases, diagnostics or ads).

**Pricing and Availability:** Free; all countries (or the ones you want).

## Part 7 – Notes for the reviewer, then submit

Under **App Review Information**: your name, phone and email; **Sign-in
required: No**. In **Notes**, paste:

> No account is needed; online features use an anonymous player id.
> Players can report or block any other player by tapping their name (on
> leaderboards, shared tracks, race rooms and City chat). Chat and names
> are filtered for offensive words. Reports are reviewed within 24 hours, and
> Settings → "Delete" removes the player's online data.
> The garage contains one car reserved for the developer, which is unlocked with
> the developer's password. It is not a hidden game feature, and players can't
> buy it.

Then click **Add for Review → Submit to App Review**. A review usually takes
1–3 days. If Apple asks a question, it appears in App Store Connect; reply there.

## After launch

- **Reports:** Firebase console → Firestore → `reports/<player id>/sent`. Check at
  least once a day (Apple expects action within 24 hours). Remove what breaks the
  rules, and add the player id to the blocked-player list if needed.
- **Updates:** change the game here as usual, then rebuild the app's copy of the
  game:
  ```
  cd ios-app && npm install && npm run build
  ```
  (Claude can do this and push it.) On the Mac: `git pull`, increase **Build**
  (and **Version** for bigger changes) under target App → General, then repeat
  Parts 5–7. You only need to fill in "What's New" again.

## Update 1.1 — Pro cars (in-app purchases)

Monetization → In-App Purchases → **+** → **Non-Consumable**, once per car. Price **£0.99**.
Review screenshot: the matching picture in `app-store/pro-cars/`.

| Reference name | Product ID | Screenshot |
|---|---|---|
| Sunstreak | `mushtaqtrack.car.jet` | pro-jet.jpg |
| Lumen X | `mushtaqtrack.car.aurora` | pro-aurora.jpg |
| Nightshade | `mushtaqtrack.car.shade` | pro-shade.jpg |
| Aurum | `mushtaqtrack.car.aurum` | pro-aurum.jpg |
| Vortex | `mushtaqtrack.car.vortex` | pro-vortex.jpg |
| Vaporline | `mushtaqtrack.car.retro` | pro-retro.jpg |
| Dune Raider | `mushtaqtrack.car.raider` | pro-raider.jpg |
| Ice Comet | `mushtaqtrack.car.comet` | pro-comet.jpg |
| Rocket Kart | `mushtaqtrack.car.rocket` | pro-rocket.jpg |
| Silver Agent | `mushtaqtrack.car.agent` | pro-agent.jpg |

The Product ID must match exactly. In the 1.1 description, replace "No in-app
purchases" with "Optional Pro cars to buy", and add the purchases to the version
before submitting. Purchases only work once the Paid Apps Agreement is Active.

**What's New in 1.1** (paste into the version's "What's New" box):

> • 10 Pro cars, £0.99 each, with their own Pro leaderboards.
> • 10 Pro tracks, built for Pro-car speed: long straights, fast sweepers, banks, loops and a super boost leap. Only a Pro car can race them.
> • Easier handling at high speed: fast cars hold their line through corners and quick direction changes.
> • Kerbs are now ramps you can drive over.
