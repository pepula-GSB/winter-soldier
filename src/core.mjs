import { WEP, PAS, MAXW, MAXP, ULT } from './config.mjs';
import { ECON } from './balance.mjs';

export const STEP = 1 / 60;
export const MAX_FRAME_SECONDS = 0.25;
export const NET_VERSION = 6;
export const COUNTDOWN_SECONDS = 3;
export const WQ = [0, .08, .17, .30];
export const PQ = [0, .15, .30, .50];
export const own = (table, key) => typeof key === 'string' && Object.hasOwn(table, key);
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const finite = (v, fallback = 0) => typeof v === 'number' && Number.isFinite(v) ? v : fallback;
export const effectiveLevel = (p, k) => own(p.p || {}, k) ? p.p[k] + finite(p.pq?.[k]) : 0;
// Preserve the old cooldown curve at normal levels; never allow a permanent dash.
export const dashCooldown = p => Math.max(.4, 1.6 * (1 - .2 * effectiveLevel(p, 'pack')));

// Only the authoritative host or solo client advances the pre-game clock.
// A suspended tab cannot jump straight into combat on its first resumed frame.
export function advanceCountdown(remaining,seconds){
  const next=clamp(finite(remaining),0,COUNTDOWN_SECONDS)-clamp(finite(seconds),0,MAX_FRAME_SECONDS);
  return next<1e-8?0:next;
}

export function tickCountdown(state,seconds,authority=true){
  if(!authority||state.state!=='countdown')return false;
  state.countdown=advanceCountdown(state.countdown,seconds);
  if(state.countdown>0)return false;
  state.state='play';return true;
}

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
  const offer=[];
  const equipped=item=>item.kind==='w'?!!p.w[item.k]:!!p.p[item.k];
  const take=predicate=>{
    const candidates=pool.filter(predicate);
    if(!candidates.length)return;
    const item=candidates[Math.min(candidates.length-1,Math.floor(random()*candidates.length))];
    pool.splice(pool.indexOf(item),1);offer.push(item);
  };
  // One choice improves the current build; one offers a weapon when space exists.
  // Randomize the card order so there is no "always click slot 1" exploit.
  take(equipped);
  if(Object.keys(p.w).length<MAXW)take(o=>o.kind==='w'&&!equipped(o));
  else if(!offer.some(o=>o.kind==='w'))take(o=>o.kind==='w');
  while(offer.length<3&&pool.length)take(()=>true);
  for(let i=offer.length-1;i>0;i--){const j=Math.min(i,Math.floor(random()*(i+1)));[offer[i],offer[j]]=[offer[j],offer[i]]}
  const luck=1+ECON.luckRarity*effectiveLevel(p,'luck');
  for(const item of offer){
    const x=random()/luck;
    item.r=x<.025?3:x<.10?2:x<.32?1:0;
  }
  return offer.length ? offer : [{ kind: 'm', k: 'mug', r: 0 }];
}

export function maxedItems(p) {
  return Object.values(p.w||{}).filter(v=>v>=5).length+
    Object.entries(p.p||{}).filter(([k,v])=>own(PAS,k)&&v>=PAS[k].max).length;
}
export function upgradePool(p){
  const pool=[];
  for(const [k,l] of Object.entries(p.w||{}))if(own(WEP,k)&&l<5)pool.push(['w',k]);
  for(const [k,l] of Object.entries(p.p||{}))if(own(PAS,k)&&l<PAS[k].max)pool.push(['p',k]);
  return pool;
}
export function applyUpgrade(p,kind,k,rarity=0){
  if(kind==='w'){
    if(!own(WEP,k))return false;
    const l=p.w[k]||0;if(l>=5||(!l&&Object.keys(p.w).length>=MAXW))return false;
    p.w[k]=l+1;
    if(rarity){p.wq??={};p.wq[k]=Math.round(((p.wq[k]||0)+WQ[rarity])*100)/100}
  }else if(kind==='p'){
    if(!own(PAS,k))return false;
    const l=p.p[k]||0;if(l>=PAS[k].max||(!l&&Object.keys(p.p).length>=MAXP))return false;
    p.p[k]=l+1;
    if(rarity){p.pq??={};p.pq[k]=Math.round(((p.pq[k]||0)+PQ[rarity])*100)/100}
    if(k==='hp'){
      const extra=Math.round(ECON.hpBoost*(1+PQ[rarity]));
      p.mhp+=extra;p.hp=Math.min(p.mhp,p.hp+ECON.hpHeal+extra-ECON.hpBoost);
    }
  }else return false;
  return true;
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
