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
> Nothing in the game is hidden or locked behind a password or secret code. The 10 Pro
> cars are in-app purchases (Garage → tap a Pro car → Buy; "Restore purchases"
> is under the Pro cars). The Car Designer (Garage → Design your own car) opens
> after an ad the player chooses to watch. On the developer's own device only,
> there are moderation buttons (remove a leaderboard time or a shared track, and
> review Car of the Month entries).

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
(The website can also sell them by card through Stripe, see README.md. That's never in
the app: the code for it is only in `webshop.js`, which `tools/build_ios.py` leaves out
of the app, as Apple requires in-app purchase.)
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

**After the Guideline 5.6 rejection of 1.0.** Apple rejected 1.0 because one car was
unlocked with a developer password. That's gone from 1.1: there's no password, no
reserved name and nothing hidden. To send 1.1 instead of 1.0:
1. In App Store Connect, open the rejected **iOS App 1.0** and change its version
   number to **1.1** (an app that's never been released can rename its version).
2. Create the 10 purchases above, and on the version page, under **In-App
   Purchases and Subscriptions**, add all 10.
3. On the Mac: `git pull`; in Xcode (target App → General) check **Version** is 1.1
   and raise **Build** by one; **Product → Archive → Distribute App**.
4. When the build has processed, choose it on the version page, replace the
   reviewer **Notes** with the ones in Part 7, and **Add for Review**.
5. Reply to Apple's message in **App Review** (Resolution Center), for example:
   "Thank you for the review. The car that was unlocked with a developer password
   has been removed. Version 1.1 has no passwords, secret codes or hidden
   features: every car is earned by playing, made in the Car Designer, or one of
   the 10 Pro cars sold as in-app purchases. The developer's device only has moderation buttons for
   player content, described in the review notes."

**What's New in 1.1** (paste into the version's "What's New" box):

> • 10 Pro cars, £0.99 each, with their own Pro leaderboards.
> • 10 Pro tracks, built for Pro-car speed: long straights, fast sweepers, banks, loops and a super boost leap. Only a Pro car can race them.
> • Easier handling at high speed: fast cars hold their line through corners and quick direction changes.
> • Kerbs are now ramps you can drive over.

## Car Designer, Car of the Month and rewarded ads (AdMob)

The Car Designer opens after an ad. In the app that's a **rewarded ad** from
Google AdMob; until AdMob is set up (below), the app shows the game's own
one-minute ad instead, so everything works without it. Put this in whichever
version you send next (1.1 if it hasn't gone yet).

The ad code is in `ios-app/ios/App/App/AdsPlugin.swift`. It only switches on
once Google's SDK is in the project (step 4). It hasn't been compiled yet,
because that needs Xcode on your Mac: if Xcode shows an error in that file,
send Claude the error.

**1. Publish the new Firestore rules** (needed for Car of the Month). Firebase
console → **Firestore Database → Rules**, paste the whole of `firestore.rules`,
**Publish**.

**2. Create the AdMob app and ad unit.**
1. Go to <https://admob.google.com> and sign in with your Google account
   (accept the terms and fill in your country and time zone).
2. **Apps → Add app → iOS.** "Is the app listed on a supported app store?":
   choose **Yes** and search for MushtaqTrack if it's live, otherwise **No**
   (link it to the App Store listing later, under **App settings**). App name
   `MushtaqTrack` → **Add app**.
3. Copy the **App ID** (it looks like `ca-app-pub-1234567890123456~1234567890`).
4. **Ad units → Add ad unit → Rewarded.** Name it `Car Designer`. Reward:
   amount `1`, item `Designer`. Leave the rest → **Create ad unit**. Copy the
   **ad unit ID** (`ca-app-pub-1234567890123456/1234567890`).
5. **Privacy & messaging → European regulations (GDPR) → Create message.**
   Pick the MushtaqTrack app, your privacy policy URL
   (`https://rauf-mushtaq.github.io/mushtaqtrack/privacy.html`), and
   **Publish**. Players in the UK and EU then get Google's consent form before
   their first ad. Don't create an "IDFA explainer": the app doesn't ask to
   track.
6. **Payments**: add your name, address and bank details, or AdMob can't pay you.

**3. Get the latest code onto your Mac** (Terminal):
```
cd mushtaqtrack && git pull
cd ios-app && npm run build
open ios/App/App.xcodeproj
```

**4. Add Google's SDK in Xcode.**
1. **File → Add Package Dependencies…**
2. Paste `https://github.com/googleads/swift-package-manager-google-mobile-ads.git`
   in the search box. Dependency Rule: **Up to Next Major Version**, `12.0.0`.
   **Add Package**. Tick **GoogleMobileAds**, target **App** → **Add Package**.
3. Do the same for
   `https://github.com/googleads/swift-package-manager-google-user-messaging-platform.git`
   (rule: **Up to Next Major Version**, `3.0.0`), product **UserMessagingPlatform**,
   target **App**. That's the consent form.

**5. Test with Google's test ads first.** `App/App/Info.plist` already has
Google's test IDs in `GADApplicationIdentifier` and `MTRewardedAdUnit`, which
only ever show test ads. Run the app on your iPhone (▶), open the **Garage →
Design your own car → Watch the ad**. You should see Google's consent form (in
the UK), then an ad marked "Test Ad"; after it the designer opens. Closing the
ad before its reward opens nothing.

