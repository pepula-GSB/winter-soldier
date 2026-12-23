// Exercise the actual browser simulation/host handlers with rendering and sound
// replaced by no-ops. No duplicate game rules in a separate test engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as config from '../src/config.mjs';
import * as core from '../src/core.mjs';
const source=readFileSync(new URL('../src/game.mjs',import.meta.url),'utf8');
const section=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i,a);return source.slice(i,j)};
function engine(seed=17) {
  let now=0;
  const math=Object.create(Math);
  math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
  const context=vm.createContext({...config,...core,Math:math,console,performance:{now:()=>now},document:{hidden:false},ARENA:60,BDOOR:{x:12,z:12},rings:[],hModel:null,HATS:[['stahlhelm']],UNIS:[['mantel']],gnome(){},snowman(){},santa(){},krampus(){},nutcracker(){},FXC:{white:[]},emit(){},treePush(){},syncModels(){},clearTransientUI(){},snd(){},fx(){},sendHost(){},banner(){},renderLobby(){},broadcast(){},setTimeout(){},$(id){return {style:{}}},simulation:core.makeStepper(),joy:{id:null,x:0,y:0},jumpQ:false,dashQ:false,bunkerOpen:false});
  vm.runInContext([
    section('const TYPES={','for(const k in TYPES)'),
    'for(const t of Object.values(TYPES))t.mesh={count:0};',
    section('let S;const K={};','// ---------- player model ----------'),
    section('const G=new Map(),CS=2;','// ---------- effects'),
    section('function spawn(type,ang)','// ---------- input ----------'),
    section('let jumpHeld=false,','// ---------- UI ----------'),
    section('function ensureOffer(p)','function options(p)'),
    section('function openChest(p,c)','function pick(kind,k,r=0)'),
    section('function onHostData(conn,d)','function startHostGame()'),
    section('function update(dt)','// ---------- render ----------'),
    'const festOn=()=>!!(S.festo&&!(S.festo.pre>0));function endGame(){S.state="end"};',
    'reset();S.pl=[newPlayer("me","Test",{},"kar")];S.state="play";',
  ].join('\n'),context);
  return {run(code){return vm.runInContext(code,context)},advance(dt){now+=dt*1000;return vm.runInContext('update('+dt+')',context)},now(v){now=v}};
}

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
