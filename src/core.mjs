import { WEP, PAS, MAXW, MAXP, ULT } from './config.mjs';

export const STEP = 1 / 60;
export const MAX_FRAME_SECONDS = 0.25;
export const NET_VERSION = 2;
export const WQ = [0, .12, .25, .45];
export const PQ = [0, .25, .5, .85];
export const own = (table, key) => typeof key === 'string' && Object.hasOwn(table, key);
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const finite = (v, fallback = 0) => typeof v === 'number' && Number.isFinite(v) ? v : fallback;
export const effectiveLevel = (p, k) => own(p.p || {}, k) ? p.p[k] + finite(p.pq?.[k]) : 0;
// Preserve the old cooldown curve at normal levels; never allow a permanent dash.
export const dashCooldown = p => Math.max(.4, 1.6 * (1 - .2 * effectiveLevel(p, 'pack')));

// Separate the simulation clock from the display clock. A short frame stall is
// recovered with multiple fixed steps; a long suspended tab cannot spiral.
export function makeStepper(step = STEP) {
  let carry = 0;
  return {
    reset() { carry = 0; },
    advance(seconds, tick) {
      carry += clamp(finite(seconds), 0, MAX_FRAME_SECONDS);
      let count = 0;
      while (carry + 1e-9 >= step) {
        carry = Math.max(0, carry - step);
        count++;
        if (tick(step) === false) { carry = 0; break; }
      }
      return count;
    },
  };
}

export function nextCooldown(current, interval) {
  // Carry at most one tick of overshoot, not time spent idle without a target.
  return Math.max(STEP, interval + clamp(finite(current), -STEP, 0));
}

export function partyClock(party, dt) {
  const prior = party.pre;
  let elapsed = Math.max(0, finite(dt));
  if (prior > 0) {
    party.pre = Math.max(0, prior - elapsed);
    elapsed = Math.max(0, elapsed - prior);
  }
  party.t = Math.max(0, party.t - elapsed);
  return { started: prior > 0 && party.pre === 0, ended: party.pre === 0 && party.t <= 1e-9 };
}

export function normalizeInput(x, z) {
  x = clamp(finite(x), -1, 1);
  z = clamp(finite(z), -1, 1);
  const mag = Math.hypot(x, z);
  return mag > 1 ? { x: x / mag, z: z / mag } : { x, z };
}

// Only the host creates offers, once per pending level. Choices are data,
// not callbacks, so the exact same cards and rarities can be sent to a client.
export function makeOffer(p, random = Math.random) {
  if (p.ultPick) return Object.keys(ULT).map(k => ({ kind: 'u', k, r: 0 }));
  const pool = [];
  for (const [kind, table, equipped, slots] of [['w', WEP, p.w, MAXW], ['p', PAS, p.p, MAXP]]) {
    for (const k of Object.keys(table)) {
      const current = own(equipped, k) ? equipped[k] : 0;
      const limit = kind === 'w' ? 5 : table[k].max;
      if (current < limit && (current || Object.keys(equipped).length < slots)) pool.push({ kind, k, r: 0 });
    }
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const offer = pool.slice(0, 3);
  const luck = 1 + .2 * effectiveLevel(p, 'luck');
  for (const item of offer) {
    const x = random() / luck;
    item.r = x < .03 ? 3 : x < .11 ? 2 : x < .32 ? 1 : 0;
  }
  return offer.length ? offer : [{ kind: 'm', k: 'mug', r: 0 }];
}

export function validOfferItem(item) {
  if (!item || typeof item !== 'object') return false;
  const { kind, k, r } = item;
  if (!Number.isInteger(r) || r < 0 || r > 3) return false;
  return (kind === 'w' && own(WEP, k)) || (kind === 'p' && own(PAS, k)) ||
    (kind === 'u' && r === 0 && own(ULT, k)) || (kind === 'm' && k === 'mug' && r === 0);
}
export function matchingOffer(p, seq, kind, k, r) {
  return Number.isInteger(seq) && seq === p.ps && p.pk > 0 &&
    Array.isArray(p.offer) && p.offer.some(o => o.kind === kind && o.k === k && o.r === r);
}

// Cancellable timer group: replacing an animation must clear intervals too.
export function makeTimers(clock = globalThis) {
  const ids = new Map();
  return {
    after(fn, ms) { const id = clock.setTimeout(() => { ids.delete(id); fn(); }, ms); ids.set(id, 'timeout'); return id; },
    every(fn, ms) { const id = clock.setInterval(fn, ms); ids.set(id, 'interval'); return id; },
    cancel(id) { const kind = ids.get(id); if (kind === 'interval') clock.clearInterval(id); else if (kind === 'timeout') clock.clearTimeout(id); ids.delete(id); },
    clear() { for (const [id, kind] of ids) kind === 'interval' ? clock.clearInterval(id) : clock.clearTimeout(id); ids.clear(); },
    get size() { return ids.size; },
  };
}