**6. Put in your own IDs before you archive.** In Xcode open
`App/App/Info.plist` and set:
- `GADApplicationIdentifier` → your **App ID** (from 2.3)
- `MTRewardedAdUnit` → your **ad unit ID** (from 2.4)

Don't tap your own live ads (Google can close the account for it). To keep
testing on your iPhone with real IDs, add it under AdMob → **Settings → Test
devices** first.

`SKAdNetworkItems` in Info.plist has Google's own entry. Google's page "Update
your Info.plist" has a longer list for other ad buyers; adding it is optional.

**7. App Store Connect.**
1. **App Privacy → Edit.** Answer that the app now collects data, and add
   (each: **not** linked to the user, **not** used for tracking, purpose
   **Third-Party Advertising**; for the Diagnostics ones also **Analytics**):
   - Location → **Coarse Location**
   - Identifiers → **Device ID**
   - Usage Data → **Product Interaction**, **Advertising Data**
   - Diagnostics → **Crash Data**, **Performance Data**, **Other Diagnostic Data**
   Google's page "Prepare for Apple's App Store data disclosure requirements"
   lists what the SDK collects, if you want to check. (The privacy policy at
   `privacy.html` already covers the ads.)
2. If the age rating questions ask about ads, answer **Yes**.
3. In the description, change "No ads. No tracking." to "No tracking. The
   only ads are ones you choose to watch, to open the Car Designer."
4. Bump the **Build** number (Xcode → target App → General), **Product →
   Archive → Distribute App**, then add the build to the version.
5. In **Notes for the reviewer** add: "The Car Designer (Garage → Design your
   own car) opens after a rewarded ad the player chooses to watch. Players can
   enter a design for Car of the Month; the developer picks one each month with
   a review button that only shows on the developer's own device."

**8. (Optional) app-ads.txt.** AdMob pays best when it can check an
`app-ads.txt` file on your website. The file has to be at the root of the
domain, `https://rauf-mushtaq.github.io/app-ads.txt`, which on GitHub Pages
means a repository named `rauf-mushtaq.github.io`. AdMob shows the line to put
in it under **Apps → View all apps → app-ads.txt**. Ask Claude to set it up
when you're there.

**Picking the Car of the Month.** Open the game in the browser that's the
owner (the one whose player id is `ownerUid`). Garage → **Review entries** shows
this month's and last month's entries in the showroom, one at a time
(Previous / Next). **Pick this car** puts it in everyone's garage, with a 🏆
and its maker's name, until you pick another or press **Remove the Car of the
Month**. Its maker gets a message the next time they open the game.

**What's New** (add to the version's text):

> • Car Designer: build your own car (body, shape, paint, stripes, number, wheels, wing, lights, underglow) and drive it anywhere. Watch an ad to open it.
> • Car of the Month: enter your design. Each month one player's car is picked for everyone to drive, with their name on it.
