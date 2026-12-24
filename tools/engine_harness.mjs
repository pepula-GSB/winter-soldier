// Exercise the actual browser simulation/host handlers with rendering and sound
// replaced by no-ops. No duplicate game rules in a separate test engine.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as config from '../src/config.mjs';
import * as core from '../src/core.mjs';
import * as balance from '../src/balance.mjs';
const source=readFileSync(new URL('../src/game.mjs',import.meta.url),'utf8');
const section=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i,a);return source.slice(i,j)};
export function engine(seed=17) {
  let now=0;
  const math=Object.create(Math);
  math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
  const context=vm.createContext({...config,...core,...balance,Math:math,console,LANG:"pl",FX:{},showEnd(){},performance:{now:()=>now},document:{hidden:false},ARENA:60,BDOOR:{x:12,z:12},rings:[],hModel:null,HATS:[['stahlhelm']],UNIS:[['mantel']],enemyGeometry(){},FXC:{white:[]},emit(){},treePush(){},syncModels(){},clearTransientUI(){},snd(){},fx(){},sendHost(){},banner(){},renderLobby(){},broadcast(){},setTimeout(){},$(id){return {style:{}}},simulation:core.makeStepper(),joy:{id:null,x:0,y:0},jumpQ:false,dashQ:false,bunkerOpen:false});
  vm.runInContext([
    section('const TYPES={','for(const k in TYPES)'),
    'for(const t of Object.values(TYPES))t.mesh={count:0};',
    section('let S;const K={};','// ---------- player model ----------'),
    section('const G=new Map(),CS=2;','// ---------- effects'),
    section('function spawn(type,ang)','// ---------- input ----------'),
    section('let jumpHeld=false,','// ---------- UI ----------'),
    section('function ensureOffer(p)','function options(p)'),
    section('function upgradeWithEvolution(p,kind,k,r=0)','function pick(kind,k,r=0)'),
    section('function onHostData(conn,d)','function startHostGame()'),
    section('function snap(){','function clientTick(dt)'),
    section('function update(dt)','// ---------- render ----------'),
    'const festOn=()=>!!(S.festo&&!(S.festo.pre>0));function endGame(){S.state="end"};',
    'reset();S.pl=[newPlayer("me","Test",{},"kar")];S.state="play";',
  ].join('\n'),context);
  return {run(code){return vm.runInContext(code,context)},advance(dt){now+=dt*1000;return vm.runInContext('update('+dt+')',context)},now(v){now=v}};
}

