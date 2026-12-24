// Economy v3: one authoritative set of numerical rules for game and simulation.
// All values are for the fictional game, not real equipment.
export const ECON=Object.freeze({
 hpBoost:22,hpHeal:32,healPickup:28,levelHeal:35,
 damage:.12,rate:.085,speed:.07,magnet:.4,baseMagnet:2.45,
 regen:.45,armor:.08,armorCap:.60,crit:.05,critCap:.40,vamp:.8,
 luckDrop:.28,luckRarity:.12,partyMed:1.35,partyRadio:.12,partyEng:.13,
 buffSpeed:1.23,buffRate:1.28,buffSeconds:16,comboXP:.18,
 frenzySeconds:6,frenzyThreshold:100,frenzyRate:1.65,
 helperTier:2,helperCooldown:75,helperRecovery:1.5,bossFirst:120,bossInterval:105,
 maxGems:480,levelScore:75
});
export const ENEMIES={
 gnome:{max:320,hp:22,sp:2.7,dmg:8,r:.35,sc:.8,xp:1},
 runner:{max:160,hp:15,sp:4.65,dmg:6,r:.3,sc:.65,xp:1.4},
 thrower:{max:40,hp:34,sp:2.6,dmg:6,r:.36,sc:.85,xp:2.8,ranged:1},
 kami:{max:30,hp:19,sp:5.25,dmg:0,r:.34,sc:.8,xp:2.2,kami:1},
 snow:{max:60,hp:110,sp:1.6,dmg:15,r:.6,sc:1,xp:5},
 frost:{max:8,hp:43,sp:3,dmg:5,r:.36,sc:.85,xp:3.5,frost:1},
 healer:{max:6,hp:49,sp:2.45,dmg:4,r:.36,sc:.85,xp:4,healer:1},
 krampus:{max:1,hp:260,sp:7.5,dmg:0,r:.45,sc:1.05,xp:12,krampus:1},
 santa:{max:2,hp:3200,sp:1.9,dmg:24,r:1.3,sc:2.4,xp:105,santa:1},
 boss:{max:3,hp:2200,sp:2.2,dmg:24,r:1.3,sc:3.6,xp:70},
 nut:{max:30,hp:48,sp:2.2,dmg:8,r:.4,sc:1.05,xp:3.6,nut:1},
 iceguard:{max:1,hp:520,sp:2.35,dmg:13,r:.9,sc:1.45,xp:18,mini:1},
 nutcaptain:{max:1,hp:460,sp:2.6,dmg:12,r:.7,sc:1.55,xp:16,mini:1,nut:1}
};
const bounded=(n,l,h)=>Math.max(l,Math.min(h,n));
const party=n=>bounded(Math.floor(n)||1,1,5);
const time=t=>Math.max(0,Number.isFinite(t)?t:0);
export const playerCount=party;
export function xpNeed(level,n=1){
 const l=Math.max(1,Math.floor(level)||1);
 // Shared XP: tune the target for the number of people receiving an upgrade.
 return Math.ceil((l===1?7:Math.round(5+3.1*l+.22*l*l))*(1+.25*(party(n)-1)));
}
export function waveProfile(t,n=1){
 t=time(t);n=party(n);
 const phase=t%120;
 // Alternating pressure and recovery; bosses still arrive independently from the clock.
 const pulse=phase<18?.78:phase<64?1:phase<90?1.18:.82;
 const base=Math.min(24,1.55+t*.018+Math.floor(t/150)*.30+Math.max(0,t-240)*.015);
 return {rate:base*pulse*(1+.30*(n-1)),phase:phase<18?'recovery':phase<64?'wave':phase<90?'surge':'recovery'};
}
export function enemyWeights(t,tier=0){
 t=time(t);
 const f=t%120,surge=f>=64&&f<90,scale=Math.min(1,t/600);
 const runner=t<25?0:.18+(surge?.12:0)+scale*.04,
  thrower=t<38?0:.085+scale*.035,
  kami=t<65?0:.065+(surge?.055:0)+scale*.025,
  snow=t<70?0:.055+scale*.055,
  frost=t<100?0:.026+Math.min(.035,tier*.005),
  healer=t<85?0:.022+Math.min(.024,tier*.004),
  nut=t<110?0:.045+scale*.03;
 return {gnome:1-runner-thrower-kami-snow-frost-healer-nut,runner,thrower,kami,snow,frost,healer,nut};
}
export function drawEnemy(t,tier,random=Math.random){
 let x=random();
 for(const [k,v] of Object.entries(enemyWeights(t,tier))){x-=v;if(x<0)return k}
 return 'gnome';
}
export function enemyScale(t,tier=0,n=1,boss=false){
 t=time(t);tier=Math.max(0,tier);n=party(n);
 const hp=(1+t/850+.105*tier)*(boss?(1+.12*tier)*(1+.72*(n-1)):1+.15*(n-1));
 return {hp,damage:1+t/1750+.075*tier,speed:1+Math.min(.30,t/1400)+Math.min(.26,.025*tier)};
}
export function eliteChance(tier){return tier<2?0:Math.min(.22,.035+(tier-2)*.022)}
export function bossType(tier){return tier%5===4?'santa':'boss'}
export function killXP(type,elite=false,combo=0){
 return ENEMIES[type].xp*(elite?2.45:1)*(1+ECON.comboXP*Math.min(Math.max(0,combo),100)/100);
}
export function dropRates(type,elite,luck=0,n=1){
 const l=1+ECON.luckDrop*Math.max(0,luck),partyBoost=1+.12*(party(n)-1);
 const big=type==='boss'||type==='santa';
 return {heal:Math.min(.32,(type==='snow'?.085:elite?.03:.014)*l*partyBoost),
  buff:big?1:Math.min(.2,(type==='snow'?.065:.006)*l*partyBoost),
  radio:(elite?.035:.0028)*l,magnet:(elite?.042:.004)*l,
  disco:(big?.19:elite?.021:.00055)*l,
  chest:big?1:elite?Math.min(.2,.095*l):0,
  gold:Math.min(.25,(big?.14:.035)*l)};
}
export function chestRoll(g,random=Math.random){
 if(g===2)return 0;if(g===1)return 3;const x=random();return x<.70?1:x<.95?2:3;
}
export function combineGem(gems,gem,limit=ECON.maxGems){
 if(gems.length<limit){gems.push(gem);return}
 // Keep the XP near the kill, rather than banking unrelated loot until the next pickup.
 let best=null,bd=Infinity;
 for(const g of gems){if(g.dead)continue;const d=(g.x-gem.x)**2+(g.z-gem.z)**2;if(d<bd){bd=d;best=g}}
 if(best)best.v+=gem.v;else gems.push(gem);
}


