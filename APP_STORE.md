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
> • Design your own car in the Car Designer
> • 10 optional Pro cars to buy, with their own Pro leaderboards
> • Night tracks, drifting, checkpoints and instant restarts
> • Touch controls for iPhone and iPad, or plug in a controller or keyboard
>
> No tracking. The only ad is one you can choose to watch, to open the Car
> Designer.

**Keywords** (100 characters max):
> racing,stunt,car,loop,track,time trial,ghost,drift,editor,racer,arcade,low poly,speedrun

**Support URL:** `https://rauf-mushtaq.github.io/mushtaqtrack/support.html`
**Marketing URL:** `https://rauf-mushtaq.github.io/mushtaqtrack/` (optional)
**Copyright:** `2026 Rauf Mushtaq`
**Version:** 1.1 – under **Build**, click **+** and pick the uploaded build.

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
- **User-generated content: Yes** (chat, names, shared tracks, car designs)
- **Messaging and chat: Yes** (live races and the City)
- **Advertising: Yes** (optional ads the player chooses to watch: to open the Car Designer, try a Pro car for one race, or unlock a paint)
- **Contests: No**
- Unrestricted web access: No · Gambling: No · Simulated gambling: No · Loot
  boxes: No · Parental controls: No · Age assurance: No
- Expect **12+** or **13+**.

**App Privacy** → Privacy Policy URL:
`https://rauf-mushtaq.github.io/mushtaqtrack/privacy.html`. Then **Get Started**:
- "Do you collect data?" → **Yes**
- **Identifiers → User ID** (the anonymous player id): App Functionality; *not*
  linked to identity; *not* used for tracking.
- **User Content → Other User Content** (name, chat, shared tracks, and the
  reports players send about a player or an ad): App
  Functionality; not linked to identity; not used for tracking.
- **User Content → Gameplay Content** (race times, ghosts, published tracks,
  car designs): App Functionality; not linked; not tracking.
- Nothing else: no contact info, location, usage data, diagnostics or ad data.
  Purchases go through Apple; the app doesn't collect them. (If you answered
  **Other Data Types** for times and ghosts before, change it to Gameplay Content.)

**Pricing and Availability:** Free; all countries (or the ones you want).

## Part 7 – Notes for the reviewer, then submit

Under **App Review Information**: your name, phone and email; **Sign-in
required: No**. In **Notes**, paste:

