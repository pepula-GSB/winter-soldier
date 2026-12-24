import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ECON,ENEMIES,waveProfile,enemyWeights,enemyScale,xpNeed,eliteChance,dropRates,chestRoll,combineGem,killXP} from '../src/balance.mjs';
import {makeOffer,maxedItems,upgradePool,applyUpgrade} from '../src/core.mjs';
test('XP curve rises and split-party scaling is bounded',()=>{
 for(let l=1;l<100;l++)for(let n=1;n<=5;n++){assert.ok(xpNeed(l+1,n)>xpNeed(l,n));assert.ok(xpNeed(l,n)>=xpNeed(l,1));assert.ok(xpNeed(l,n)<=2*xpNeed(l,1)+1)}
 assert.equal(xpNeed(1,5),14);assert.equal(xpNeed(1,100),14);
});
test('wave rates and enemy compositions remain finite and bounded',()=>{
 for(let n=1;n<=5;n++)for(let t=0;t<=3600;t+=3){
  const w=waveProfile(t,n);assert.ok(w.rate>0&&w.rate<=24*1.18*(1+.3*(n-1))+1e-8);
  const a=Object.values(enemyWeights(t,Math.floor(t/120)));assert.ok(a.every(x=>x>=0));assert.ok(Math.abs(a.reduce((a,b)=>a+b,0)-1)<1e-8)
 }
 assert.ok(waveProfile(80).rate>waveProfile(95).rate);
 assert.ok(enemyScale(400,3,5,true).hp>enemyScale(400,3,5,false).hp);
 assert.ok(eliteChance(100)<=.22);
});
test('boss rewards are guaranteed; XP and gold reward caps',()=>{
 for(const type of Object.keys(ENEMIES)){
  const r=dropRates(type,true,12,5);assert.ok(Object.values(r).every(x=>x>=0&&x<=1));
  assert.ok(killXP(type,true,100)>killXP(type,false,0));
 }
 assert.equal(dropRates('boss',false).chest,1);assert.equal(dropRates('santa',false).chest,1);
 assert.equal(chestRoll(1),3);assert.equal(chestRoll(0,()=>.2),1);assert.equal(chestRoll(0,()=>.85),2);assert.equal(chestRoll(0,()=>.99),3);
});
test('overflow XP remains conserved and close to its source',()=>{
 const g=[{x:0,z:0,v:1},{x:20,z:0,v:1}];
 combineGem(g,{x:19,z:0,v:4},2);assert.equal(g.length,2);assert.equal(g[0].v,1);assert.equal(g[1].v,5);
});
test('offers progress equipped weapons and give a new weapon option',()=>{
 for(let i=0;i<100;i++){const a=makeOffer({w:{kar:1},p:{}});assert.ok(a.some(o=>o.kind==='w'&&o.k==='kar'));assert.ok(a.some(o=>o.kind==='w'&&o.k!=='kar'));assert.equal(new Set(a.map(o=>o.kind+o.k)).size,a.length)}
});
test('chest pool is owned only; equipment with caps below five counts for ultimate',()=>{
 const p={w:{kar:5,mp40:4},p:{pack:3,mag:3},hp:50,mhp:100};
 assert.equal(maxedItems(p),2);assert.deepEqual(upgradePool(p),[['w','mp40'],['p','mag']]);
 assert.equal(applyUpgrade(p,'p','pack',0),false);
 assert.equal(applyUpgrade(p,'p','hp',0),true);assert.equal(p.mhp,100+ECON.hpBoost);assert.equal(p.hp,50+ECON.hpHeal);
});