// Optional encounters are intentionally paced independently of regular waves.
// No changes to the underlying XP curve, ordinary drops or boss clock.
export const MISSIONS=Object.freeze({
 supply:{n:'Zrzut zaopatrzenia',en:'Supply drop',duration:30,sites:1,radius:2.8,goal:6,xp:8,score:90},
 cookies:{n:'Zaginione pierniki',en:'Lost gingerbread',duration:34,sites:3,radius:1.6,goal:3,xp:12,score:110},
 storm:{n:'Zamieć lodowa',en:'Ice storm',duration:18,sites:0,radius:0,goal:18,xp:7,score:80}
});
export const MINIBOSSES=Object.freeze({
 iceguard:{n:'Lodowy Strażnik',en:'Ice Guardian'},
 nutcaptain:{n:'Marszałek Orzechów',en:'Nutcracker Marshal'}
});
export const ENCOUNTER_RULES=Object.freeze({
 firstEvent:34,eventJitter:6,eventGap:54,eventGapJitter:24,
 firstMini:76,miniJitter:5,miniTime:30,miniGap:78,miniGapJitter:24,
 bossBuffer:6,maxHazards:8,stormInterval:3.1,supplyHeal:22,supplyBuff:8,
 eventWaveMul:.97,miniWaveMul:.90,earlyMiniHp:.72,miniMinLevel:7,recoverRadius:18,cookiePartial:3
});
export function isMiniboss(k){return typeof k==='string'&&Object.hasOwn(MINIBOSSES,k)}
export function chooseDifferent(keys,last,random=Math.random){
 const pool=keys.filter(k=>k!==last);const list=pool.length?pool:keys;
 return list[Math.floor(random()*list.length)]??null;
}
export function fitsEncounter(t,bossNext,duration){
 return bossNext-t>=duration+ENCOUNTER_RULES.bossBuffer;
}
const tenth=n=>Math.round(n*10)/10;
const safeNum=(v,f=0)=>typeof v==='number'&&Number.isFinite(v)?v:f;
// Transport only display data; authoritative timers, damage, and rewards
// remain in the host world. Clients never send this packet back to the host.
export function packEncounters(s){
 const m=s.mission,b=s.mini;
 return {m:m?[m.id,m.kind,tenth(m.left),tenth(m.progress),m.sites.map(o=>[tenth(o.x),tenth(o.z),o.done?1:0])]:null,
  b:b&&b.hp>0?[b.id,b.type,tenth(s.miniLeft),Math.max(1,Math.round(100*b.hp/b.mhp))]:null,
  h:s.hazards.map(o=>[o.id,tenth(o.x),tenth(o.z),tenth(o.rad),tenth(o.left)])};
}
export function readEncounters(packet,arena=60){
 const q=packet&&typeof packet==='object'?packet:{},arr=v=>Array.isArray(v)?v:[],num=v=>safeNum(v);
 const pos=v=>bounded(num(v),-arena,arena),m=arr(q.m),b=arr(q.b);
 let mission=null,mini=null;
 if(typeof m[1]==='string'&&Object.hasOwn(MISSIONS,m[1])){
  const d=MISSIONS[m[1]],sites=arr(m[4]).filter(Array.isArray).slice(0,d.sites).map(v=>({x:pos(v[0]),z:pos(v[1]),done:v[2]===1}));
  if(sites.length===d.sites)mission={id:num(m[0]),kind:m[1],left:bounded(num(m[2]),0,d.duration),progress:bounded(num(m[3]),0,d.goal),sites};
 }
 if(isMiniboss(b[1]))mini={id:num(b[0]),type:b[1],left:bounded(num(b[2]),0,ENCOUNTER_RULES.miniTime),hp:bounded(num(b[3]),0,100)};
 const hazards=arr(q.h).filter(Array.isArray).slice(0,ENCOUNTER_RULES.maxHazards).map(v=>({id:num(v[0]),x:pos(v[1]),z:pos(v[2]),rad:bounded(num(v[3]),.5,4.5),left:bounded(num(v[4]),0,2)}));
 return {mission,mini,hazards};
}
