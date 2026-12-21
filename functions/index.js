// Selling the Pro cars on the website, by card, through Stripe.
//
// These Cloud Functions are the part that can't run in the browser: they hold
// the Stripe secret key, make each checkout, and are told by Stripe when a
// payment has gone through. The iPhone and iPad app never uses them: it sells
// the Pro cars through Apple, as the App Store requires.
//
//   checkout       (called by webshop.js) makes a Stripe Checkout page for one car
//   stripeWebhook  (called by Stripe)   gives the car once the payment is in, and
//                                       takes it back if it's refunded or disputed
//   redeem         (called by webshop.js) brings a purchase code's cars to this browser
//
// What's kept, in Cloud Firestore (only these functions write it):
//   purchases/<player id>  {cars, code}  what that browser owns (it can read its own)
//   wallets/<code>         {cars, uids}  each purchase code's cars, and the players using it
//   orders/<checkout id>   {uid, car, code, status, pi}  each checkout, for refunds and support
// A player id is a browser's Firebase anonymous sign-in. Each buyer gets a
// purchase code the first time they open a checkout; entering it in another
// browser (Restore purchases) adds that browser to the code.
//
// Setting it up: see "Selling the Pro cars on the website" in README.md.
'use strict';
const crypto = require('crypto');
const { setGlobalOptions, logger } = require('firebase-functions/v2');
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret, defineString, defineInt, defineBoolean } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const Stripe = require('stripe');

initializeApp();
const db = getFirestore();
// europe-west2 is London. The website's webshop.js names the same region.
setGlobalOptions({ region: 'europe-west2', maxInstances: 5 });

// The secrets, kept in Google Cloud Secret Manager (firebase functions:secrets:set).
const STRIPE_SECRET_KEY = defineSecret('STRIPE_SECRET_KEY');
const STRIPE_WEBHOOK_SECRET = defineSecret('STRIPE_WEBHOOK_SECRET');
// The settings, in functions/.env.
const SITE_URL = defineString('SITE_URL', { default: 'https://rauf-mushtaq.github.io/mushtaqtrack/' });
const PRICE = defineInt('PRICE', { default: 99 }); // in pence (or cents), tax included
const CURRENCY = defineString('CURRENCY', { default: 'gbp' });
// Stripe Managed Payments: Stripe is then the seller of record, and works out,
// charges and pays the VAT and sales taxes in every country. It has to be
// switched on in the Stripe Dashboard first.
const MANAGED_PAYMENTS = defineBoolean('MANAGED_PAYMENTS', { default: true });

// The Pro cars (the same ids and names as CARS in index.html).
const CARS = {
  jet: 'Sunstreak', aurora: 'Lumen X', shade: 'Nightshade', aurum: 'Aurum', vortex: 'Vortex',
  retro: 'Vaporline', raider: 'Dune Raider', comet: 'Ice Comet', rocket: 'Rocket Kart', agent: 'Silver Agent',
};
// Stripe's tax code for a video game, downloaded, with permanent rights.
const TAX_CODE = 'txcd_10201000';
const MAX_BROWSERS = 10; // the most browsers one purchase code can be used in

let stripeClient = null;
function stripe() {
  if (!stripeClient) {
    // (With the Firebase emulators, a stand-in for Stripe can be named for testing.)
    const mock = process.env.FUNCTIONS_EMULATOR === 'true' && process.env.STRIPE_MOCK_PORT;
    stripeClient = new Stripe(STRIPE_SECRET_KEY.value(), mock ? { host: '127.0.0.1', port: Number(mock), protocol: 'http' } : {});
  }
  return stripeClient;
}

// Purchase codes: 12 letters and digits, without the easily confused ones (I, O, 0, 1).
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() {
  let s = '';
  for (let i = 0; i < 12; i++) s += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
  return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8);
}
// A code as typed: any case, with or without dashes or spaces.
function cleanCode(text) {
  const s = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s.length !== 12 || [...s].some(ch => !CODE_CHARS.includes(ch))) return null;
  return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8);
}
const union = (a, b) => [...new Set([...(a || []), ...(b || [])])];

// A code's wallet, in a transaction. A wallet that was merged into another (by
// restoring a code in a browser that already had one) points to it.
async function walletIn(t, code) {
  for (let i = 0; code && i < 8; i++) {
    const ref = db.doc('wallets/' + code), w = await t.get(ref);
    if (!w.exists) return null;
    if (!w.get('into')) return { ref, code, cars: w.get('cars') || [], uids: w.get('uids') || [] };
    code = w.get('into');
  }
  return null;
}
// Write a wallet's cars to it and to every browser using it.
function setWallet(t, w, cars, uids) {
  t.set(w.ref, { cars, uids, at: FieldValue.serverTimestamp() }, { merge: true });
  for (const u of uids) t.set(db.doc('purchases/' + u), { cars, code: w.code }, { merge: true });
}

// Where to come back to after the checkout: the game's own page on the site.
function backTo(asked) {
  const site = new URL(SITE_URL.value());
  let u;
  try { u = new URL(String(asked || '')); } catch (e) { u = site; }
  const local = process.env.FUNCTIONS_EMULATOR === 'true' && /^(localhost|127\.0\.0\.1)$/.test(u.hostname);
  if (!local && (u.origin !== site.origin || !u.pathname.startsWith(site.pathname))) u = site;
  return u.origin + u.pathname;
}

