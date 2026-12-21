// MushtaqTrack on the website: buying the Pro cars by card, through Stripe.
//
// Off until the site has it set up (see "Selling the Pro cars on the website"
// in README.md). Then set PAYMENTS below, e.g.
//   const PAYMENTS = { region: 'europe-west2', price: '£0.99' };
// It talks to the Cloud Functions in functions/ and needs the online features
// (online.js and online-config.js). Only the website loads this file: the
// iPhone and iPad app sells the Pro cars through Apple (tools/build_ios.py
// leaves this file out of the app), and game portals don't get it either.
//
// What a browser has bought is kept in it too, so the cars work offline, but
// the shop's list (purchases/<player> in Firestore) is the truth. Each buyer
// has a purchase code, which brings their cars to another browser.
const PAYMENTS = null;

(function () {
  'use strict';
  if (!PAYMENTS || window.Capacitor || window.MT_PORTAL) return;
  const cfg = window.MUSHTAQ_ONLINE;
  if (!cfg || !cfg.firebase || !cfg.firebase.projectId || !window.claude || !window.claude.use) return;
  if (typeof game !== 'object' || typeof shop !== 'object' || typeof askBuyCar !== 'function') return; // (not the game's page)

  const PRICE = PAYMENTS.price || '£0.99';
  const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const web = { on: false, code: '', thanks: false, busy: false, api: null };

  const css = document.createElement('style');
  css.textContent = '.buy-code { font-family: var(--mono); letter-spacing: 0.06em; white-space: nowrap; user-select: all; -webkit-user-select: all; }';
  document.head.appendChild(css);

  // Back from the checkout page: ?paid=<its id>, or ?paid=no if it was cancelled.
  const paidBack = (() => {
    let q; try { q = new URLSearchParams(location.search); } catch (e) { return null; }
    const v = q.get('paid'); if (v === null) return null;
    q.delete('paid'); try { history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) { /* (only the address bar) */ }
    return v;
  })();

  // The car you last picked that was bought here. The game starts before this
  // file runs and, not knowing it's yours, puts you in the Street GT: this puts
  // you back in it.
  const LAST = 'mt.pro.web.car';
  const pickCar = selectCar;
  selectCar = function (id) {
    pickCar(id);
    if (PRO_CARS.includes(settings.car)) store.set(LAST, settings.car); else store.del(LAST);
  };

  // ---- the game's garage, with the web shop in it --------------------------
  const appBuy = askBuyCar;
  askBuyCar = function (id) { if (web.on && !shopPlugin()) askBuyCarWeb(id); else appBuy(id); };
  const appGarage = renderGarage;
  renderGarage = function () {
    appGarage();
    if (!web.on || shopPlugin()) return;
    const c = carById(game.preview || settings.car);
    $('g-buy').textContent = 'Buy the ' + c.name + ' · ' + PRICE;
    $('g-restore').hidden = false;
    for (const s of document.querySelectorAll('#g-pro .price')) s.textContent = PRICE;
  };
  const appRestore = $('g-restore').onclick;
  $('g-restore').onclick = function (e) { if (web.on && !shopPlugin()) askWebRestore(); else if (appRestore) return appRestore.call(this, e); };

  // ---- what this browser owns ----------------------------------------------
  function cached() { const l = store.get('mt.pro.web', null); return Array.isArray(l) ? l.filter(id => PRO_CARS.includes(id)) : []; }
  function whenStarted(fn, tries = 0) { if (game.car) fn(); else if (tries < 600) setTimeout(() => whenStarted(fn, tries + 1), 50); }
  whenStarted(() => {
    for (const id of cached()) shop.owned.add(id);
    const last = store.get(LAST, null);
    if (last && shop.owned.has(last) && settings.car === 'street') selectCar(last);
    carsChanged();
  });
  // The shop's list of what this browser owns, and its purchase code.
  function owned(p) {
    const cars = ((p && p.cars) || []).filter(id => PRO_CARS.includes(id)), had = shop.owned, fresh = cars.filter(id => !had.has(id));
    web.code = (p && p.code) || ''; shop.owned = new Set(cars); store.set('mt.pro.web', cars);
    if (!game.car) return;
    carsChanged(); // a refunded car goes back in the garage
    if (!fresh.length) return;
    const id = fresh[fresh.length - 1];
    if (web.thanks || game.state === 'garage') { game.preview = null; selectCar(id); if (game.state === 'garage') { showroomCar(); renderGarage(); } }
    if (web.thanks) { web.thanks = false; SFX.medal('gold'); thanks(id); }
  }

  // ---- talking to the shop (Firebase Cloud Functions) -----------------------
  function load(file) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SDK + file; s.onload = resolve; s.onerror = () => reject(new Error('Could not load ' + file));
      document.head.appendChild(s);
    });
  }
  async function connect() {
    if (paidBack === 'no') toast('Payment cancelled. Nothing was taken.');
    const user = await window.claude.use('user').catch(() => null); // (once online.js has signed in)
    if (!user || !window.firebase || !firebase.auth().currentUser) return;
    await load('firebase-functions-compat.js');
    const uid = firebase.auth().currentUser.uid, fns = firebase.app().functions(PAYMENTS.region || 'europe-west2');
    if (cfg.emulators) fns.useEmulator('127.0.0.1', 5001);
    const call = (name, data) => fns.httpsCallable(name, { timeout: 30000 })(data).then(r => r.data, e => {
      const err = new Error((e && e.message) || 'The shop didn’t answer'); err.code = String((e && e.code) || 'unavailable').replace(/^functions\//, ''); throw err;
    });
    web.api = {
      checkout: car => call('checkout', { car, back: location.origin + location.pathname }),
      redeem: code => call('redeem', { code }),
    };
    web.on = true;
    if (paidBack && paidBack !== 'no') { web.thanks = true; toast('Payment received. Your car is on its way…'); }
    firebase.firestore().doc('purchases/' + uid).onSnapshot(d => {
      const p = { cars: (d.exists && Array.isArray(d.get('cars')) && d.get('cars')) || [], code: (d.exists && d.get('code')) || '' };
      whenStarted(() => owned(p));
    }, () => {});
    whenStarted(() => { if (game.state === 'garage') renderGarage(); });
  }
  connect().catch(e => console.warn('MushtaqTrack: the web shop is off.', e));

  // ---- the screens ------------------------------------------------------------
  function thanks(id) {
    const c = carById(id);
    openModal(`<div class="eyebrow">Thank you</div><h2>The ${escapeHtml(c.name)} is yours!</h2>
      <p class="empty-note">It’s in your garage, ready to drive, in this browser.</p>
      ${web.code ? `<p class="empty-note">Your purchase code is <b class="buy-code">${escapeHtml(web.code)}</b>. Keep it somewhere safe: in another browser, or if this one forgets you, <b>Restore purchases</b> in the garage with this code brings your Pro cars back.</p>` : ''}
      <div class="row"><button class="btn primary" id="m-done">Drive it</button></div>`);
    $('m-done').onclick = () => { closeModal(); if (game.state === 'menu') openGarage(); };
  }
  // The shop's own words for what went wrong (it writes them for players), or ours.
  function problem(e, fallback) {
    return e && e.message && e.code && !/internal|unavailable|unknown|deadline|cancelled|unauthenticated/.test(e.code) ? e.message : fallback;
  }
  function askBuyCarWeb(id) {
    const c = carById(id), price = escapeHtml(PRICE);
    openModal(`<div class="eyebrow">Pro car</div><h2>${escapeHtml(c.name)}</h2>
      <p class="empty-note">${escapeHtml(c.cls)} · ${Math.round(c.vmax * 3.6 * SPEEDO)} km/h. Pro cars are much quicker than the others, so their times go on a separate <b>Pro leaderboard</b>.</p>
      <p class="empty-note">A one-off purchase of <b>${price}</b>, paid by card on Stripe’s secure checkout page. It’s yours in this browser, and your purchase code brings it to your others. (In the iPhone and iPad app, Pro cars are bought through the App Store.)</p>
      <p class="modal-err" id="m-buy-err" hidden></p>
      <div class="row"><button class="btn primary" id="m-buy">Buy for ${price}</button><button class="btn" id="m-restore">I have a purchase code</button><button class="btn" id="m-done">Not now</button></div>`);
    $('m-done').onclick = closeModal; $('m-restore').onclick = askWebRestore;
    $('m-buy').onclick = async () => {
      const b = $('m-buy'), er = $('m-buy-err'); if (web.busy) return;
      web.busy = true; er.hidden = true; b.textContent = 'Opening the checkout…';
      const done = () => { web.busy = false; if (b.isConnected) b.textContent = 'Buy for ' + PRICE; };
      try {
        const r = await web.api.checkout(id); if (!r || !r.url) throw new Error();
        location.assign(r.url); setTimeout(done, 5000); // (for coming back with the Back button)
      } catch (e) { done(); er.textContent = problem(e, 'The checkout didn’t open. Try again in a moment.'); er.hidden = false; }
    };
  }
  function askWebRestore() {
    if (!web.api) return;
    openModal(`<div class="eyebrow">Pro cars</div><h2>Restore purchases</h2>
      ${web.code && shop.owned.size ? `<p class="empty-note">Your purchase code is <b class="buy-code">${escapeHtml(web.code)}</b>. Use it to bring your Pro cars to another browser.</p>` : ''}
      <p class="empty-note">Bought Pro cars in another browser? Enter that purchase code to have them in this one too.</p>
      <div class="field"><label for="m-code">Purchase code</label><input id="m-code" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKLM"></div>
      <p class="modal-err" id="m-code-err" hidden></p>
      <div class="row"><button class="btn primary" id="m-redeem">Restore</button><button class="btn" id="m-done">Close</button></div>`);
    $('m-done').onclick = closeModal;
    const go = async () => {
      const code = $('m-code').value.trim(), er = $('m-code-err'), b = $('m-redeem');
      if (!code) { er.textContent = 'Type in your purchase code.'; er.hidden = false; return; }
      if (web.busy) return; web.busy = true; er.hidden = true; b.textContent = 'Please wait…';
      try {
        const r = await web.api.redeem(code); owned(r); closeModal();
        toast(shop.owned.size ? 'Purchases restored' : 'That code has no Pro cars yet.');
      } catch (e) { er.textContent = problem(e, 'That didn’t work. Try again in a moment.'); er.hidden = false; }
      web.busy = false; if (b.isConnected) b.textContent = 'Restore';
    };
    $('m-redeem').onclick = go; $('m-code').onkeydown = e => { if (e.key === 'Enter') go(); };
    $('m-code').focus();
  }
})();
