import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MISSIONS,MINIBOSSES,ENCOUNTER_RULES,chooseDifferent,fitsEncounter,readEncounters,packEncounters,enemyWeights,ENEMIES} from '../src/balance.mjs';
import {engine} from '../tools/engine_harness.mjs';

const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
function setup(seed=42){
 const e=engine(seed);
 e.run(`const p=me();p.w={};S.spawnT=-10000;S.bossNext=Infinity;S.krNext=Infinity;S.eventNext=Infinity;S.miniNext=Infinity;`);
 return e;
}
test('encounter selection avoids repeats, preserves ordinary waves, leaves a boss buffer',()=>{
 assert.equal(chooseDifferent(['a','b'],'a',()=>0),'b');
 assert.equal(fitsEncounter(80,120,30),true);
 assert.equal(fitsEncounter(85,120,30),false);
 for(const k of Object.keys(MINIBOSSES)){
  assert.equal(ENEMIES[k].max,1);
  assert.equal(Object.hasOwn(enemyWeights(1000,12),k),false);
 }
});
test('ordinary wave pressure is budgeted during optional objectives, boss timing unchanged',()=>{
 for(const mode of ['ordinary','mission','mini']){
  const e=setup();
  e.run(`S.t=40;S.spawnT=-100;S.bossNext=120;${mode==='mission'?"startMission('storm')":mode==='mini'?"startMini('iceguard')":''};spawner(.5)`);
  const mul=mode==='mission'?ENCOUNTER_RULES.eventWaveMul:mode==='mini'?ENCOUNTER_RULES.miniWaveMul:1;
  near(e.run('S.spawnT+100'),e.run('waveProfile(S.t,NP()).rate*.5')*mul);
  assert.equal(e.run('S.bossNext'),120);
 }
});
test('supply drop is shared capture progress, not multiplied by players; leaving decays progress',()=>{
 const e=setup();
 e.run(`p.hp=40;S.gems.push({x:0,z:0,v:11,pull:false});const ally=newPlayer('ally','Ally',{},'kar');ally.hp=50;ally.w={};S.pl.push(ally);
 startMission('supply');const m=S.mission;const a=m.sites[0];p.x=ally.x=a.x;p.z=ally.z=a.z;missionTick(2);`);
 near(e.run('m.progress'),2);
 e.run('p.x=ally.x=a.x+6;missionTick(1)');near(e.run('m.progress'),1.4);
 e.run('p.x=ally.x=a.x;missionTick(4.6)');assert.equal(e.run('S.mission'),null);
 near(e.run('p.hp'),62);near(e.run('ally.hp'),72);near(e.run('p.buff'),8);
 assert.equal(e.run('S.xp'),10);assert.equal(e.run('S.gems[0].pull'),true);assert.ok(e.run('S.eventNext>S.t'));
 e.run('missionTick(100)');assert.equal(e.run('S.xp'),10);
});
test('cookie caches require three different locations and pay exactly once',()=>{
 const e=setup();
 e.run("startMission('cookies');const m=S.mission;const sites=m.sites");
 assert.equal(e.run('sites.length'),3);
 assert.ok(e.run('sites.every(o=>Math.hypot(o.x,o.z)<=ARENA-4)'));
 assert.ok(e.run('sites.every((o,i)=>sites.every((q,j)=>i===j||Math.hypot(o.x-q.x,o.z-q.z)>=5))'));
 e.run('p.x=sites[0].x;p.z=sites[0].z;missionTick(.1);missionTick(.1)');
 assert.equal(e.run('m.progress'),1);assert.equal(e.run('S.xp'),3);
 e.run('p.x=sites[1].x;p.z=sites[1].z;missionTick(.1)');
 assert.equal(e.run('m.progress'),2);assert.equal(e.run('S.xp'),6);
 e.run('p.x=sites[2].x;p.z=sites[2].z;missionTick(.1)');
 assert.equal(e.run('S.mission'),null);assert.equal(e.run('S.xp'),MISSIONS.cookies.xp);
});
test('failed capture pays nothing; party suppresses hazards but keeps the deadline; boss has precedence',()=>{
 const e=setup();
 e.run("startMission('supply');missionTick(31)");
 assert.equal(e.run('S.mission'),null);assert.equal(e.run('S.xp'),0);
 e.run("startMission('storm');S.festo={pre:1};const left=S.mission.left;encounterTick(2)");
 near(e.run('S.mission.left'),e.run('left-2'));assert.equal(e.run('S.hazards.length'),0);
 e.run("S.festo=null;S.boss=spawn('boss');encounterTick(1)");
 assert.equal(e.run('S.mission'),null);assert.equal(e.run('S.xp'),0);
});
test('storm warning is telegraphed; jumping or leaving avoids damage; standing still freezes',()=>{
 for(const escape of ['jump','move','stay']){
  const e=setup();
  e.run("startMission('storm');missionTick(1);const h=S.hazards[0]");
  assert.equal(e.run('S.hazards.length'),1);
  assert.equal(e.run('p.hp'),100);
  if(escape==='jump')e.run('p.y=1.2');
  if(escape==='move')e.run('p.x=h.x+4');
  e.run('hazardTick(.5)');
  assert.equal(e.run('p.hp'),100);
  e.run('hazardTick(.7)');
  assert.equal(e.run('S.hazards.length'),0);
  assert.equal(e.run('p.hp<100'),escape==='stay');
  assert.equal(e.run('p.frz>0'),escape==='stay');
 }
 const e=setup();e.run("startMission('storm');for(let i=0;i<180;i++)missionTick(.1)");
 assert.equal(e.run('S.mission'),null);
 assert.equal(e.run('S.xp'),MISSIONS.storm.xp);assert.equal(e.run('S.hazards.length'),0);
});
test('scheduler starts only one encounter, defers for bosses and preserves bossNext',()=>{
 const e=setup();
 e.run('S.t=80;S.lvl=7;S.bossNext=90;S.eventNext=0;S.miniNext=0;encounterTick(1/60)');
 assert.equal(e.run('!!S.mission||!!S.mini'),false);
 e.run('S.bossNext=200;encounterTick(1/60)');
 assert.equal(e.run('!!S.mission'),true);assert.equal(e.run('S.mini'),null);
 assert.equal(e.run("startMini('iceguard')"),false);
 assert.equal(e.run('S.bossNext'),200);
 e.run('finishMission(false);encounterTick(1/60)');
 assert.equal(e.run('!!S.mini'),true);assert.equal(e.run('S.mission'),null);
 assert.equal(e.run('S.bossNext'),200);
});
test('miniboss defeat pays one fixed upgrade without increasing difficulty or changing boss time',()=>{
 const e=setup();
 e.run("S.bossNext=120;startMini('iceguard');const mb=S.mini;p.w={kar:1};gridBuild2();hit(mb,1e6,0,0,p)");
 assert.equal(e.run('S.mini'),null);assert.equal(e.run('S.tier'),0);assert.equal(e.run('S.bossNext'),120);
 assert.equal(e.run('S.chests.length'),1);assert.equal(e.run('S.chests[0].fixed'),1);
 near(e.run('S.gems.reduce((n,g)=>n+g.v,0)'),e.run("killXP('iceguard',false,1)"));
 e.run('openChest(p,S.chests[0])');assert.equal(e.run('p.w.kar'),2);
});
test('miniboss timeout is safe and pays nothing; full loot slots convert reward to XP',()=>{
 const e=setup();
 e.run("startMini('nutcaptain');const mb=S.mini;encounterTick(30)");
 assert.equal(e.run('S.mini'),null);assert.equal(e.run('mb.hp'),0);assert.equal(e.run('S.kills'),0);assert.equal(e.run('S.chests.length'),0);
 const c=setup();c.run("S.chests=Array.from({length:4},()=>({g:1,boss:true,x:1,z:1}));startMini('nutcaptain');const mb=S.mini;gridBuild2();hit(mb,1e6,0,0,p)");
 assert.equal(c.run('S.chests.length'),4);
 assert.ok(c.run('S.chests.every(c=>c.boss)'));
 near(c.run('S.gems.reduce((n,g)=>n+g.v,0)'),c.run("killXP('nutcaptain',false,1)+10"));
});
test('ice guardian casts a marked frost pulse, nutcracker marshal fires a fan',()=>{
 const i=setup();
 i.run("startMini('iceguard');const e=S.mini;e.x=0;e.z=2;e.cd=0;e.sp=0;e.dmg=0");
 i.advance(1/60);assert.equal(i.run('S.hazards.length'),1);
 assert.ok(i.run('S.hazards[0].owner===e.id&&S.hazards[0].rad===4.1'));
 i.run('hit(e,1e6,0,0,p)');assert.equal(i.run('S.hazards.length'),0);
 const n=setup();
 n.run("startMini('nutcaptain');const e=S.mini;e.x=0;e.z=9;e.cd=0;e.sp=0;e.dmg=0");
 for(let j=0;j<52;j++)n.advance(1/60);
 assert.equal(n.run('S.nb.length'),3);
 assert.equal(n.run('new Set(S.nb.map(b=>b.vx)).size'),3);
});
test('actual host snapshots synchronize objectives, warnings, and miniboss HP for clients',()=>{
 const host=setup(),client=setup(43);
 host.run("startMission('storm');missionTick(1)");
 let packet=host.run('JSON.stringify(snap())');
 client.run(`NET.mode='client';applySnap(JSON.parse(${JSON.stringify(packet)}))`);
 assert.equal(client.run('S.mission.kind'),'storm');assert.equal(client.run('S.hazards.length'),1);
 assert.equal(client.run('S.xp'),host.run('Math.floor(S.xp)'));
 host.run("finishMission(false);startMini('iceguard');S.mini.hp=S.mini.mhp*.4");
 packet=host.run('JSON.stringify(snap())');
 client.run(`applySnap(JSON.parse(${JSON.stringify(packet)}))`);
 assert.equal(client.run('S.mission'),null);assert.equal(client.run('S.mini.type'),'iceguard');
 near(client.run('S.mini.hp/S.mini.mhp'),.4);near(client.run('S.miniLeft'),ENCOUNTER_RULES.miniTime);
});
test('packet decoding bounds array lengths, timers and HP; unknown kinds ignored',()=>{
 const p=readEncounters({m:[1,'__proto__',999,999,[]],b:[2,'unknown',999,999],h:Array(40).fill([1,1000,-1000,99,99])});
 assert.equal(p.mission,null);assert.equal(p.mini,null);
 assert.equal(p.hazards.length,ENCOUNTER_RULES.maxHazards);
 assert.ok(p.hazards.every(x=>x.x===60&&x.z===-60&&x.rad===4.5&&x.left===2));
 assert.deepEqual(readEncounters(packEncounters({mission:null,mini:null,hazards:[]})),{mission:null,mini:null,hazards:[]});
});
