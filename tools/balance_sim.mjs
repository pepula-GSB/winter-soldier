// Fast seeded Monte Carlo workload model. This is intentionally NOT the WebGL
// simulation: movement, aim, collision and terrain are represented statistically.
// Run: node tools/balance_sim.mjs --runs 64 --out balance-results.json
import fs from 'node:fs';
import {WEP,PAS,MAXW,MAXP} from '../src/config.mjs';
import {ECON,ENEMIES,xpNeed,enemyWeights,waveProfile,enemyScale,eliteChance,bossType,killXP,dropRates,chestRoll} from '../src/balance.mjs';
import {makeOffer,applyUpgrade,maxedItems,upgradePool,effectiveLevel} from '../src/core.mjs';
const old=JSON.parse(fs.readFileSync(new URL('./balance_baseline.json',import.meta.url)));
const starters=['kar','mp40','stg'],partySizes=[1,3,5],skills=[.72,1,1.25],types=['gnome','runner','thrower','kami','snow','frost','healer','nut'];
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
const prevEcon={hpBoost:25,hpHeal:40,healPickup:30,levelHeal:40,damage:.15,rate:.1,speed:.1,magnet:.6,regen:.6,armor:.1,armorCap:1,crit:.06,critCap:1,vamp:1,luckDrop:.5,partyMed:2,partyRadio:.15,partyEng:.15,buffRate:1.35,helperTier:3};
function oldType(t,tier,r){
 const tb=Math.min(.12,.012*tier);
 if(t>90&&r>.965)return 'frost';if(t>75&&r>.94&&r<=.965)return 'healer';if(t>100&&r>.9&&r<=.94)return 'nut';
 if(t>30&&r<.1+tb)return 'thrower';if(t>60&&r<.18+2*tb)return 'kami';if(t>45&&r<.32)return 'runner';if(t>70&&r<.33+2*tb)return 'snow';return 'gnome';
}
const cache=new Map();
function oldWeights(t,tier){
 const key=t+'|'+tier;if(cache.has(key))return cache.get(key);
 const tb=Math.min(.12,.012*tier),bounds=[0,.1+tb,.18+2*tb,.32,.33+2*tb,.9,.94,.965,1].sort((a,b)=>a-b),w=Object.fromEntries(types.map(k=>[k,0]));
 for(let i=1;i<bounds.length;i++)w[oldType(t,tier,(bounds[i]+bounds[i-1])/2)]+=bounds[i]-bounds[i-1];
 cache.set(key,w);return w;
}
const oldRate=(t,n)=>(Math.round((1+Math.floor(t/75))*(1+.4*(n-1)))+(t>100?.42:0))/Math.max(.2,1-t*.0031);
const oldScale=(t,tier,n,boss=false)=>({hp:1.15**tier*(1+t/800)*(1+.3*(n-1))*(boss?(1+.25*tier)*(1+.4*(n-1)):1),damage:1.09**tier*(1+t/1700),speed:(1+Math.min(t/900,.3))*(1+Math.min(.45,.035*tier))});
const oldXP=(k,elite,combo)=>old.enemies[k].xp*(elite?3:1)*(1+Math.min(combo,100)/250);
const oldNeed=l=>l===1?7:Math.floor(6.5+l*4.6+l*l*.185);
function oldOffer(p,r){
 let pool=[];
 for(const[kind,table,equipped,slots]of[['w',old.WEP,p.w,4],['p',old.PAS,p.p,5]])for(const k in table){const v=equipped[k]||0;if(v<(kind==='w'?5:table[k].max)&&(v||Object.keys(equipped).length<slots))pool.push({kind,k,r:0})}
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 let offer=pool.slice(0,3);
 for(const o of offer){const v=r()/(1+.2*effectiveLevel(p,'luck'));o.r=v<.03?3:v<.11?2:v<.32?1:0}
 return offer.length?offer:[{kind:'m',k:'mug',r:0}];
}
function oldUpgrade(p,kind,k,rr){
 if(kind==='w'){p.w[k]=(p.w[k]||0)+1;p.wq[k]=(p.wq[k]||0)+[0,.12,.25,.45][rr]}
 else{p.p[k]=(p.p[k]||0)+1;p.pq[k]=(p.pq[k]||0)+[0,.25,.5,.85][rr];if(k==='hp'){const a=25+Math.round(25*[0,.25,.5,.85][rr]);p.mhp+=a;p.hp=Math.min(p.mhp,p.hp+40+a-25)}}
}
const oldMax=p=>Object.values(p.w).filter(v=>v>=5).length+Object.values(p.p).filter(v=>v>=5).length;
function dps(k,l,W,density,skill,boss=false){
 const w=W[k],i=l-1,area=rad=>1+Math.min(3.0,density*(rad/2.5)**2*1.6);
 let d;
 if(k==='flame')return w.dps[i]*(boss?.55:area(w.rng[i])*.53)*(.8+skill*.2);
 if(k==='stg')return w.dmg[i]*w.cnt[i]/(w.cd[i]+(w.cnt[i]-1)*.085)*.86;
 d=w.dmg[i]*(w.shots?.[i]||w.cnt?.[i]||1)/w.cd[i];
 if(k==='kar')return d*(boss?1:1+Math.min(.8,density*(w.pierce[i]-1)*.33))*(l>=4?.83:.95);
 if(k==='mp40')return d*.79;
 if(k==='mg42')return d*(boss?.40:1+Math.min(.55,density*.35))*(.23+skill*.14);
 if(k==='gren'||k==='pz')return d*(boss?.72:area(w.rad[i])*.76);
 if(k==='mine')return d*(boss?.43:area(w.rad[i])*.65);
 if(k==='bay')return d*(boss?.32:area(w.rad[i])*.55);
 if(k==='snip')return d*(boss?.95:1+Math.min(1.0,density*.45))*.85;
 return d;
}
function power(p,W,E,density,skill,boss){
 const L=k=>effectiveLevel(p,k),mul=(1+E.damage*L('dmg'))*(1+E.rate*L('rate'))*(1+Math.min(E.critCap,E.crit*L('crit'))*.85)*(p.buff>0?E.buffRate:1);
 let d=0;for(const[k,l]of Object.entries(p.w))d+=dps(k,l,W,density,skill,boss)*(1+(p.wq[k]||0));
 const bullets=Object.keys(p.w).some(k=>['kar','mp40','stg','mg42','snip'].includes(k));
 return d*mul*(bullets?1+.075*L('fire')+(boss?0:.095*L('ric')):1)*(p.ult?1.12:1)*(p.radio?1+E.partyRadio:1);
}
function pick(p,offer,W,E,r,style,skill){
 const trait={dmg:1.1,rate:.96,spd:.65,hp:.65,mag:.85,regen:.62,armor:.72,fire:.67,ric:.65,crit:.65,vamp:.85,pack:.48,luck:.61};
 let best=null,value=-Infinity;
 for(const o of offer){
  let x=0;
  if(o.kind==='m')x=p.hp<p.mhp*.65?1.3:.05;
  else if(o.kind==='w'){
   const v=p.w[o.k]||0,delta=dps(o.k,v+1,W,.75,skill,false)-(v?dps(o.k,v,W,.75,skill,false):0);
   x=(v?1.03:.42)+delta/54+(v>=3?.22:0)+(o.r*.22);
   if(!v&&Object.keys(p.w).length===1)x+=.28;
   if(style===1)x+=.24;if(style===2&&['bay','mine','flame'].includes(o.k))x+=.36;
  }else{
   const v=p.p[o.k]||0;x=trait[o.k]+(v?.19:0)+o.r*.13;
   if(['hp','regen','armor','vamp','spd','pack'].includes(o.k)&&style===2)x+=.40;
   if((o.k==='regen'||o.k==='vamp'||o.k==='hp')&&p.hp<p.mhp*.65)x+=.50;
   if(o.k==='mag'&&v===0)x+=.26;
   if(Object.keys(p.w).length<2&&style===1)x-=.23;
  }
  x+=r()*.47;if(x>value){best=o;value=x}
 }
 return best;
}
function run(version,seed,start,n,skill,horizon=720){
 const modern=version==='new',r=rng(seed),W=modern?WEP:old.WEP,E=modern?ECON:prevEcon,en=modern?ENEMIES:old.enemies;
 const need=modern?(lvl=>xpNeed(lvl,n)):oldNeed,rate=modern?(t=>waveProfile(t,n).rate):(t=>oldRate(t,n)),
  scale=modern?enemyScale:oldScale,weights=modern?enemyWeights:oldWeights,xpOf=modern?killXP:oldXP,
  eliteOf=modern?eliteChance:t=>t<2?0:Math.min(.25,.025*t),offer=modern?makeOffer:oldOffer,
  apply=modern?applyUpgrade:oldUpgrade,maxed=modern?maxedItems:oldMax;
 const p=Array.from({length:n},(_,i)=>({w:{[i?starters[(starters.indexOf(start)+i)%3]:start]:1},p:{},wq:{},pq:{},hp:100,mhp:100,style:(seed+i)%3,buff:0,radio:n>1&&i%3!==2,ult:false}));
 const q=Object.fromEntries(types.map(k=>[k,0]));let xp=0,lvl=1,tier=0,killTotal=0,bossHP=0,bossNext=120,bossStarted=0,bossTimes=[],firstLevel=0,last=0,peak=0,combo=0,dropCount=0,firstUlt=0,full=0,helper=false;
 const milestones={};
 function upgrade(who){
  const o=pick(who,offer(who,r),W,E,r,who.style,skill);if(!o)return;
  if(o.kind==='m')who.hp=Math.min(who.mhp,who.hp+E.levelHeal);else apply(who,o.kind,o.k,o.r);
  if(!who.ult&&maxed(who)>=2){who.ult=true;if(!firstUlt)firstUlt=last}
 }
 function chest(who,big,elite){
  const gold=r()<(modern?(big?.14:.035):big?.2:.05),num=modern?chestRoll(gold?1:0,r):gold?5:(()=>{const v=r();return v<.55?1:v<.88?2:3})();
  for(let i=0;i<num;i++){const pool=modern?upgradePool(who):[...Object.keys(who.w).filter(k=>who.w[k]<5).map(k=>['w',k]),...Object.keys(who.p).filter(k=>who.p[k]<old.PAS[k].max).map(k=>['p',k])];
   if(!pool.length){who.hp=Math.min(who.mhp,who.hp+E.levelHeal);continue}const [kind,k]=pool[Math.floor(r()*pool.length)];apply(who,kind,k,0)}
  if(!who.ult&&maxed(who)>=2){who.ult=true;if(!firstUlt)firstUlt=last}
 }
 for(let t=1;t<=horizon;t++){
  last=t;const s=scale(t,tier,n,false),spawn=rate(Math.max(0,t-5))*(.82+.36*r()),w=weights(Math.max(0,t-5),tier),elite=eliteOf(tier);
  if(t>5)for(const k of types)q[k]=Math.min(en[k].max,q[k]+spawn*w[k]);
  let count=0,totalHP=0;for(const k of types){count+=q[k];totalHP+=q[k]*en[k].hp*s.hp*(1+elite*(modern?1.6:2))}
  peak=Math.max(peak,count);const density=cap(count/(n*10),.07,1.75);
  const crowdDps=p.reduce((a,x)=>a+power(x,W,E,density,skill,false),0)*(.63+.18*skill)*(.88+.24*r())+(helper?45+12*tier:0);
  if(t>=bossNext&&bossHP<=0){const k=bossType(tier);bossHP=en[k].hp*scale(t,tier,n,true).hp;bossStarted=t;bossNext=Infinity}
  const share=bossHP>0?cap(.63-count/(n*115),.24,.63):0;
  if(bossHP>0){
   const bDps=p.reduce((a,x)=>a+power(x,W,E,density,skill,true),0)*(.54+.17*skill)*share*(.9+.2*r())+(helper?10:0);
   bossHP-=bDps;
   if(bossHP<=0){const k=bossType(tier);tier++;bossTimes.push(t-bossStarted);xp+=(modern?en[k].xp:60)*(.78+.18*skill);chest(p[Math.floor(r()*n)],true,false);bossNext=t+(modern?ECON.bossInterval:120);if(tier>=E.helperTier)helper=true}
  }
  const ratio=totalHP?cap(crowdDps*(1-share)/totalHP,0,1):0;let kills=0,earned=0,heals=0,buffs=0,eliteChests=0;const luck=Math.max(...p.map(x=>effectiveLevel(x,'luck')));
  for(const k of types){
   const v=q[k]*ratio;q[k]-=v;kills+=v;earned+=v*((1-elite)*xpOf(k,false,combo)+elite*xpOf(k,true,combo));
   const drop=modern?dropRates(k,false,luck,n):{heal:(k==='snow'?.12:.012)*(1+.5*luck),buff:(k==='snow'?.1:.007)*(1+.5*luck),chest:0};heals+=v*drop.heal;buffs+=v*drop.buff;eliteChests+=v*elite*(modern?.095*(1+E.luckDrop*luck):.12*(1+.5*luck));
  }
  killTotal+=kills;combo=Math.max(0,Math.min(100,combo+(kills>=.6?kills:-12)));
  const mag=p.reduce((a,x)=>a+effectiveLevel(x,'mag'),0)/n,pickup=cap(.48+.21*skill+.048*mag-(count/n)*.0025,.24,.94);
  xp+=earned*pickup;
  while(xp>=need(lvl)){xp-=need(lvl);lvl++;if(!firstLevel)firstLevel=t;for(const who of p)upgrade(who)}
  if(!full&&p.every(x=>Object.keys(x.w).length===4&&Object.keys(x.p).length===5))full=t;
  dropCount+=heals;
  if(r()<Math.min(1,eliteChests*.8))chest(p[Math.floor(r()*n)],false,true);
  // One-second workload estimate: collision pressure grows with unhandled enemies,
  // with independent avoidance ability and protection. Cooperative role healing
  // is approximated, not a literal revive simulation.
  const alive=p.filter(x=>x.hp>0);
  for(const who of p){
   const L=k=>effectiveLevel(who,k);
   const threat=(count/n)**1.11*.013 + (bossHP>0?.23:0)+(q.thrower+q.nut+q.frost)/(n*45);
   const defense=(1-Math.min(E.armorCap,E.armor*L('armor')))*(n>1?1-E.partyEng*.55:1);
   const hurt=threat*s.damage*defense/(skill*(1+E.speed*L('spd')+.07*L('pack')))*(.55+.90*r());
   const gain=E.regen*L('regen')+Math.min(E.vamp*L('vamp'),kills/n*L('vamp')*.5)+(n>1?(modern?.38:.70)*(n-1)/2:0);
   who.hp=Math.min(who.mhp,who.hp-hurt+gain);if(who.buff>0)who.buff--;
  }
  if(r()<Math.min(.95,heals*.80)){const who=p.reduce((a,b)=>a.hp/a.mhp<b.hp/b.mhp?a:b);who.hp=Math.min(who.mhp,who.hp+E.healPickup)}
  if(r()<Math.min(.95,buffs*.75)){p[Math.floor(r()*n)].buff=modern?ECON.buffSeconds:20}
  // A downed member costs tempo and is treated as revived only when teammates survive.
  if(p.every(x=>x.hp<=0))break;
  if(n>1)for(const who of p)if(who.hp<=0&&alive.length&&r()<.20*skill)who.hp=who.mhp*.4;
  if([120,240,480,720].includes(t))milestones[t]={lvl,bosses:tier,alive:p.filter(x=>x.hp>0).length,strong:p.reduce((a,x)=>a+power(x,W,E,.8,skill,false),0)/n};
 }
 return {last,lvl,tier,killTotal,peak,firstLevel,firstUlt,full,bossTimes,dropCount,milestones};
}
const count=Number(process.argv[process.argv.indexOf('--runs')+1])||48,horizon=720;
const out=process.argv.includes('--out')?process.argv[process.argv.indexOf('--out')+1]:null;
const median=a=>{if(!a.length)return null;const t=[...a].sort((x,y)=>x-y);return Math.round(t[Math.floor(t.length/2)]*10)/10};
function summarize(rows){
 const at=t=>rows.filter(r=>r.last>=t).length/rows.length;
 return {runs:rows.length,medianSeconds:median(rows.map(r=>r.last)),survive4m:+at(240).toFixed(3),survive8m:+at(480).toFixed(3),survive12m:+at(720).toFixed(3),medianFirstLevel:median(rows.map(r=>r.firstLevel).filter(Boolean)),medianLevelAt2m:median(rows.map(r=>r.milestones[120]?.lvl).filter(Boolean)),medianLevelAt8m:median(rows.map(r=>r.milestones[480]?.lvl).filter(Boolean)),medianBosses:median(rows.map(r=>r.tier)),medianFirstBossSeconds:median(rows.map(r=>r.bossTimes[0]).filter(Boolean)),medianFirstUlt:median(rows.map(r=>r.firstUlt).filter(Boolean)),medianPeakEnemies:median(rows.map(r=>r.peak)),fullBuildRate:+(rows.filter(r=>r.full).length/rows.length).toFixed(3)};
}
const result={method:'Seed-matched, one-second aggregate workload Monte Carlo; not a spatial or human-playtest replay.',horizon,runsPerCell:count,versions:{}};
for(const version of ['old','new']){
 const all=[],cells=[],byStart={};
 for(const n of partySizes)for(const start of starters)for(const skill of skills){
  const rows=[];for(let i=0;i<count;i++)rows.push(run(version,(i+1)*1013+n*117+starters.indexOf(start)*13+Math.round(skill*100),start,n,skill,horizon));
  all.push(...rows);cells.push({n,start,skill,...summarize(rows)});(byStart[start]??=[]).push(...rows);
 }
 result.versions[version]={all:summarize(all),starters:Object.fromEntries(Object.entries(byStart).map(([k,a])=>[k,summarize(a)])),parties:{},cells};
 // Party breakdown computed directly, not by averaging medians.
 for(const n of partySizes){const offset=partySizes.indexOf(n)*starters.length*skills.length*count;result.versions[version].parties[n]=summarize(all.slice(offset,offset+starters.length*skills.length*count))}
 console.log(version,JSON.stringify(result.versions[version].all),JSON.stringify(result.versions[version].starters));
}
if(out)fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
