import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STEP, makeStepper, partyClock, dashCooldown, makeOffer, matchingOffer, validOfferItem, normalizeInput, nextCooldown, makeTimers } from '../src/core.mjs';
import { WEP, PAS } from '../src/config.mjs';

test('same simulated time at 10, 15, 30, 60 and 120 FPS', () => {
  for (const fps of [10, 15, 30, 60, 120]) {
    const clock = makeStepper();
    let ticks = 0;
    for (let frame = 0; frame < 10 * fps; frame++) clock.advance(1/fps, () => { ticks++; });
    assert.equal(ticks, 600, String(fps));
  }
});

test('long tab suspension is bounded, pausing discards accumulated time', () => {
  const clock = makeStepper();
  assert.equal(clock.advance(120, () => {}), 15);
  clock.advance(STEP*.9, () => {});
  clock.reset();
  assert.equal(clock.advance(STEP*.2, () => {}), 0);
  assert.equal(clock.advance(.2, () => false), 1);
  assert.equal(clock.advance(0, () => {}), 0);
});

test('Festo ends after 42 active seconds without audio', () => {
  const f = { pre: .85, t: 41.15 };
  let starts = 0, end = 0;
  for (let i=0;i<2520;i++) {
    const t = partyClock(f, STEP);
    starts += Number(t.started);
    end += Number(t.ended);
  }
  assert.equal(starts, 1);
  assert.equal(end, 1);
  assert.ok(f.t < 1e-8);
});

test('dash never becomes permanent even with legendary upgrades', () => {
  assert.equal(dashCooldown({p:{},pq:{}}), 1.6);
  assert.ok(dashCooldown({p:{pack:3},pq:{pack:2.55}}) >= .4);
  assert.ok(Math.abs(dashCooldown({p:{pack:1}})-1.28)<1e-9);
});

test('normalized input never exceeds unit speed', () => {
  for (const [x,z] of [[1,1],[9e9,9e9],[-8,4],[Infinity,NaN],[0,0]]) {
    const v = normalizeInput(x,z);
    assert.ok(Math.hypot(v.x,v.z)<=1+1e-10);
  }
});

test('offer respects capacity, levels, unique cards and rarity', () => {
  const p = {w:{kar:5,mp40:5,mg42:5,gren:4},p:{dmg:5,rate:5,spd:5,hp:5,pack:3},pq:{},ultPick:0};
  assert.deepEqual(makeOffer(p,()=>0),[{kind:'w',k:'gren',r:3}]);
  p.w.gren=5;
  assert.deepEqual(makeOffer(p),[{kind:'m',k:'mug',r:0}]);
  p.ultPick=1;
  assert.equal(makeOffer(p).length,4);
  const a=makeOffer({w:{kar:1},p:{}});
  assert.equal(a.length,3);
  assert.equal(new Set(a.map(x=>x.kind+x.k)).size,3);
  assert.ok(a.every(validOfferItem));
});

test('invalid, unoffered and stale choices are rejected', () => {
  const p={ps:8,pk:1,offer:[{kind:'w',k:'kar',r:1}]};
  for (const x of [null,undefined,{}, {kind:'w',k:'constructor',r:1},{kind:'m',k:'mug',r:3},{kind:'p',k:'hp',r:5}]) assert.equal(validOfferItem(x),false);
  assert.equal(matchingOffer(p,8,'w','kar',1),true);
  assert.equal(matchingOffer(p,8,'w','kar',3),false);
  assert.equal(matchingOffer(p,7,'w','kar',1),false);
  assert.equal(matchingOffer(p,8,'m','mug',0),false);
  p.pk=0;
  assert.equal(matchingOffer(p,8,'w','kar',1),false);
});

test('cooldown overshoot is limited, idle never creates unlimited shots', () => {
  assert.equal(nextCooldown(-100,.05), .05-STEP);
  assert.equal(nextCooldown(-.001,.05),.049);
  assert.equal(nextCooldown(-100,.002),STEP);
});

test('timer group cancels both intervals and timeouts', () => {
  let seq=0; const registered=new Map();
  const fake={setTimeout(fn){registered.set(++seq,fn);return seq},setInterval(fn){registered.set(++seq,fn);return seq},clearTimeout(i){registered.delete(i)},clearInterval(i){registered.delete(i)}};
  let calls=0; const timers=makeTimers(fake);
  timers.every(()=>calls++,15);const id=timers.after(()=>calls++,20);
  assert.equal(timers.size,2);
  registered.get(id)();registered.delete(id);assert.equal(calls,1);assert.equal(timers.size,1);
  timers.clear();assert.equal(timers.size,0);assert.equal(registered.size,0);
});