> No account or sign-in is needed. The online features (leaderboards, live
> races, the City, shared tracks) use an anonymous player id
> and need an internet connection; everything else works offline.
>
> Community safety: before a player uses anything other players see (choosing
> their own name, live races and the City with their chat, publishing a track),
> the app asks them to agree to the community rules, which
> have zero tolerance for objectionable content and abusive players. Names, chat,
> track names and car names are filtered for offensive words. Players can report
> or block anyone by tapping their name (on leaderboards, shared tracks, race
> rooms and City chat); reports are reviewed within 24 hours. Settings has the
> privacy policy, the rules, and "Delete", which removes the player's online data.
>
> In-app purchases: 10 Pro cars (non-consumable). Garage → tap a Pro car, then
> tap it again or "Buy the …" → Buy. "Restore purchases" is under the Pro cars.
>
> Car Designer: Garage → "Design your own car". It opens after a one-minute ad
> the player chooses to watch; the ad is the game's own showcase of its Pro cars
> (no ad network, nothing collected). The ad is labelled "Ad", has a Close button
> (closing it early just leaves the designer locked) and a "Report ad" button.
>
> The same optional ad can also be watched to try a Pro car for one race
> (Garage → tap a Pro car → "Try it: watch an ad"; it goes back when the player
> leaves that track, and buying is still the only way to keep it) or to unlock one
> of six extra paints (Garage → Paint → a swatch with ▶). Nothing else needs an ad.
>
> Nothing in the app is hidden or locked behind a password or secret code. The
> only extra controls are moderation buttons that appear on the developer's own
> device (removing a leaderboard time or a shared track).
>
> Reports from players (and ad reports, from the ad or Settings → Report an ad)
> go to the developer and can also be emailed to azeem@mywebspace.co.uk.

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
reserved name and nothing hidden. The steps to send 1.1 are in
[Sending 1.1](#sending-11) below.

**What's New in 1.1** (paste into the version's "What's New" box, if the page has
one; the first version to be released doesn't):

> • 10 Pro cars, £0.99 each, with their own Pro leaderboards.
> • 10 Pro tracks, built for Pro-car speed: long straights, fast sweepers, banks, loops and a super boost leap. Only a Pro car can race them.
> • Easier handling at high speed: fast cars hold their line through corners and quick direction changes.
> • Kerbs are now ramps you can drive over.
> • Try any Pro car for one race by watching an ad.
> • Six new paints, each unlocked by watching an ad.
> • Design your own car in the new Car Designer.

## Sending 1.1

Do these in order. The app's text, the reviewer notes and the answers above are
already updated for 1.1.

1. **Publish the Firestore rules** (so player and ad reports are saved).
   Firebase console → **Firestore Database → Rules** → select everything → paste
   the whole of `firestore.rules` from this repository → **Publish**. (The rules
   already include Car of the Month, ready for the update that brings it back.)
2. **Agreements.** App Store Connect → **Business** (or Agreements, Tax, and
   Banking): the **Paid Apps** agreement must say **Active**.
3. **The 10 in-app purchases.** Create them as in [Update 1.1](#update-11--pro-cars-in-app-purchases)
   (Non-Consumable, £0.99, display name and description, the review screenshot
   from `app-store/pro-cars/`). Each should end up **Ready to Submit**.
4. **The build.** On the Mac:
   ```
   cd ~/Documents/mushtaqtrack
   git pull
   open ios-app/ios/App/App.xcodeproj
   ```
   - Left sidebar → **App** (project) → **Package Dependencies**: there should be
     no GoogleMobileAds or UserMessagingPlatform. If you added them, select each
     and press **−** (ads come in a later version).
   - Target **App → General**: **Version** `1.1`, **Build** one more than the
     last build you uploaded (if unsure, `3`).
   - Optional, recommended: run it on your iPhone (▶) and check: after the
     first race, choosing a name shows the **Community rules**; **Settings**
     has the Privacy policy and rules links; a Pro car's Buy screen opens.
   - Destination **Any iOS Device (arm64)** → **Product → Archive** →
     **Distribute App → App Store Connect → Distribute**.
5. **The version page** (App Store Connect → your app → the rejected version):
   - Change the version number to **1.1** (an app that has never been released
     can do this). If App Store Connect won't let you, use **+ Version** → 1.1.
   - **Description**, **age rating** and **App Privacy**: as in Part 6 (they've
     changed: no more "No ads", Advertising is Yes, Contests No, Gameplay
     Content replaces Other Data Types).
   - **Build**: pick the new one once it has processed (10–30 minutes).
   - **In-App Purchases and Subscriptions**: add all 10 Pro cars.
   - **App Review Information → Notes**: the text in Part 7.
   - **Add for Review → Submit to App Review**.
6. **Reply to Apple** in **App Review** (the message about Guideline 5.6):
   > Thank you for the review. The car that was unlocked with a developer
   > password has been removed. Version 1.1 has no passwords, secret codes or
   > hidden features: every car is free from the start, won with Gold medals,
   > made in the Car Designer, or one of the 10 Pro cars sold as in-app purchases. The only extra controls
   > are moderation buttons on the developer's own device, described in the
   > review notes. We've also added community rules that players agree to before
   > using online features, privacy policy and rules links in Settings, and a
   > way to report ads.

## Ads from Google AdMob (an update after 1.1)

Right now the Car Designer opens after the game's own one-minute ad (a showcase
of the Pro cars), which earns nothing. With AdMob, the app shows a Google
**rewarded ad** there instead, which pays you. Do this as its own update once
1.1 is approved: then a review problem with ads can't hold up 1.1. The app code
is ready (`ios-app/ios/App/App/AdsPlugin.swift`): it switches on by itself once
Google's SDK is added in Xcode. If the game's own ad has to stand in (no ad to
show, no internet), it still does. Players can report an ad from **Settings →
Report an ad**, which Apple asks for.

**1. AdMob account, app and ad unit** (on any computer)
1. Go to <https://admob.google.com> and sign in with your Google account. Accept
   the terms, fill in your country and time zone.
2. **Apps → Add app → iOS.** "Is the app listed on a supported app store?":
   **Yes** once MushtaqTrack is live (search for it), otherwise **No** and link
   it later under **App settings**. App name `MushtaqTrack` → **Add app**.
3. Copy the **App ID** (looks like `ca-app-pub-1234567890123456~1234567890`).
4. **Ad units → Add ad unit → Rewarded.** Name `Car Designer`. Reward amount
   `1`, item `Designer` → **Create ad unit**. Copy the **ad unit ID** (looks
   like `ca-app-pub-1234567890123456/1234567890`).
5. **Privacy & messaging → European regulations (GDPR) → Create message.** Pick
   MushtaqTrack, privacy policy URL
   `https://rauf-mushtaq.github.io/mushtaqtrack/privacy.html`, **Publish**.
   Players in the UK and EU see Google's consent form before their first ad.
   Don't make an "IDFA explainer": the app doesn't ask to track.
6. **Payments**: name, address and bank details, or AdMob can't pay you
   (Google pays monthly once you pass its payment threshold).

**2. The IDs are in.** `Info.plist` has the app's own AdMob App ID
(`ca-app-pub-6596887661213693~3396848040`) and the Car Designer rewarded unit
(`ca-app-pub-6596887661213693/8256449173`). They do nothing until Google's SDK
is added (step 3), so 1.1 can go with them in. When the ads version goes,
Claude changes the **Ads** part of the privacy policy to say the app's ads come
from Google.

**3. On the Mac: add Google's SDK**
```
cd ~/Documents/mushtaqtrack
git pull
open ios-app/ios/App/App.xcodeproj
```
1. **File → Add Package Dependencies…**, paste
   `https://github.com/googleads/swift-package-manager-google-mobile-ads.git`,
   rule **Up to Next Major Version** `12.0.0` → **Add Package** → tick
   **GoogleMobileAds**, target **App** → **Add Package**.
2. The same for
   `https://github.com/googleads/swift-package-manager-google-user-messaging-platform.git`
   (`3.0.0`, product **UserMessagingPlatform**, target **App**): the consent form.
3. Running from Xcode (▶) always shows Google's **test** ads (marked "Test
   Ad"), so testing is safe. Only the archived App Store build shows real ads.
   Never tap your own real ads in the App Store version (Google can close the
   account for it).
4. Run it on your iPhone (▶): **Garage → Design your own car → Watch the ad**.
   You should get the consent form (UK), then an ad; when it ends the designer
   opens. Closing it early leaves the designer locked. If Xcode shows an error
   in `AdsPlugin.swift`, send Claude the error.

**4. App Store Connect, for that version**
1. **App Privacy → Edit**: the app now also collects, each **not** linked to
   the user, **not** used for tracking, purpose **Third-Party Advertising** (the
   Diagnostics ones also **Analytics**):
   - Location → **Coarse Location**
   - Identifiers → **Device ID**
   - Usage Data → **Product Interaction**, **Advertising Data**
   - Diagnostics → **Crash Data**, **Performance Data**, **Other Diagnostic Data**
2. Age rating: Advertising stays **Yes**.
3. Xcode: **Version** up (for example `1.2`), **Build** +1 → **Product →
   Archive → Distribute App**. New version in App Store Connect, pick the build.
4. **Notes for the reviewer**, replace the Car Designer paragraph with:
   > Car Designer: Garage → "Design your own car". It opens after a rewarded ad
   > from Google AdMob that the player chooses to watch (in the UK and EU after
   > Google's consent form). Closing the ad early leaves the designer locked.
   > The same ad can be watched to try a Pro car for one race (Garage → tap a
   > Pro car → "Try it: watch an ad") or to unlock one of six paints (Garage →
   > Paint → a swatch with ▶).
   > Ads can be reported from Settings → Report an ad. The app doesn't track
   > users and doesn't show the App Tracking Transparency prompt.
5. **What's New**: "The Car Designer, Pro car tries and ad paints now use short video ads."

**5. (Optional) app-ads.txt.** AdMob pays more when it can check an
`app-ads.txt` at the root of your website (`https://rauf-mushtaq.github.io/app-ads.txt`,
which on GitHub Pages needs a repository named `rauf-mushtaq.github.io`). AdMob
shows the line under **Apps → View all apps → app-ads.txt**; Claude can set it up.

## Car of the Month (a later update)

Taken out of 1.1, to come back in its own update. The code is in the git
history (the commit before "Take Car of the Month out for now"), and
`firestore.rules` already has its rules. When it comes back it needs official
rules shown in the app (saying Apple isn't a sponsor), Contests **Yes** in the
age rating, and its own reviewer note.
