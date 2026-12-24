import { test } from 'node:test';
import assert from 'node:assert/strict';
import {engine} from '../tools/engine_harness.mjs';
test('host enforces a real offer, rarity, sequence and exactly one upgrade',()=>{
 const e=engine();
 e.run('S.state="level";const p=me();p.pk=2;const offer=ensureOffer(p);const choice=offer[0];');
 assert.equal(e.run('ensureOffer(p)===offer'),true);
 assert.equal(e.run('applyPick(p,choice.kind,choice.k,(choice.r+1)%4,p.ps)'),false);
 assert.equal(e.run('applyPick(p,"m","mug",0,p.ps)'),false);
 assert.equal(e.run('applyPick(p,choice.kind,choice.k,choice.r,p.ps+1)'),false);
 assert.equal(e.run('applyPick(p,choice.kind,choice.k,choice.r,0)'),true);
 assert.equal(e.run('p.pk'),1);
 assert.equal(e.run('p.ps'),1);
 assert.equal(e.run('applyPick(p,choice.kind,choice.k,choice.r,0)'),false);
});

test('remote player cannot teleport, and unauthenticated messages are ignored',()=>{
 const e=engine();
 e.run('NET.mode="host";NET.started=true;const p=newPlayer("remote","Remote",{},"kar");S.pl.push(p);const c={peer:"remote",send(){}};NET.conns.set("remote",c);');
 e.run('onHostData({peer:"remote"},{t:"in",x:1,z:0,j:1,dj:0,ds:1})');
 assert.equal(e.run('p.input'),undefined);
 e.run('onHostData(c,{t:"in",x:9999,z:9999,j:1,dj:0,ds:0})');
 assert.equal(e.run('p.x'),0);
 assert.ok(e.run('Math.hypot(p.input.x,p.input.z)')<=1+1e-9);
 e.run('remoteMove(p,1/60)');
 assert.ok(e.run('Math.hypot(p.x,p.z)')<=.101);
 assert.equal(e.run('p.jc'),1);
 e.run('remoteMove(p,1/60)');
 assert.equal(e.run('p.jc'),1);
 e.now(1000);
 const old=e.run('p.x');
 e.run('remoteMove(p,1/60)');
 assert.equal(e.run('p.x'),old);
 e.run('S.state="level";p.pk=1;const a=ensureOffer(p)[0];onHostData(c,{t:"pick",kind:a.kind,k:a.k,r:a.r})');
 assert.equal(e.run('p.pk'),1);
 e.run('onHostData(c,{t:"pick",kind:a.kind,k:a.k,r:a.r,seq:0})');
 assert.equal(e.run('p.pk'),0);
});

test('ultimate via chest is deferred until the DJ party ends',()=>{
 const e=engine();
 e.run('const p=me();p.w={kar:5,mp40:5};S.state="level";openChest(p,{g:2,x:0,z:0});');
 assert.equal(e.run('S.state'),'play');
 assert.equal(e.run('p.ultPick'),1);
 for(let i=0;i<2521;i++)e.run('festoTick(1/60)');
 assert.equal(e.run('S.festo'),null);
 e.advance(1/60);
 assert.equal(e.run('S.state'),'level');
});

test('moving and upgrading across an eight-minute high-load solo simulation',()=>{
 const e=engine(32);
 e.run('const p=me();p.w={kar:5,mg42:5,gren:5,flame:5};p.p={dmg:5,rate:5,mag:4,pack:3,regen:4};p.pq={pack:2.55};p.ult="whistle";');
 e.run(`for(let i=0;i<480*60;i++){
  // Scripted movement + invulnerability for exercising late-game paths.
  p.inv=1;K.KeyD=Math.sin(S.t*.15)>0?1:0;K.KeyA=1-K.KeyD;K.KeyS=Math.cos(S.t*.17)>0?1:0;K.KeyW=1-K.KeyS;K.ShiftLeft=1;
  if(S.state==="level"){while(p.pk>0){const a=ensureOffer(p)[0];if(!applyPick(p,a.kind,a.k,a.r,p.ps))throw Error("stuck level");}S.state="play"}
  update(1/60);
  if(i%600===0&&!(Number.isFinite(S.score)&&Number.isFinite(p.hp)&&S.en.every(x=>Number.isFinite(x.hp)&&Number.isFinite(x.x)&&Number.isFinite(x.z))))throw Error("invalid world state at "+i);
 }`);
 assert.ok(e.run('S.t')>=479.99);
 assert.ok(e.run('S.kills')>100);
 assert.ok(e.run('S.lvl')>1);
 assert.ok(e.run('S.en.length')<=700);
});

test('boss always drops chest even if chest slots are full; helper has a cooldown',()=>{
 const e=engine();
 e.run('S.chests=Array.from({length:4},()=>({x:1,z:1,g:0}));S.boss=spawn("boss");S.boss.hp=0;kill(S.boss);');
 assert.equal(e.run('S.tier'),1);
 assert.equal(e.run('S.chests.length'),4);
 assert.equal(e.run('S.chests.filter(c=>c.boss).length'),1);
 e.run('S.tier=2;recruit("rifle",me())');
 // Use first actual helper key rather than assuming a localized label.
 e.run('if(!S.h)recruit(Object.keys(HELP)[0],me());');
 assert.ok(e.run('!!S.h'));
 e.run('S.h.hp=1;hurtHelper(100);');
 assert.equal(e.run('S.h'),null);
 e.run('recruit(Object.keys(HELP)[0],me())');
 assert.equal(e.run('S.h'),null);
 e.run('S.t=S.hReadyAt;recruit(Object.keys(HELP)[0],me())');
 assert.ok(e.run('!!S.h'));
});
