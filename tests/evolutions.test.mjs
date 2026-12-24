import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WEP,PAS,EVOLUTIONS,evolved,evolutionInfo} from '../src/config.mjs';
import {engine} from '../tools/engine_harness.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function setup(k,active=true){
 const e=engine(97),passive=EVOLUTIONS[k].p;
 e.run(`const p=me();p.w={${k}:5};p.p={${passive}:${active?3:2}};S.spawnT=-1000;S.bossNext=Infinity;S.krNext=Infinity;
 function enemy(x,z,type='gnome',hp=10000){const e=spawn(type);Object.assign(e,{x,z,hp,mhp:hp,sp:0,dmg:0,el:0,kx:0,kz:0});gridBuild2();return e}`);
 return e;
}
test('all ten recipes use real levels, unique existing passives and no extra collection slots',()=>{
 assert.deepEqual(Object.keys(EVOLUTIONS),Object.keys(WEP));
 assert.equal(new Set(Object.values(EVOLUTIONS).map(e=>e.p)).size,10);
 for(const [k,e] of Object.entries(EVOLUTIONS)){
  assert.ok(PAS[e.p].max>=3);
  const p={w:{[k]:4},p:{[e.p]:3},wq:{[k]:99},pq:{[e.p]:99}};
  assert.equal(evolved(p,k),false);
  assert.equal(evolutionInfo(p,'w',k,true).unlocks,true);
  p.w[k]=5;p.p[e.p]=2;
  assert.equal(evolved(p,k),false);
  assert.equal(evolutionInfo(p,'p',e.p,true).unlocks,true);
  p.p[e.p]=3;
  assert.equal(evolved(p,k),true);
  assert.equal(evolutionInfo(p,'w',k,true).unlocks,false);
  assert.equal(evolutionInfo(p,'w',k).active,true);
 }
});
test('host level selection unlocks exactly once, and chest upgrades use the same path',()=>{
 const e=setup('kar',false);
 e.run(`const events=[];fx=(...a)=>events.push(a);S.state='level';p.pk=1;p.offerSeq=p.ps;p.offer=[{kind:'p',k:'crit',r:0}]`);
 assert.equal(e.run("applyPick(p,'p','crit',0,p.ps)"),true);
 assert.equal(e.run("evolved(p,'kar')"),true);
 assert.equal(e.run("events.filter(e=>e[0]==='banner'&&e[1].includes('Ewolucja')).length"),1);
 assert.equal(e.run("applyPick(p,'p','crit',0,p.ps)"),false);
 assert.equal(e.run("events.filter(e=>e[0]==='banner'&&e[1].includes('Ewolucja')).length"),1);
 const c=setup('mp40',false);
 c.run(`const events=[];fx=(...a)=>events.push(a);openChest(p,{g:0,x:0,z:0});`);
 assert.equal(c.run("evolved(p,'mp40')"),true);
 assert.equal(c.run("events.filter(e=>e[0]==='banner'&&e[1].includes('Ewolucja')).length"),1);
});
test('Kar98k tags evolved shots; real collision gives the heavy-target bonus only',()=>{
 const e=setup('kar');
 e.run("const target=enemy(0,2);weapons(p,1/60)");
 assert.ok(e.run("S.bul.length===2&&S.bul.every(b=>b.evo==='kar')"));
 for(const elite of [0,1]){
  const c=setup('kar');
  c.run(`const target=enemy(0,2);target.el=${elite};p.w={};p.p={};shoot(0,46,100,1,.38,p,false,'kar');`);
  for(let i=0;i<6;i++)c.advance(1/60);
  near(c.run('10000-target.hp'),elite?135:100);
 }
});
test('MP40 cooldown bonus only when moving, no effect before recipe completes',()=>{
 for(const active of [false,true])for(const moving of [false,true]){
  const e=setup('mp40',active);
  e.run(`enemy(0,2);p.moving=${moving};weapons(p,0)`);
  near(e.run('p.cd.mp40'),.12*(active&&moving?.8:1));
 }
});
test('StG 44 final shot in each burst pierces and deals extra damage',()=>{
 const e=setup('stg');
 e.run("enemy(0,2);for(let i=0;i<5;i++){p.cd.stg=0;weapons(p,0)}");
 assert.equal(e.run('S.bul.length'),5);
 assert.equal(e.run('S.bul.slice(0,4).every(b=>b.pierce===1&&b.dmg===29)'),true);
 assert.equal(e.run('S.bul[4].pierce'),3);
 near(e.run('S.bul[4].dmg'),29*1.2);
});
test('MG42 slow uses actual bullet collision and is excluded on bosses',()=>{
 for(const [type,active] of [['gnome',true],['gnome',false],['boss',true]]){
  const e=setup('mg42',active);
  e.run(`const target=enemy(0,2,'${type}');weapons(p,0);p.w={};`);
  for(let i=0;i<6;i++)e.advance(1/60);
  assert.ok(e.run('target.hp<10000'));
  assert.equal(e.run('target.slow>0'),type==='gnome'&&active);
 }
});
test('evolved grenade detonates and burns; burn never stacks and retains source',()=>{
 const e=setup('gren');
 e.run("const target=enemy(0,3);weapons(p,0);p.w={};");
 assert.ok(e.run("S.proj.every(q=>q.evo==='gren')"));
 for(let i=0;i<40;i++)e.advance(1/60);
 assert.ok(e.run('target.burn>0'));
 near(e.run('target.bdps'),91*.12);
 assert.ok(e.run('target.burnBy===p'));
 e.run('ignite(target,91*.06,2,null)');
 near(e.run('target.bdps'),91*.12);
 assert.ok(e.run('target.burnBy===p'));
});
test('Panzerschreck explosion grants crowd control, not a boss stun',()=>{
 const e=setup('pz');
 e.run("const target=enemy(0,2),boss=enemy(1,2,'boss');weapons(p,0);p.w={}");
 assert.ok(e.run("S.proj.every(q=>q.evo==='pz')"));
 for(let i=0;i<20;i++)e.advance(1/60);
 assert.ok(e.run('target.hp<10000&&target.stun>0'));
 assert.equal(e.run('boss.stun>0'),false);
});
test('bayonet healing is bounded to 2 HP once per second, even with multiple kills',()=>{
 const e=setup('bay');
 e.run("p.hp=50;enemy(0,1,'gnome',1);enemy(1,0,'gnome',1);weapons(p,0)");
 near(e.run('p.hp'),52);
 e.run("enemy(-1,0,'gnome',1);p.cd.bay=0;weapons(p,0)");
 near(e.run('p.hp'),52);
 e.run("S.t=1;enemy(0,-1,'gnome',1);p.cd.bay=0;weapons(p,0)");
 near(e.run('p.hp'),54);
});
test('evolved mines have shorter arming time and greater trigger radius',()=>{
 for(const active of [false,true]){
  const e=setup('mine',active);
  e.run("weapons(p,0);p.w={};const mine=S.mines[0];enemy(0,1.3)");
  near(e.run('mine.arm'),active?.25:.6);
  near(e.run('mine.trigger'),active?1.2:.55);
  for(let i=0;i<40;i++)e.advance(1/60);
  assert.equal(e.run('S.mines.length'),active?0:1);
 }
});
test('evolved sniper turns once to a new priority target; no extra ricochet loop',()=>{
 const e=setup('snip');
 e.run("const a=enemy(0,2,'frost'),b=enemy(4,2,'healer'),c=enemy(2,2);weapons(p,0);const bullet=S.bul[0];p.w={}");
 assert.equal(e.run('bullet.evo'),'snip');
 for(let i=0;i<8;i++)e.advance(1/60);
 assert.equal(e.run('bullet.evo'),null);
 near(e.run('bullet.dmg'),270*.65);
 assert.ok(e.run('bullet.hit.has(a)&&bullet.hit.has(b)'));
 assert.equal(e.run('guidedTurn(bullet,b)'),false);
});
test('flame evolution heals only while hitting and is independent of frame rate',()=>{
 for(const active of [false,true]){
  const e=setup('flame',active);
  e.run("p.hp=50;weapons(p,1)");
  near(e.run('p.hp'),50);
  e.run("enemy(0,2);enemy(0,3);for(let i=0;i<60;i++)weapons(p,1/60)");
  near(e.run('p.hp'),50+(active?.8:0));
 }
});
