// Fixed-step real combat engine, deterministic input bots, no invulnerability.
// Rendering/audio and tree collisions are stubbed; not a human or device performance test.
import {engine} from './engine_harness.mjs';
const horizon=Number(process.argv[2])||240;
const synergy=process.argv.includes('--evolutions');
for(const starter of ['kar','mp40','stg']){
 const e=engine(103);
 e.run(`S.pl=[newPlayer("me","Bot",{}, "${starter}")];const p=me();let first=0,bossAt=0,killAt=0,peak=0;let tx=0,tz=0;const focused=${synergy};const starterKey="${starter}"`);
 e.run(`for(let i=0;i<${horizon}*60&&S.state!=='end';i++){
  if(S.state==='level'){while(p.pk>0){const a=ensureOffer(p).sort((a,b)=>{const value=o=>{const base=o.kind==='u'?1:o.kind==='w'?(p.w[o.k]?5:4)+o.r*.2:o.kind==='p'?(['dmg','rate','mag','hp','regen'].includes(o.k)?3:2)+o.r*.25:0;if(focused&&o.kind==='p'&&(p.p[o.k]||0)<3&&Object.keys(p.w).some(w=>EVOLUTIONS[w].p===o.k))return 8+o.r*.25;if(focused&&o.kind==='w'&&p.w[o.k]&&(o.k===starterKey||p.p[EVOLUTIONS[o.k].p]))return 7+o.r*.2;return base};return value(b)-value(a)})[0];if(!applyPick(p,a.kind,a.k,a.r,p.ps))throw Error('offer rejected')}S.state='play'}
  if(i%12===0){
   let vx=0,vz=0,nearest=Infinity;
   for(const a of S.en){const dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz)||.01;if(d<nearest)nearest=d;if(d<7){const w=(7-d)*.27;vx+=dx/d*w;vz+=dz/d*w}}
   let best=null,priority=Infinity;for(const a of [...S.gems,...S.chests,...(p.hp<p.mhp*.8?S.mugs:[])]){const d=Math.hypot(a.x-p.x,a.z-p.z);if(d<priority){priority=d;best=a}}
   if(best&&nearest>2.7){const dx=best.x-p.x,dz=best.z-p.z,d=Math.hypot(dx,dz)||1;vx+=dx/d*1.35;vz+=dz/d*1.35}
   if(Math.hypot(p.x,p.z)>43){vx-=p.x*.10;vz-=p.z*.10}
   joy.x=vx;joy.y=vz;K.ShiftLeft=nearest<2.8;K.Space=nearest<1.6&&i%60<12;
   if(p.ult&&!p.ultCd&&nearest<5)useUlt(p);
  }
  update(1/60);
  if(!first&&S.lvl>1)first=S.t;if(!bossAt&&S.boss)bossAt=S.t;if(!killAt&&S.tier>0)killAt=S.t;peak=Math.max(peak,S.en.length);
  if(!Number.isFinite(p.hp)||!Number.isFinite(S.xp))throw Error('Nonfinite state');
 }`);
 console.log(JSON.stringify({starter,focused:synergy,...e.run('({time:Math.round(S.t),hp:Math.round(p.hp),level:S.lvl,kills:S.kills,bosses:S.tier,firstLevel:Math.round(first),firstBossDuration:killAt?Math.round(killAt-bossAt):null,peak,build:p.w,passives:p.p,evolutions:Object.keys(p.w).filter(k=>evolved(p,k))})')}));
}