exports.checkout = onCall({ secrets: [STRIPE_SECRET_KEY] }, async req => {
  const uid = req.auth && req.auth.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'The game isn’t connected. Reload the page and try again.');
  const car = req.data && req.data.car, name = Object.prototype.hasOwnProperty.call(CARS, car) ? CARS[car] : null;
  if (!name) throw new HttpsError('invalid-argument', 'That isn’t one of the Pro cars.');
  // This browser's purchase code, made the first time.
  const w = await db.runTransaction(async t => {
    const pref = db.doc('purchases/' + uid), p = await t.get(pref);
    const have = p.exists && p.get('code') ? await walletIn(t, p.get('code')) : null;
    if (have) return have;
    const code = newCode(), ref = db.doc('wallets/' + code);
    t.create(ref, { cars: [], uids: [uid], at: FieldValue.serverTimestamp() });
    t.set(pref, { cars: [], code });
    return { ref, code, cars: [], uids: [uid] };
  });
  if (w.cars.includes(car)) throw new HttpsError('already-exists', 'You already have the ' + name + '. Restore purchases brings it back.');
  const back = backTo(req.data.back);
  const session = await stripe().checkout.sessions.create({
    mode: 'payment',
    line_items: [{
      quantity: 1,
      price_data: {
        currency: CURRENCY.value(), unit_amount: PRICE.value(), tax_behavior: 'inclusive',
        product_data: { name: name + ' (MushtaqTrack Pro car)', description: 'A Pro car for MushtaqTrack on the web, for good.', tax_code: TAX_CODE },
      },
    }],
    client_reference_id: uid,
    metadata: { uid, car, code: w.code },
    success_url: back + '?paid={CHECKOUT_SESSION_ID}',
    cancel_url: back + '?paid=no',
    ...(MANAGED_PAYMENTS.value() ? { managed_payments: { enabled: true } } : {}),
  });
  await db.doc('orders/' + session.id).create({ uid, car, code: w.code, status: 'open', at: FieldValue.serverTimestamp() })
    .catch(() => {}); // (Stripe already said it's paid)
  return { url: session.url };
});

// Give the car of a paid checkout (once, however many times Stripe says so).
async function fulfil(s) {
  const { uid, car, code } = s.metadata || {};
  if (!Object.prototype.hasOwnProperty.call(CARS, car) || !code) return; // not one of the game's
  await db.runTransaction(async t => {
    const oref = db.doc('orders/' + s.id), o = await t.get(oref);
    if (o.exists && o.get('status') !== 'open') return;
    const w = await walletIn(t, code);
    if (w) setWallet(t, w, union(w.cars, [car]), w.uids);
    else logger.error('A paid checkout with no wallet', { session: s.id, code });
    t.set(oref, { uid, car, code, status: 'paid', pi: s.payment_intent || null, paidAt: FieldValue.serverTimestamp() }, { merge: true });
  });
  logger.info('Pro car bought', { session: s.id, car });
}

// Take back the car of a refunded or disputed payment.
async function revoke(pi, why) {
  if (!pi) return;
  const q = await db.collection('orders').where('pi', '==', pi).limit(1).get();
  if (q.empty) return;
  const oref = q.docs[0].ref;
  await db.runTransaction(async t => {
    const o = await t.get(oref);
    if (o.get('status') !== 'paid') return;
    const w = await walletIn(t, o.get('code'));
    if (w) setWallet(t, w, w.cars.filter(c => c !== o.get('car')), w.uids);
    t.update(oref, { status: why, endedAt: FieldValue.serverTimestamp() });
  });
  logger.info('Pro car taken back', { pi, why });
}

exports.stripeWebhook = onRequest({ secrets: [STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET], invoker: 'public' }, async (req, res) => {
  if (req.method !== 'POST') { res.status(405).send('POST only'); return; }
  let event;
  try { event = stripe().webhooks.constructEvent(req.rawBody, req.get('stripe-signature'), STRIPE_WEBHOOK_SECRET.value()); }
  catch (e) { logger.warn('A webhook call that isn’t from Stripe', { error: e.message }); res.status(400).send('Bad signature'); return; }
  try {
    const o = event.data.object;
    if (event.type === 'checkout.session.completed' && o.payment_status === 'paid') await fulfil(o);
    else if (event.type === 'checkout.session.async_payment_succeeded') await fulfil(o);
    else if (event.type === 'charge.refunded' && o.refunded) await revoke(o.payment_intent, 'refunded');
    else if (event.type === 'charge.dispute.created') await revoke(o.payment_intent, 'disputed');
    res.json({ received: true });
  } catch (e) {
    logger.error('Webhook failed (Stripe will try again)', { type: event.type, error: e.message });
    res.status(500).send('Failed');
  }
});

exports.redeem = onCall(async req => {
  const uid = req.auth && req.auth.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'The game isn’t connected. Reload the page and try again.');
  const code = cleanCode(req.data && req.data.code);
  if (!code) throw new HttpsError('invalid-argument', 'That isn’t a purchase code. It looks like ABCD-EFGH-JKLM.');
  return db.runTransaction(async t => {
    const target = await walletIn(t, code);
    if (!target) throw new HttpsError('not-found', 'There are no purchases with that code. Check it and try again.');
    const pref = db.doc('purchases/' + uid), p = await t.get(pref);
    const mine = p.exists && p.get('code') ? await walletIn(t, p.get('code')) : null;
    if (mine && mine.code === target.code) return { cars: target.cars, code: target.code };
    if (!target.uids.includes(uid) && target.uids.length >= MAX_BROWSERS) {
      throw new HttpsError('resource-exhausted', 'That code is already in ' + MAX_BROWSERS + ' browsers, the most it can be. Contact us to move it.');
    }
    // This browser joins the code. Anything it had bought under its own code
    // moves across, with the other browsers that use it.
    const cars = union(target.cars, mine && mine.cars), uids = union(target.uids, mine ? union(mine.uids, [uid]) : [uid]);
    if (mine) t.set(mine.ref, { into: target.code, cars: [], uids: [] }, { merge: true });
    setWallet(t, target, cars, uids);
    return { cars, code: target.code };
  });
});
