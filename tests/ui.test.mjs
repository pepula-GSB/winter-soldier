import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {WEP,PAS,ULT,ROLES} from '../src/config.mjs';
import {ICON_KEYS,iconMarkup} from '../src/ui-icons.mjs';
import {NET_VERSION,COUNTDOWN_SECONDS,advanceCountdown,tickCountdown} from '../src/core.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const game=readFileSync(new URL('../src/game.mjs',import.meta.url),'utf8');
const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
test('every equipment, ultimate, role and static icon has unique local artwork',()=>{
 const keys=[...Object.keys(WEP),...Object.keys(PAS),...Object.keys(ULT),...Object.keys(ROLES)];
 assert.equal(new Set(keys.map(iconMarkup)).size,keys.length);
 for(const k of [...keys,...[...html.matchAll(/data-icon="([^"]+)"/g)].map(m=>m[1])]){
  assert.ok(ICON_KEYS.includes(k),k);assert.match(iconMarkup(k),/<(?:path|rect|circle|g|ellipse)/);
  assert.doesNotMatch(iconMarkup(k),/<script|href=|onload=/i);
 }
 assert.equal(keys.length,30);
});
test('menu art is bundled locally and lightweight',()=>{
 const path=new URL('../assets/ui/menu.webp',import.meta.url),b=readFileSync(path);
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.ok(statSync(path).size<350000);
 assert.ok(css.includes("url('assets/ui/menu.webp')"));
});
test('a countdown advances exactly three seconds without stepping combat',()=>{
 for(const fps of [10,30,60,120]){
  const world={state:'countdown',countdown:COUNTDOWN_SECONDS,t:0,score:0,en:[]};
  for(let i=0;i<fps*3-1;i++){assert.equal(tickCountdown(world,1/fps),false);assert.equal(world.state,'countdown')}
  assert.equal(tickCountdown(world,1/fps),true);assert.equal(world.state,'play');
  assert.equal(world.t,0);assert.equal(world.score,0);assert.deepEqual(world.en,[]);
 }
 assert.equal(advanceCountdown(3,120),2.75);
 assert.equal(advanceCountdown(3,-1),3);
});
test('client cannot advance the countdown; host snapshots carry state and remaining time',()=>{
 const world={state:'countdown',countdown:3,t:0};
 for(let i=0;i<300;i++)assert.equal(tickCountdown(world,1/60,false),false);
 assert.equal(world.countdown,3);assert.equal(world.state,'countdown');
 assert.ok(NET_VERSION>=4);
 assert.match(game,/cds:r2\(S.countdown\)/);
 assert.match(game,/\['countdown','play','level','end'\]/);
 assert.match(game,/tickCountdown\(S,dt,NET.mode!=='client'\)/);
 assert.match(game,/if\(S.state==='countdown'\)/);
 assert.match(html,/id="ovCountdown"/);
});
