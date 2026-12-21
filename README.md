# MushtaqTrack

A low-poly time-trial racer in a single HTML file (`index.html`, with Three.js and Ammo.js loaded from CDNs).

## Play

Open `index.html` in a browser. There's nothing to build or install.

On the hosted page you can also install it as an app: `manifest.webmanifest`, the icons and the service worker `sw.js` make it installable and let it start offline.

To play it from a link, turn on GitHub Pages for this repository (Settings → Pages → Deploy from a branch → `main`, folder `/`). The game is then at `https://<your user name>.github.io/mushtaqtrack/`.

The first time you open the game you go straight into the First Race, which teaches the controls; you start with a name like “Racer 4821” and can change it any time. Your times, ghosts, custom tracks and settings are saved in the browser's local storage.

## Features

- **Car physics**: runs on [Ammo.js](https://github.com/kripken/ammo.js), the JavaScript port of the Bullet physics engine. Each car is a Bullet raycast vehicle: a rigid chassis on four raycast wheels with sprung suspension. Grip comes from a friction-circle tyre model that uses each wheel's load from Bullet. The road is Bullet collision geometry built from the track; barriers, pillars and blocks are handled by the car itself. The road's edges are **rounded kerbs** (red and white, about 0.85 m tall, curving up like a half-pipe on the inside and sloping down to the ground on the outside): drive along one and the car rides up it and leans over. **There's no invisible wall at low speed**: go slower than about 65 km/h (about 45 on the speedometer) and the kerb is all there is, so you can drive up and over it, off the road, and back on again over it. Faster, a barrier at the top of the kerb stops you going over unless you hit it hard (a car that's turned stops corner first). **Crashes are real**: what happens depends on how hard you hit. A **smash** (faster than about 72 km/h straight into a wall, a pillar or a block) costs nearly all your speed: the car is thrown into the air, flips end over end (or rolls, hit side-on), and comes down tumbling on the road. A **medium hit** on a barrier (faster than about 32 km/h straight into it, at more than 15°) throws you **over** it: the barrier catches the wheels while the body carries on, so the car tips over the top and off the road (press Enter for your last checkpoint). Tunnel walls, with a roof on top, always hold. A **light hit or a shallow glance** bounces you off: you lose speed, are knocked off line and skid for a moment, and scraping along a wall slows you too; once it settles, a car pressed against a wall turns to run along it so you can drive away. After any crash, a car left on its roof or its side hops and rolls back onto its wheels where it is, and drives on; if that keeps failing (or it falls off the world), it goes back to the last checkpoint. It's very grippy, with top speeds kept moderate so you stay in control through the turns (the speedometer reads 70% of the true speed, about 115–140 km/h flat out), and you get weight transfer, wheelspin and real slides. The road is a true 3D surface, so cars can drive banked turns, ride walls and go upside down through loops. A small handling layer on top adds the drift, boosts and air control, and keeps the car on banked turns, wall rides and loops. A car going fast enough flies off the top of a ramp or a crest. After a landing the throttle cuts briefly so the back wheels can settle.
- **Air control**: in the air, steering turns the car and Space works as an air brake that stops it spinning. The car lines itself up with the road it's coming down on, so it lands flat on its wheels, and a very big drop is cushioned.
- **Drift**: the cars grip and stay straight through corners. To drift, hold Space (the handbrake) as you turn in to slide the tail out, keep steering into the slide to hold it, then straighten up for a small drift boost; longer drifts give bigger boosts.
- **Track pieces**: road, tight, wide and **banked** turns, **wall rides**, **loops** and **massive loops** (35 m tall; both exit a lane left or right, and the car turns with the road through them unless you steer), **plazas** (open squares with no barriers; raised up, a plaza is the roof of a building with solid walls), ramps, **long slopes** and **steep ramps**, kickers, boost pads, **pillars** and **chicane blocks**, **tunnels**, checkpoints, and arrow signs on tight turns. Obstacles: **spinners** (a bar that sweeps the whole road; pass on the side it's turning away from), **presses** (a beam across the road that lifts and slams down; drive under it while it's up), **walls**, and rows of **bollards**. Pads launch you straight along their road, however the car is turned: a **jump pad** throws you high and forward at a set pace (it clears a wall just past it and lands about two tiles on), and a **super boost** fires you off at 8000 km/h for a flight of about 2.4 km.
- **Environments**: Summer, Winter (snowy pines) and Desert (cacti and mesas), combined with time of day.
- **15 cars** in the garage, each with its own model and handling: an open-wheel formula car, an Italian-style supercar, a rear-engine German-style GT, an endurance racing prototype, a hypercar, an electric hypercar, a stock car, a muscle car, a drift coupé, a rally hatch, an off-road pickup, a classic roadster and a go-kart (each built from shaped bodywork: side profiles with cut-out wheel arches and dark wheel wells, a cabin with windows, lights, grilles, spoilers and trim, and its own wheels: five-spoke, mesh, deep-dish, steel, beadlock, covered aero wheels or whitewalls), plus the special one: the **Silver Agent**, a 1960s grand tourer with a long bonnet and scoop, a fastback roof, a shaped chrome grille, round headlights, split chrome bumpers, side vents, three-lamp tail lights and wire wheels. It's by far the fastest car in the game (180 km/h, about 30% quicker than the formula car): so fast that flat out it can fly past the landings of the City's biggest jumps, so ease off before them. It's one of the Pro cars: bought in the iPhone and iPad app (or on the website, once [selling the Pro cars on the website](#selling-the-pro-cars-on-the-website) is set up), with its times on the Pro leaderboard. While it's your car it plays its theme music on repeat (M mutes it); the music stops when you pick another car. The music is “Classy and Dangerous” by Luis_Humanoide, from [Pixabay](https://pixabay.com/music/) (free to use under the [Pixabay Content License](https://pixabay.com/service/license-summary/)), trimmed to loop: it starts on its first note and comes round again a bar after its last chord. It's the file `agent-theme.mp3`, which sits next to the game's page, so keep the two together. A spare, an original spy theme made for the game, is in `tools/spy-theme.mp3` (synthesised from scratch by `tools/spy_theme.py`); copy it over `agent-theme.mp3` to use it instead. You can repaint any of them. The names are made up and there are no real brand logos.
- **117 official tracks** across Easy, Medium, Hard, Expert, **Sky**, **Stunt**, **Circuit**, **Marathon** and **Extreme**, plus a **daily track** and **endless random tracks** from a seed you can share. The generator uses every kind of road piece (the obstacles, pads and plazas are in the editor, the City and the Marathon tracks).
- **First race**: a new player starts straight away on the First Race, a short track that teaches the controls as you reach each part of it (driving, steering, checkpoints and getting back to them, braking and drifting through tight turns, a boost pad and a jump, steering in the air, and a loop), worded for a keyboard or for the on-screen buttons. There's no name to type first: once you've crossed the finish it asks what to call you (or keep your starting name). Play it again any time from Controls.
- **Music and sound**: a relaxed theme on the menus and four racing tunes on the track: an upbeat synth theme, an 80s-style night drive, a fast drum and bass break and a rock tune with distorted guitar chords (all original, made for the game: `music-menu.mp3`, `music-race.mp3`, `music-night.mp3`, `music-breaks.mp3` and `music-rock.mp3`, synthesised by `tools/music.py`). Each time you go from the menus onto a track you get the next race tune, in a shuffled order, and when a tune ends (on a long drive in the City, say) another one starts. The music fades from one to the other and goes quieter while paused. On the track the music sits under the engine (quieter, with less bass, and dipping as you accelerate). Settings has a Car sounds switch (the engine, tyres and wind; the music then plays at full volume on the track), a Music switch and a Music volume slider, and M mutes everything. The sound effects are all made in the browser: an engine that climbs through the gears, tyre squeal through drifts, wind at speed, landings, crashes into walls, boost pads, checkpoint chimes, a finish fanfare and a jingle for each medal.
- **Feel**: exhaust flames while you boost (longer on a super boost), sparks off the barriers when you hit them, dust when you land a big jump, a small camera shake on hard landings and crashes, and speed lines at the edges of the screen when you're going well past top speed. The shake and the speed lines stay off on devices set to reduce motion.
- **Medals** (Bronze, Silver, Gold, Author), and a **ghost of your best run** with live split deltas.
- **Cars to earn**: the Street GT, Kart, Riviera Roadster, Gravel Hatch and Big Block are free from the start. Each of the others unlocks at a number of Gold (or Author) medals on the official tracks: Trail Pickup 2, Kanjo Drift 4, Oval Stock Car 6, Stuttgart Six 9, Volt EV 12, Rosso Veloce 16, Endurance Prototype 20, Apex Hyper 25 and Formula Racer 30. The garage shows how many Golds you have and the next car. A car you've earned stays yours (even after Reset all times), and any car you'd already raced before cars had to be earned stays unlocked.
- **Car Designer**: design your own car and drive it anywhere. In the garage, under Your own car, **Design your own car** opens it after an ad: in the iPhone and iPad app a rewarded ad from Google AdMob (once it's set up, see [APP_STORE.md](APP_STORE.md)), and everywhere else the game's own one-minute ad, a showcase of the Pro cars that counts only while it's on screen. Closing an ad early gives nothing; watching one opens the designer for 30 minutes (the game's owner never sees the ad). Pick a body (coupé, supercar, muscle car, hatchback, pickup or roadster), shape it with sliders (length, width, roof height, ride height, a pointed nose, the cabin forward or back, and wheel size), paint the body, roof, trim and wheels any colour, add stripes, a racing number and underglow, and choose the wheels (nine styles), the wing, the lights and extras (bonnet scoop, big exhausts, roof lights, side skirts). Surprise me makes a random car. It drives like one of the five free cars (you pick which), so its times go on the normal leaderboards as "Custom car". Your design is kept on your device, and other players in a live race or the City see it as you built it.
- **Ad rewards**: the same optional ad can also **try a Pro car for one race** (tap a Pro car in the garage → Try it: watch an ad; it goes back to a free car when you leave that track, the next track or the menu) or **unlock a paint** (six extra paints in the garage, marked ▶, each kept for good once its ad is watched). Closing an ad early gives nothing.
- **Daily streak**: finish the daily track on days in a row to build a streak, shown on the daily card. Streaks of 3, 7 and 30 days unlock the Flame, Ice and Gold leaf paints, which stay yours when a streak ends.
- **Weekly Cup**: a new track every Monday at 00:00 UTC (the same for everyone), with its own leaderboard and a card on the menu showing how long is left. On the hosted page, the top three when it ends get 🥇 🥈 🥉 next to their name all the following week: on leaderboards, in live races, in the City and in chat.
- **After a run**: the finish screen says how close you came to the next medal ("0.42 s off Gold") and to the next place up on the leaderboard ("0.20 s behind Bea for 2nd place"), and what you just earned: a car, a paint or another day on your streak.
- **Challenge a friend**: on the finish screen, Challenge a friend gives you a link to send ("Beat my 0:42.310 on Green Mile in MushtaqTrack!"); in the Claude artifact it's a code they paste into Import track code instead. It opens the track with your best time to beat; on the hosted page your ghost goes on the leaderboard with it, so they race against it. Their finish screen says whether they beat you, ready to send one back.
- **City Rallies** (in the City): every ten minutes, on the clock, a rally on one of the obstacle courses. Two minutes before, a panel shows it's coming: press J (or Join) to line up at its start gate, held there until the go. For three minutes your fastest run counts; everyone's times show in the panel and the winner is announced (and says so in the chat). Three of the City's computer drivers post a time in each rally too, at about gold-medal pace for the course or a little slower, so there's always someone to beat.
- **Install as an app** (hosted page): Install the app on the menu adds it to your phone's home screen or your computer's apps (on an iPhone or iPad, tap Share and then Add to Home Screen). It opens full screen, and starts without a connection too; the online features need one.
- **Sky tracks**: rows of boost pads, a climb up steep ramps, and a big jump onto a platform in the air with the finish on it.
- **Stunt tracks**: 25 tracks packed with loops, massive loops, kicker jumps, steep-ramp launches, wall rides, banked turns, tunnels and chicanes, from Loop Street up to Grand Finale.
- **Circuit tracks**: 20 closed laps in the style of Grand Prix circuits, with the finish line just behind the start: long straights with boost pads, heavy-braking hairpins, chicanes, esses, fast sweepers, banked corners, hills, a figure-eight with a bridge and a banked oval. The names are made up.
- **Marathon tracks**: ten tracks of about three and a half minutes each. They wind back and forth through long sections of spinners, presses, wall hops, bounce pads, bollard slaloms, loops, kicker jumps, tunnels and roads up in the sky, with a checkpoint at the start of each leg. The Long Haul and Iron Marathon are all obstacles. On the rest, super boosts launch you 2.4 km down the track onto landing zones and the race carries on from there: one leap on Comet Run, Cloud Courier and Grand Odyssey; out and back on Boomerang and Orbit Express; three leaps on Meteor Shower and Rocket Valley; and on Starfall Relay two double leaps, about 5 km out and 5 km back. On the newer five there's a checkpoint just after every landing.
- **Extreme tracks**: 24 short, very hard tracks, from Breakneck (about 1:38) to Last Gasp (about 2:18). Boost jumps (kickers, steep launches onto raised road and drops back down), jumps that land you straight into a corner, hairpins, S-bends, banked turns, wall rides, loops and massive loops, spinners, presses and wall hops, and on every one a super boost leap (two on some) that lands you right before a corner.
- **Steep ramps** climb two levels in one piece and shape themselves to what joins them: from flat road one curves up smoothly, steep ramps in a row make one long climb, and a steep ramp with nothing after it launches you into the air.
- **Track editor** (no fog or clouds, and it zooms out far enough to see a whole Marathon track) with 27 piece types, height levels, an environment picker, undo, a route check, and `MT1.` share codes. Leaving the editor saves the track by itself (a new one as My track, My track 2, ...), as does closing the app mid-edit; Save is there to name it. On a tablet or phone, tap to place a piece, drag with one finger to move around, and pinch with two fingers to zoom.
- Red/white barriers on every edge (you can clear them when airborne), skid marks, tyre smoke, engine sound, three cameras (the chase camera rolls with the car through loops), a minimap, and keyboard, gamepad and large touch controls. On tablets and phones the 3D view is drawn at a lower resolution (with smaller shadows) so it runs smoothly; the menus and text stay sharp.
- An autopilot drives the menu background. It was used to test all 15 cars on all 117 official tracks, and to set the medal times.

## Online features

The online parts need somewhere to keep shared data and to connect players. This version uses [Firebase](https://firebase.google.com) (free plan): Cloud Firestore keeps the shared tracks, times, ghosts and names, the Realtime Database runs the live race rooms, and anonymous sign-in gives each browser its own player id. Until you add your Firebase settings to `online-config.js` (see [Turning on the online features](#turning-on-the-online-features)), the game is single-player: these parts stay hidden and everything else works.

The game was written to run as a Claude artifact too, where the artifact runtime provides the same things; `online.js` provides them from Firebase instead, so `index.html` is the same game either way.

- **Your name** is what other players see on leaderboards, community tracks, ghosts, live races and chat. Change it any time with Change on the menu or in Settings.
- **Swear filter**: rude words in chat come out as asterisks (it sees through tricks like sh1t, f u c k and stretched letters, and leaves ordinary words such as "Scunthorpe" or "title" alone). Names with rude words in them aren't accepted, and anyone else's shows as "Player"; track names from other players are filtered the same way.
- **Community tracks**: press Publish on a track under Yours and everyone who plays the game sees it in the Community tab, with its maker's name. They can race it or copy it into their own editor. You can update or unpublish your own tracks, and the game's owner can remove any track.
- **Leaderboards**: every player's best time on each track goes on a shared board, showing their name and car. Each track card shows the record and your place, and you can click it to see the full board. A board belongs to the track's layout, so the daily, a random seed, a community track or an imported code all have boards too. The game's owner can remove a time.
- **Ghosts of the top times**: a time that makes a track's top ten is posted with its ghost. On a leaderboard (or the finish screen), switch on Ghost next to other players' times to race against them, up to five at once.
- **Live races**: press Race online to host a race or join one from the list of open races; while someone is hosting, everyone else on the menu gets an invitation with a Join button. The host picks the track and presses Start, everyone gets the same 3-2-1 countdown, and other racers show as see-through cars with their names. The HUD shows live positions and the finish screen the results; places go by time, and each player's clock runs from their own "Go". The race room has a chat. **Quick race** (in the list of open races) starts a race straight away on a random Easy or Medium track, and anyone can join it for the next race. **Computer racers**: the host picks how many join each race, none to five (three to start with). They're labelled CPU, drive see-through cars like other racers, and go from about gold-medal pace for the quickest to about bronze for the slowest; every player in the room gets the same ones, and they're in the standings and the results.
- **The City**: under Race online, a free-roam practice map that anyone can drive into at any time and drive around with everyone else who's there. The whole floor is open, with a Rooftop Run (jump from roof to roof across the alleys), a skate park with funboxes, kickers, a loop and a steep launch, a stunt yard with a massive loop and a ramp pyramid, Big Air, which launches you onto a roof 20 m up, and the **Jump Park** on the east side: a mega ramp 30 m up with a gap onto a ramp back down, ramp-to-ramp gap jumps, a line of kickers, big boost kickers, a bounce line of jump pads, a pad tower (jump pads hop you from roof to roof up four storeys), a loop gauntlet with two loops and a massive loop, a steep launch onto a raised road, and a mesa with steep ramps on every side. South of town, the **Launch Fields**: a ski jump (up 30 m, down, and off a launch ramp), a launch over a row of buildings, a rooftop pad run that hops you down four roofs across the alleys, two kicker fields, and a launch onto a raised platform. There are **17 super boost runways**: they fire you out of town from every side, and two of them fly you right over the city. Free roam has no clock: R takes you back to the start and Enter puts your car back on its wheels. Off the road the City drives just like on it: the ground all round (even far out of town after a super boost) has full grip and full speed, and you drive on and off the floor without a bump. There are **18 timed obstacle courses**. Six are in the **Obstacle District** at the west end: Slalom, Spinner Alley, Piston Press, Wall Hop, Twister and Madness. Twelve more are in the **Course Park** north of town: The Gauntlet, Bounce House (jump pad after jump pad), Sweepers, Tunnel Vision, Loop Lane, Pinball, Zigzag, Sky Gauntlet (obstacles on a road 20 m up), Hill Hopper, Big Wheel (massive loops), Gap Jumper and Switchback. Drive through a course's start gate and the clock runs until its finish gate. Press Esc (or Pause) and pick Courses to see your best times and go straight to any course's start. Your best time on each course is kept on your device, and each finish is posted to the City chat. **Computer drivers** keep the City busy when it's quiet: six cruise round the open floor when you're the only one there, fewer as more people drive in (never fewer than two). They're labelled CPU, see-through like other players' cars, and everyone sees them in the same places. The City has a **chat**: press T (or tap Chat) to type, and Enter sends. Messages show over the road and fade after 20 seconds; anyone who drives in sees the last couple of minutes.

- **Car of the Month** is taken out for now and comes back in a later update (see APP_STORE.md); its Firestore rules are still in `firestore.rules`.
- **Pro cars on the website**: once [selling the Pro cars on the website](#selling-the-pro-cars-on-the-website) is set up, players can buy them in the garage by card, through Stripe (in the app they're bought through Apple). Each buyer gets a purchase code that brings their cars to another browser.
- **Report and block**: tap (or click) another player's name in a chat, on a leaderboard, in a race room or under their community track to report them or block them. A report (the reason, an optional note, their name and their last few messages, and the track if it's about one) goes to Firestore, filed under the reporter's player id, and only the owner can read it: in the Firebase console open **Firestore Database → Data → reports**, then a reporter's id, then **sent**. Blocking is kept on that device: the player's messages, races and tracks are hidden and their name reads "Blocked player" (Settings has Unblock all). The Controls screen gives the contact email for reporting a problem.
Anyone who opens the page can publish tracks, post times and race. Each player can only change their own data; the game's owner (you, once your player id is in the settings) can remove anyone's tracks and times.

## Turning on the online features

You need a Google account. It takes about ten minutes and the free plan is enough.

1. **Create a project.** Go to the [Firebase console](https://console.firebase.google.com), choose **Create a project**, and give it a name such as `mushtaqtrack`. Google Analytics isn't needed.
2. **Add a web app.** On the project's overview page, click the web icon (`</>`), give the app a nickname, and click **Register app**. Keep the `firebaseConfig` settings it shows; you'll paste them in step 6.
3. **Turn on anonymous sign-in.** Open **Build → Authentication**, click **Get started**, then under **Sign-in method** choose **Anonymous**, switch it on and save.
4. **Create the Firestore database.** Open **Build → Firestore Database → Create database**, pick a location near your players, and start in **production mode**. On its **Rules** tab, replace everything with the contents of [`firestore.rules`](firestore.rules) and click **Publish**.
5. **Create the Realtime Database.** Open **Build → Realtime Database → Create database**, pick a location, and start in **locked mode**. On its **Rules** tab, replace everything with the contents of [`database.rules.json`](database.rules.json) and click **Publish**. Copy the database's address from the top of its **Data** tab (it looks like `https://your-project-default-rtdb.firebaseio.com`, or ends in `firebasedatabase.app` outside the US).
6. **Add the settings to the game.** Edit [`online-config.js`](online-config.js) on GitHub (the pencil icon), replace `window.MUSHTAQ_ONLINE = null;` with the filled-in version shown in that file, paste in your `firebaseConfig` values, and make sure `databaseURL` is the address from step 5. Commit the change.
7. **Make yourself the owner.** Open the game (from GitHub Pages), pick your name, then in the Firebase console go to **Authentication → Users** and copy the **User UID** of the player that was just created. Put it in `online-config.js` as `ownerUid`, and in the Firestore rules (step 4) in place of `PASTE_YOUR_PLAYER_ID_HERE`, then publish the rules again. Your player id belongs to that browser, so do this in the browser you'll use to look after the game.

Each browser gets its own player id the first time it opens the game, and keeps it. Clearing the browser's site data starts a new player.

The free plan comfortably covers a group of friends. Shared lists are read in full when the game opens, so a very busy game (thousands of visits a day) could reach the free plan's daily read limit, and then the shared lists stop loading until the next day.

To try the online features on your own computer without a Firebase project, run `firebase emulators:start --project demo-mushtaqtrack` here (with the [Firebase CLI](https://firebase.google.com/docs/cli)), serve this folder with any local web server, and add `emulators: true` to the settings in `online-config.js`.

## Selling the Pro cars on the website

In the iPhone and iPad app the Pro cars are sold through Apple (in-app purchase), as the App Store requires: an app can't sell things to use in it any other way (App Review Guideline 3.1.1). On the website they can also be sold by card, through [Stripe](https://stripe.com). That's built in but **off** until you set it up as below. With it on, the garage on the website shows **Buy the Nightshade · £0.99** and so on (instead of "Get it in the iPhone and iPad app"), and Buy opens Stripe's checkout page.

It never appears in the app: all of it is in [`webshop.js`](webshop.js), which only the website loads. `tools/build_ios.py` leaves that file out of the app (and `webshop.js` does nothing if it ever finds itself in one). It's left out of the CrazyGames build too. Cars bought on the website are for the website, and cars bought in the app are for the app.

**How it works.** Three Cloud Functions in [`functions/`](functions/index.js) do the part a web page can't (they hold the Stripe secret key):

- **checkout**: the website's shop (`webshop.js`) asks it for a checkout page for one car. It makes a Stripe Checkout page for £0.99, and the game goes to it. After paying, Stripe sends the player back to the game.
- **stripeWebhook**: Stripe tells it when a payment has gone through, and the car is added to that player's purchases (Firestore `purchases/<player id>`, which only the functions can write). The game sees it straight away: "The Nightshade is yours!" If a payment is refunded or disputed, Stripe tells it that too and the car is taken back.
- **redeem**: each buyer gets a **purchase code** (like `ABCD-EFGH-JKLM`), shown after they pay and under **Restore purchases** in the garage. Entering it in another browser (or after clearing this one) brings their Pro cars there too, in up to 10 browsers.

The game only stores the player id, the cars, the purchase code and each checkout's Stripe reference (`orders/<checkout id>`). Players' names, emails and cards stay with Stripe.

**Costs.**
- Cloud Functions need Firebase's **Blaze** plan (pay as you go). It has the same free allowance as the free plan, and a game this size stays inside it. Set a budget alert so you'd hear about any charge.
- Stripe charges about 1.5% + 20p for a UK card.
- **Stripe Managed Payments** is switched on in these settings. With it, Stripe is the seller and works out, charges and pays the VAT and sales taxes in every country. It costs 3.5% more. Without it, selling to players abroad means registering for VAT in their countries yourself (for the EU, from the first sale).
- At £0.99, VAT included, you get about 57p a car with Managed Payments. Apple pays about 70p, after its 15% Small Business rate.

**Setting it up** (on your Mac, in your copy of this repository; test mode first):

1. **Stripe.** Create an account at [stripe.com](https://stripe.com) and stay in **test mode** (a sandbox) for now. In the Dashboard, turn on **Managed Payments** (Settings → Managed Payments). If you'd rather handle VAT yourself, set `MANAGED_PAYMENTS=false` in [`functions/.env`](functions/.env) instead.
2. **Blaze plan.** In the [Firebase console](https://console.firebase.google.com), open the project, then ⚙ → **Usage and billing** → **Details & settings** → **Modify plan** → **Blaze**. Add a budget alert (£5, say).
3. **Firebase CLI.** In Terminal:
   ```
   npm install -g firebase-tools
   firebase login
   cd ~/Documents/mushtaqtrack
   git pull
   cd functions && npm install && cd ..
   ```
4. **The webhook.** In Stripe: **Developers → Webhooks → Add destination** (or **Add endpoint**).
   - Choose your account's events, and these four: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded` and `charge.dispute.created`.
   - The endpoint URL is `https://europe-west2-mushtaqtrack-f15f2.cloudfunctions.net/stripeWebhook`.
   - Save it, then reveal and copy its **Signing secret** (`whsec_...`).
5. **The two secrets.** Run each of these and paste the value when asked. Keep them out of every file in the repository.
   ```
   firebase functions:secrets:set STRIPE_WEBHOOK_SECRET --project mushtaqtrack-f15f2
   firebase functions:secrets:set STRIPE_SECRET_KEY --project mushtaqtrack-f15f2
   ```
   The first is the signing secret from step 4. The second is the **Secret key** from **Developers → API keys** (`sk_test_...` in test mode).
6. **Deploy** the functions and the Firestore rules (the rules now include `purchases`):
   ```
   firebase deploy --only functions,firestore:rules --project mushtaqtrack-f15f2
   ```
   If it says the webhook's address is different from step 4, put the address it prints into the Stripe webhook instead.
7. **Switch it on.** In [`webshop.js`](webshop.js) (the website's shop; the app never has it), change `const PAYMENTS = null;` to `const PAYMENTS = { region: 'europe-west2', price: '£0.99' };` then commit and push.
8. **Test.** Buy a Pro car on the website with Stripe's test card `4242 4242 4242 4242` (any future date, any CVC). The car should arrive within a few seconds, with a purchase code. Then:
   - Try the code in another browser under **Restore purchases**.
   - Refund the payment in the Stripe Dashboard: the car goes back.
9. **Go live.** In Stripe, finish activating your account (your details and bank account) and switch to live mode. Then:
   - Make the same webhook in live mode.
   - Run step 5 again with the live signing secret and the live secret key (`sk_live_...`).
   - Deploy the functions again (`firebase deploy --only functions --project mushtaqtrack-f15f2`).

**Changing the price.** Change `PRICE` (in pence) in `functions/.env` and `price` in `webshop.js` together, then deploy the functions and push.

**A player who lost their purchase code.**
1. Find their payment in the Stripe Dashboard (search by their email).
2. Open its Checkout Session and copy its id (`cs_...`).
3. In the Firebase console, open **Firestore → orders →** that id. Their code is in `code`.

**Refunds.** Refund the payment in the Stripe Dashboard: the car is taken back automatically.

## CrazyGames

`tools/build_crazygames.py` builds the zip to upload to CrazyGames: `python3 tools/build_crazygames.py mushtaqtrack-crazygames.zip` from this folder. It puts three.js and Ammo.js in the zip (loaded from it rather than from the CDNs), leaves out the app install parts, keeps the online features (so CrazyGames players share the leaderboards, races and City with this page; selling the Pro cars through Stripe is left out), and sets `window.MT_PORTAL` so challenges are codes rather than links back here.

## Controls

| Key | Action |
| --- | --- |
| W / ↑ | Accelerate (the clock starts on your first input) |
| S / ↓ | Brake, then reverse |
| A D / ← → | Steer (also in the air) |
| Space / Shift | Handbrake; air brake in the air |
| R | Instant restart (in a live race: back to your last checkpoint) |
| Enter | Back to last checkpoint |
| C | Switch camera |
| T | Chat (in the City) |
| J | Join a City Rally (in the City) |
| Esc / P | Pause |
| M | Mute (all sound and music) |
| G | Garage (from the menu) |

Gamepads work too: RT gas, LT brake, X handbrake, Y restart, B checkpoint.
