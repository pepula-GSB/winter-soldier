// Fixed-step real combat engine, deterministic input bots, no invulnerability.
// Rendering/audio and tree collisions are stubbed; not a human or device performance test.
import {engine} from './engine_harness.mjs';
const horizon=Number(process.argv[2])||240;
const synergy=process.argv.includes('--evolutions');
const hunt=process.argv.includes('--encounters');
const disableEncounters=process.argv.includes('--no-encounters');
const seed=Number(process.argv.find(a=>a.startsWith('--seed='))?.split('=')[1])||103;
for(const starter of ['kar','mp40','stg']){
 const e=engine(seed);
 e.run(`S.pl=[newPlayer("me","Bot",{}, "${starter}")];const p=me();let first=0,bossAt=0,killAt=0,peak=0;let tx=0,tz=0;const focused=${synergy};const objectiveBot=${hunt};const starterKey="${starter}";
 const encounterLog={events:[],minibosses:[]};if(${disableEncounters}){S.eventNext=Infinity;S.miniNext=Infinity}
 const finishM=finishMission,finishB=finishMini;
 finishMission=(win,cancel)=>{if(S.mission)encounterLog.events.push({kind:S.mission.kind,time:Math.round(S.t),win,cancel:!!cancel});finishM(win,cancel)};
 finishMini=(b,win,cancel)=>{if(S.mini===b)encounterLog.minibosses.push({kind:b.type,time:Math.round(S.t),win,cancel:!!cancel});finishB(b,win,cancel)}`);
 e.run(`for(let i=0;i<${horizon}*60&&S.state!=='end';i++){
  if(S.state==='level'){while(p.pk>0){const a=ensureOffer(p).sort((a,b)=>{const value=o=>{const base=o.kind==='u'?1:o.kind==='w'?(p.w[o.k]?5:4)+o.r*.2:o.kind==='p'?(['dmg','rate','mag','hp','regen'].includes(o.k)?3:2)+o.r*.25:0;if(focused&&o.kind==='p'&&(p.p[o.k]||0)<3&&Object.keys(p.w).some(w=>EVOLUTIONS[w].p===o.k))return 8+o.r*.25;if(focused&&o.kind==='w'&&p.w[o.k]&&(o.k===starterKey||p.p[EVOLUTIONS[o.k].p]))return 7+o.r*.2;return base};return value(b)-value(a)})[0];if(!applyPick(p,a.kind,a.k,a.r,p.ps))throw Error('offer rejected')}S.state='play'}
  if(i%12===0){
   let vx=0,vz=0,nearest=Infinity;
   for(const a of S.en){const dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz)||.01;if(d<nearest)nearest=d;if(d<7){const w=(7-d)*.27;vx+=dx/d*w;vz+=dz/d*w}}
   let best=null,priority=Infinity;for(const a of [...S.gems,...S.chests,...(p.hp<p.mhp*.8?S.mugs:[])]){const d=Math.hypot(a.x-p.x,a.z-p.z);if(d<priority){priority=d;best=a}}
   if(objectiveBot){
    const injured=p.hp<p.mhp*.55,healing=S.mugs.filter(o=>Math.hypot(o.x-p.x,o.z-p.z)<12).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
    const m=S.mission;
    if(injured&&healing.length)best=healing[0];
    else if(m&&m.sites.length&&(!injured||p.hp>30)){
     const sites=m.sites.filter(q=>!q.done).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
     if(sites.length){best=sites[0];if(m.kind==='supply'&&Math.hypot(best.x-p.x,best.z-p.z)<1.9)best=null}
    }else if(!injured&&S.mini&&Math.hypot(S.mini.x-p.x,S.mini.z-p.z)>7)best=S.mini;
    for(const h of S.hazards){const dx=p.x-h.x,dz=p.z-h.z,d=Math.hypot(dx,dz);if(d<h.rad+1){const a=d>.05?Math.atan2(dx,dz):i*.17;vx+=Math.sin(a)*3;vz+=Math.cos(a)*3;best=null}}
   }
   if(best&&nearest>2.7){const dx=best.x-p.x,dz=best.z-p.z,d=Math.hypot(dx,dz)||1;vx+=dx/d*1.35;vz+=dz/d*1.35}
   if(Math.hypot(p.x,p.z)>43){vx-=p.x*.10;vz-=p.z*.10}
   joy.x=vx;joy.y=vz;K.ShiftLeft=nearest<2.8;K.Space=nearest<1.6&&i%60<12;
   if(p.ult&&!p.ultCd&&nearest<5)useUlt(p);
  }
  update(1/60);
  if(!first&&S.lvl>1)first=S.t;if(!bossAt&&S.boss)bossAt=S.t;if(!killAt&&S.tier>0)killAt=S.t;peak=Math.max(peak,S.en.length);
  if(!Number.isFinite(p.hp)||!Number.isFinite(S.xp))throw Error('Nonfinite state');
 }`);
 console.log(JSON.stringify({starter,seed,focused:synergy,objectiveBot:hunt,disableEncounters,...e.run('({time:Math.round(S.t),hp:Math.round(p.hp),level:S.lvl,kills:S.kills,bosses:S.tier,firstLevel:Math.round(first),firstBossDuration:killAt?Math.round(killAt-bossAt):null,peak,build:p.w,passives:p.p,evolutions:Object.keys(p.w).filter(k=>evolved(p,k)),encounters:encounterLog})')}));
}
