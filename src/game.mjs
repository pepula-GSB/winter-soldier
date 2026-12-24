import { uiIcon, iconMarkup } from './ui-icons.mjs';
import { ECON, ENEMIES, xpNeed, waveProfile, drawEnemy, enemyScale, eliteChance, bossType, killXP, dropRates, chestRoll, combineGem, MISSIONS, MINIBOSSES, ENCOUNTER_RULES, isMiniboss, chooseDifferent, fitsEncounter, packEncounters, readEncounters } from './balance.mjs';
import { buildEnemyMesh } from './models.mjs';
import { LANG, LOCALE, trAll, setLang } from './i18n.mjs';
import { WEP, PAS, MAXW, MAXP, ULT, ROLES, SPECIAL, evolved, evolutionInfo } from './config.mjs';
import { STEP, MAX_FRAME_SECONDS, NET_VERSION, COUNTDOWN_SECONDS, tickCountdown, WQ, PQ, own, clamp, finite, effectiveLevel, dashCooldown, makeStepper, nextCooldown, partyClock, normalizeInput, makeOffer, validOfferItem, matchingOffer, makeTimers, maxedItems, upgradePool, applyUpgrade } from './core.mjs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
{
const $=id=>document.getElementById(id);
for(const el of document.querySelectorAll('[data-icon]'))el.append(uiIcon(el.dataset.icon));
let model=null,hModel=null;
const simulation=makeStepper();
const fatal=(pl,en)=>window.dispatchEvent(new CustomEvent('ws-fatal',{detail:{pl,en}}));
const mobileHint=matchMedia('(pointer:coarse)').matches;
const QUALITY={low:{ratio:1,particles:450,eq:0.75},medium:{ratio:1.25,particles:900,eq:1},high:{ratio:1.75,particles:1500,eq:2}};
let quality='auto';try{const q=localStorage.getItem('ws.quality');if(q==='auto'||own(QUALITY,q))quality=q}catch{}
let renderQuality=QUALITY[quality==='auto'?(mobileHint?'medium':'high'):quality];
// ---------- renderer / scene ----------
const wrap=$('wrap');
const R=new THREE.WebGLRenderer({antialias:!mobileHint,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio||1,renderQuality.ratio));R.outputColorSpace=THREE.SRGBColorSpace;wrap.prepend(R.domElement);
const scene=new THREE.Scene();const SKY=0xcdd9e3;scene.background=new THREE.Color(SKY);scene.fog=new THREE.Fog(SKY,16,42);
const cam=new THREE.PerspectiveCamera(50,1,.1,120);
const hemi=new THREE.HemisphereLight(0xe8f0ff,0x7d8a96,1.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0dc,1.8);sun.position.set(4,9,5);scene.add(sun);
const fit=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
addEventListener('resize',fit);fit();
function setQuality(q){const before=renderQuality;quality=q==='auto'||own(QUALITY,q)?q:'auto';renderQuality=QUALITY[quality==='auto'?(mobileHint?'medium':'high'):quality];R.setPixelRatio(Math.min(devicePixelRatio||1,renderQuality.ratio));fit();if(before!==renderQuality)refreshEnemyGeometry();try{localStorage.setItem('ws.quality',quality)}catch{}}
$('quality').value=quality;$('quality').addEventListener('change',()=>setQuality($('quality').value));
R.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();R.setAnimationLoop(null);fatal('Utracono połączenie z grafiką 3D. Odśwież stronę, aby rozpocząć ponownie.','The 3D graphics context was lost. Reload the page to restart.');});
const ARENA=60;
// ---------- geometry helpers ----------
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const Mx=(p=[0,0,0],r=[0,0,0],s=[1,1,1])=>new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s));
function P(g,col,m){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.applyMatrix4(m);const c=new THREE.Color(col),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ico=(r,d=1)=>new THREE.IcosahedronGeometry(r,d),cyl=(t,b,h,s=8)=>new THREE.CylinderGeometry(t,b,h,s),cone=(r,h,s=8)=>new THREE.ConeGeometry(r,h,s);
const MAT=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
// Smooth indexed enemy models; still one instanced draw per enemy type.
const ENEMY_MAT=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:false});
function enemyGeometry(type,detail=renderQuality===QUALITY.low||mobileHint&&renderQuality===QUALITY.medium?.65:1){
 const {positions,colors,indices}=buildEnemyMesh(type,detail),g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
// stylized snowy pine: six star-shaped tiers with drooping branch tips, each capped with snow
function triGeo(tris){const p=new Float32Array(tris.length*9);tris.forEach((t,k)=>{for(let j=0;j<3;j++){p[k*9+j*3]=t[j][0];p[k*9+j*3+1]=t[j][1];p[k*9+j*3+2]=t[j][2]}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.computeVertexNormals();g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(tris.length*6),2));return g}
function pineTier(r,h,y,n,rot){const A=[0,y+h,0],C=[0,y+h*.12,0],rim=[];
 for(let i=0;i<n;i++){const a=rot+i/n*Math.PI*2,tip=i%2===0,rr=tip?r:r*.68,yy=tip?y-h*.06:y+h*.1;rim.push([Math.cos(a)*rr,yy,Math.sin(a)*rr])}
 const T=[];for(let i=0;i<n;i++){const a=rim[i],b=rim[(i+1)%n];T.push([A,b,a]);T.push([C,a,b])}return triGeo(T)}
function snowCap(r,h,y,n,rot){const A=[0,y+h+.035,0],rim=[],T=[];
 for(let i=0;i<n;i++){const a=rot+i/n*Math.PI*2,tip=i%2===0,t=tip?.84:.66,rr=(tip?r:r*.68)*t*1.04,yy=y+h-(h+(tip?h*.06:-h*.1))*t+.035;rim.push([Math.cos(a)*rr,yy,Math.sin(a)*rr])}
 for(let i=0;i<n;i++){const a=rim[i],b=rim[(i+1)%n];T.push([A,b,a])}
 const lo=[];for(let i=0;i<n;i++){const p=rim[i];lo.push([p[0]*.93,p[1]-.07,p[2]*.93])}
 for(let i=0;i<n;i++){const a=rim[i],b=rim[(i+1)%n],c=lo[(i+1)%n],d=lo[i];T.push([a,b,c]);T.push([a,c,d])}
 return triGeo(T)}
function tree(){const L=[];L.push(P(cyl(.12,.26,1.3,7),'#5b3a1e',Mx([0,.65,0])));
 const tiers=[[2.05,1.25,.75],[1.75,1.15,1.35],[1.45,1.05,1.95],[1.15,.95,2.5],[.85,.85,3.0],[.55,.85,3.45]];
 tiers.forEach(([r,h,y],k)=>{const rot=k*.61,n=k<4?14:10,g=['#22472f','#264e33','#2a5537','#2e5c3b','#33633f','#386a44'][k];
  L.push(P(pineTier(r,h,y,n,rot),g,new THREE.Matrix4()));L.push(P(snowCap(r,h,y,n,rot),k%2?'#f4f7fa':'#eef3f8',new THREE.Matrix4()))});
 return mergeGeometries(L)}
function ginger(){const L=[];L.push(P(box(.22,.26,.07),'#a8642c',Mx([0,0,0])));L.push(P(ico(.11,0),'#a8642c',Mx([0,.2,0])));
 L.push(P(box(.18,.03,.075),'#ffffff',Mx([0,.05,0])));return mergeGeometries(L)}
function choco(){const L=[];L.push(P(box(.34,.06,.18),'#4a2a14',Mx([0,0,0])));L.push(P(box(.2,.07,.19),'#b8bcc2',Mx([.09,0,0])));L.push(P(box(.1,.075,.195),'#c8202f',Mx([-.04,0,0])));return mergeGeometries(L)}
function mug(){const L=[];L.push(P(cyl(.12,.11,.22,8),'#c8202f',Mx([0,0,0])));L.push(P(cyl(.1,.1,.02,8),'#6b1a10',Mx([0,.11,0])));L.push(P(box(.05,.12,.04),'#c8202f',Mx([.14,0,0])));return mergeGeometries(L)}
// ---------- world ----------
const SNOW_SRC='assets/tex/snieg.jpg';
const SNOW=(()=>{const t=new THREE.TextureLoader().load(SNOW_SRC);t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.repeat.set((ARENA+30)*2/8,(ARENA+30)*2/8);return t})();
const ground=new THREE.Mesh(new THREE.CircleGeometry(ARENA+30,48),new THREE.MeshLambertMaterial({color:0xffffff,map:SNOW,emissive:0x262a30}));ground.rotation.x=-Math.PI/2;scene.add(ground);
// map border: bright red dashed line on the snow
{const L=[],R=ARENA+.4,N=130;for(let i=0;i<N;i++){const t=(i+.5)/N*Math.PI*2;L.push(P(box(.32,.04,2*Math.PI*R/N*.6),'#e0202a',Mx([Math.cos(t)*R,.03,Math.sin(t)*R],[0,-t,0])))}
 const m=new THREE.Mesh(mergeGeometries(L),new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));scene.add(m)}
const BX=0,BZ=-24,BDOOR={x:BX,z:BZ+3.0};
const TREES=[],TG=new Map(),TC=6;
function addTree(x,z,r){const t={x,z,r};TREES.push(t);const k=(Math.floor(x/TC)+100)*1000+Math.floor(z/TC)+100;let a=TG.get(k);if(!a)TG.set(k,a=[]);a.push(t)}
function treePush(o,rad){const cx=Math.floor(o.x/TC),cz=Math.floor(o.z/TC);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=TG.get((cx+i+100)*1000+cz+j+100);if(!a)continue;
 for(const t of a){const dx=o.x-t.x,dz=o.z-t.z,d=Math.hypot(dx,dz),m=t.r+rad;if(d<m){if(d<1e-4){o.x+=m;continue}o.x=t.x+dx/d*m;o.z=t.z+dz/d*m}}}}
// board-formed concrete texture for the bunker (world-projected UVs, 2 m per tile)
const CONC_SRC='assets/tex/beton.jpg';
const CONC=(()=>{const t=new THREE.TextureLoader().load(CONC_SRC);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})();
function concrete(g,m,tint,tu=2,tv=1,loc=false){g=g.index?g.toNonIndexed():g;if(!loc)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));let u,v;
  if(ay>=ax&&ay>=az){u=p.getX(i);v=p.getZ(i)}else if(ax>=az){u=p.getZ(i);v=p.getY(i)}else{u=p.getX(i);v=p.getY(i)}uv[i*2]=u/tu;uv[i*2+1]=v/tv}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));const c=new THREE.Color(tint),a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));if(loc)g.applyMatrix4(m);return g}
const BRICK_SRC='assets/tex/cegla.jpg';
const BRICK=(()=>{const t=new THREE.TextureLoader().load(BRICK_SRC);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})();
const LB=[],LS=[];
// snow lying on the upward-facing faces of a rock: same facets, lifted a little
function snowTop(g){g.computeBoundingBox();const ct=g.boundingBox.getCenter(new THREE.Vector3()),p=g.attributes.position,o=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3();
 for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.subVectors(c,b).cross(a.clone().sub(b)).normalize();
  if(n.y<.6)continue;for(const v of[a,b,c]){const d=v.clone().sub(ct).normalize();o.push(v.x+d.x*.035,v.y+d.y*.035,v.z+d.z*.035)}}
 if(!o.length)return null;const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(o,3));sg.computeVertexNormals();return sg}
const STONE_SRC='assets/tex/kamien.jpg';
const STONE=(()=>{const t=new THREE.TextureLoader().load(STONE_SRC);t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})();
function bunkerConcrete(){const L=[];L.push(concrete(box(4.4,1.7,3.4),Mx([0,.85,0]),'#ffffff'));L.push(concrete(box(4.9,.35,3.9),Mx([0,1.85,0]),'#c9c9c9'));
 for(const sx of[-1,1])L.push(concrete(box(.5,1.2,.5),Mx([sx*2.3,.6,1.6]),'#d8d8d8'));return mergeGeometries(L)}
function bunker(){const L=[],G='#8d9096',Dk='#6f7378';L.push(P(box(4.95,.12,3.95),'#f4f7fa',Mx([0,2.08,0])));
 L.push(P(box(2.2,.18,.1),'#1a1a1a',Mx([0,1.3,1.72])));L.push(P(box(1.1,1.35,.12),'#2a2622',Mx([0,.68,1.72])));L.push(P(box(1.3,.12,.2),Dk,Mx([0,1.42,1.74])));
 for(let r=0;r<2;r++)for(let i=0;i<7;i++){const x=-2.6+i*.48+(r?.24:0);if(Math.abs(x)<.75)continue;L.push(P(ico(.26,1),'#b8a77a',Mx([x,.16+r*.26,2.15],[0,0,0],[1,.55,.7])))}
 L.push(P(cyl(.04,.04,2.4,6),'#5b3a1e',Mx([1.9,3.1,-1.2])));L.push(P(box(.9,.6,.02),'#c8202f',Mx([2.37,3.75,-1.2])));for(const sd of[-1,1]){const fz=-1.2+sd*.014;L.push(P(cyl(.2,.2,.01,20),'#f4f1ea',Mx([2.37,3.75,fz],[Math.PI/2,0,0])));for(let k=0;k<3;k++){const ang=k*Math.PI/3;L.push(P(box(.03,.3,.01),'#141414',Mx([2.37,3.75,fz+sd*.004],[0,0,ang])));for(const e of[-1,1])for(const bs of[-1,1])L.push(P(box(.022,.07,.01),'#141414',Mx([2.37-Math.sin(ang)*.09*e+Math.sin(ang+bs*.8)*.02*e,3.75+Math.cos(ang)*.09*e-Math.cos(ang+bs*.8)*.0*e+Math.cos(ang+bs*.8)*.02*e,fz+sd*.004],[0,0,ang+bs*.8])))}}
 return mergeGeometries(L)}
{const b=new THREE.Mesh(bunker(),MAT);b.position.set(BX,0,BZ);scene.add(b);const bc=new THREE.Mesh(bunkerConcrete(),new THREE.MeshLambertMaterial({map:CONC,vertexColors:true,flatShading:true}));bc.position.set(BX,0,BZ);scene.add(bc);addTree(BX-1.3,BZ,1.9);addTree(BX+1.3,BZ,1.9)}
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,40,16,1,true),new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(BX,20,BZ);beam.visible=false;scene.add(beam);
const hmark=new THREE.Group();{const gm=new THREE.MeshBasicMaterial({color:0xffc83a,fog:false}),dm=new THREE.MeshBasicMaterial({color:0x8a5a00,fog:false});
 const bar=new THREE.Mesh(new THREE.BoxGeometry(.42,1.25,.42),gm);bar.position.y=1.05;const dot=new THREE.Mesh(new THREE.BoxGeometry(.42,.42,.42),gm);
 const bo=new THREE.Mesh(new THREE.BoxGeometry(.5,1.33,.3),dm);bo.position.set(0,1.05,-.08);const bo2=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.3),dm);bo2.position.z=-.08;
 hmark.add(bar,dot,bo,bo2);hmark.position.set(BX,2.5,BZ);hmark.visible=false;scene.add(hmark)}
function mulberry32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const WR=mulberry32(20261205);

// ---------- landmarks: lakes, ruined village, tank wrecks, hedgehogs, rocks, campfire, supply dump ----------
const FXZ=[],MAPF={trees:[],lakes:[],houses:[],tanks:[],rocks:[],hog:[],fire:null,dump:[]};
function wallCol(x1,z1,x2,z2){const L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.ceil(L/.7));for(let i=0;i<=n;i++)addTree(x1+(x2-x1)*i/n,z1+(z2-z1)*i/n,.42)}
{const W2=mulberry32(77031),L=[],SN='#f4f7fa';
 // frozen lakes (decor, kept free of trees)
 for(const lk of[{x:-31,z:22,r:9},{x:33,z:-33,r:7},{x:-12,z:44,r:5}]){MAPF.lakes.push(lk);FXZ.push({x:lk.x,z:lk.z,r:lk.r+1.6});
  const n=22,pos=[0,.03,0],idx=[],rr=[];for(let i=0;i<n;i++)rr.push(lk.r*(.86+W2()*.22));for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pos.push(Math.cos(a)*rr[i],.03,Math.sin(a)*rr[i]);idx.push(0,((i+1)%n)+1,i+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const ice=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xa9d6ea}));ice.position.set(lk.x,0,lk.z);scene.add(ice);
  const rim=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xdfeef6}));rim.scale.set(1.08,1,1.08);rim.position.set(lk.x,-.01,lk.z);scene.add(rim);
  for(let c=0;c<4;c++){const a=W2()*6,l=lk.r*(.4+W2()*.5);L.push(P(box(.05,.02,l),'#e9f6fb',Mx([lk.x+Math.cos(a)*l*.3,.05,lk.z+Math.sin(a)*l*.3],[0,a,0])))}}
 // ruined village
 function house(cx,cz,w,d,door){MAPF.houses.push({x:cx,z:cz,w,d});FXZ.push({x:cx,z:cz,r:Math.hypot(w,d)/2+1.4});const C=W2()<.5?'#cfc6b8':'#a39a8e',T=.32;
  const sides=[[cx-w/2,cz-d/2,cx+w/2,cz-d/2],[cx+w/2,cz-d/2,cx+w/2,cz+d/2],[cx+w/2,cz+d/2,cx-w/2,cz+d/2],[cx-w/2,cz+d/2,cx-w/2,cz-d/2]];
  sides.forEach((sd,si)=>{const[x1,z1,x2,z2]=sd,len=Math.hypot(x2-x1,z2-z1),ux=(x2-x1)/len,uz=(z2-z1)/len,ang=Math.atan2(ux,uz);const segs=4,sl=len/segs;
   for(let k=0;k<segs;k++){if(si===door&&(k===1||k===2))continue;if(W2()<.12)continue;const h=.7+W2()*1.9,mx=x1+ux*sl*(k+.5),mz=z1+uz*sl*(k+.5);
    LB.push(concrete(box(T,h,sl+.02),Mx([mx,h/2,mz],[0,ang,0]),C==='#cfc6b8'?'#ffffff':'#d2c8bf',2.85,1.9));L.push(P(box(T+.06,.1,sl+.04),SN,Mx([mx,h+.05,mz],[0,ang,0])));wallCol(x1+ux*sl*k,z1+uz*sl*k,x1+ux*sl*(k+1),z1+uz*sl*(k+1))}});
  for(let b=0;b<3;b++){const a=W2()*.6-.3;L.push(P(box(.16,.16,d*(.6+W2()*.4)),'#4a3220',Mx([cx-w/3+b*w/3,.12+W2()*.3,cz],[a,0,W2()*.5])))}
  for(let b=0;b<5;b++)LB.push(concrete(box(.3+W2()*.4,.2+W2()*.3,.3+W2()*.4),Mx([cx+(W2()-.5)*w*.8,.12,cz+(W2()-.5)*d*.8],[0,W2()*3,0]),C==='#cfc6b8'?'#ffffff':'#d2c8bf',2.85,1.9,true))}
 house(27,14,6,5,2);house(37,20,5,5,3);house(30,26,5,6,0);house(40,9,4.5,4,3);
 // fence remains around the village
 for(let i=0;i<9;i++){const x=22+i*2.4,z=31.5;if(i===4)continue;L.push(P(box(.12,.9,.12),'#5b3a1e',Mx([x,.45,z])));if(i<8&&i!==3)L.push(P(box(.06,.12,2.4),'#6b4a2a',Mx([x+1.2,.62,z],[0,Math.PI/2,0])))}
 // tank wrecks (no markings)
 function tank(x,z,rot,tur){MAPF.tanks.push({x,z,rot});FXZ.push({x,z,r:4.2});const G='#4c514b',D='#2c2d2b';
  const T=(px,py,pz,ry=0)=>{const c=Math.cos(rot),sn=Math.sin(rot);return[x+px*c+pz*sn,py,z-px*sn+pz*c]};
  L.push(P(box(2.3,.85,4.4),G,Mx(T(0,.75,0),[0,rot,0])));L.push(P(box(2.36,.08,4.3),SN,Mx(T(0,1.2,-.2),[0,rot,0])));
  for(const sx of[-1,1]){L.push(P(box(.55,.8,4.6),D,Mx(T(sx*1.35,.42,0),[0,rot,0])));for(let w=0;w<5;w++)L.push(P(cyl(.32,.32,.6,8),'#3a3c39',Mx(T(sx*1.35,.36,-1.7+w*.85),[0,rot,Math.PI/2])))}
  L.push(P(box(1.5,.6,1.8),G,Mx(T(0,1.48,-.2),[0,rot+tur,0])));L.push(P(box(1.4,.07,1.6),SN,Mx(T(0,1.81,-.3),[0,rot+tur,0])));
  const bx=Math.sin(rot+tur),bz=Math.cos(rot+tur),[tx,,tz]=T(0,0,-.2);L.push(P(cyl(.08,.1,2.6,8),D,Mx([tx+bx*1.9,1.38,tz+bz*1.9],[Math.PI/2-.12,rot+tur,0])));
  L.push(P(box(.7,.5,.7),'#1c1c1c',Mx(T(.6,.05,1.8),[0,rot,.4])));
  for(let k=-1;k<=1;k++){const[cx2,,cz2]=T(0,0,k*1.5);addTree(cx2,cz2,1.45)}}
 tank(-22,-30,.6,.9);tank(10,42,-1.1,-.5);tank(46,-8,2.2,.3);
 // czech hedgehog lines
 function hog(x,z){MAPF.hog.push({x,z});FXZ.push({x,z,r:1.6});for(const r of[[.6,0,.3],[-.6,0,-.3],[0,.9,1.2]])L.push(P(box(.14,.14,1.8),'#3a3a3c',Mx([x,.55,z],r)));addTree(x,z,.62)}
 for(let i=0;i<7;i++)hog(-46,-12+i*3.4);for(let i=0;i<6;i++)hog(-6+i*3.4,-46+Math.sin(i)*1.5);for(let i=0;i<4;i++)hog(48,22+i*3.4);
 // supply dump next to the bunker
 const dump=[[4,-22],[4.9,-22.6],[4.3,-21.1],[-4.2,-22.3],[-4.8,-21.4]];dump.forEach(([x,z],i)=>{MAPF.dump.push({x,z});if(i%2){L.push(P(cyl(.32,.32,.9,10),'#4f5a3a',Mx([x,.45,z])));L.push(P(cyl(.33,.33,.06,10),SN,Mx([x,.92,z])))}else{L.push(P(box(.8,.7,.8),'#7a5a32',Mx([x,.35,z],[0,W2(),0])));L.push(P(box(.82,.06,.82),SN,Mx([x,.73,z],[0,W2(),0])))}addTree(x,z,.45)});
 // campfire with log seats
 {const x=-12,z=13;MAPF.fire={x,z};FXZ.push({x,z,r:4});for(let i=0;i<7;i++){const a=i/7*Math.PI*2;L.push(P(ico(.2,0),'#6f7378',Mx([x+Math.cos(a)*.6,.1,z+Math.sin(a)*.6])))}
  L.push(P(cyl(.07,.07,1,6),'#4a3220',Mx([x,.15,z],[Math.PI/2,0,.5])));L.push(P(cyl(.07,.07,1,6),'#4a3220',Mx([x,.15,z],[Math.PI/2,0,-.6])));
  for(const a of[.3,2.4,4.4]){L.push(P(cyl(.22,.22,1.6,8),'#5b3a1e',Mx([x+Math.cos(a)*2,.22,z+Math.sin(a)*2],[Math.PI/2,0,a+Math.PI/2])));L.push(P(box(.4,.05,1.5),SN,Mx([x+Math.cos(a)*2,.45,z+Math.sin(a)*2],[0,-a+Math.PI/2,0])))}
  addTree(x,z,.55);var FIREM=new THREE.Mesh(new THREE.ConeGeometry(.35,.9,6),new THREE.MeshBasicMaterial({color:0xff8a1f,transparent:true,opacity:.9,fog:false}));FIREM.position.set(x,.55,z);scene.add(FIREM);
  var FIREL=new THREE.PointLight(0xff8a3a,6,9,1.6);FIREL.position.set(x,1.2,z);scene.add(FIREL)}
 // scattered rocks
 for(let i=0;i<30;i++){let x,z,tries=0;do{x=(W2()*2-1)*ARENA;z=(W2()*2-1)*ARENA;tries++}while(tries<60&&(x*x+z*z<144||x*x+z*z>(ARENA-3)**2||Math.hypot(x-BX,z-BZ)<9||FXZ.some(f=>Math.hypot(f.x-x,f.z-z)<f.r+1)));
  const r=.5+W2()*.8;MAPF.rocks.push({x,z,r});FXZ.push({x,z,r:r+1.4});{const tc=W2()<.5?'#ffffff':'#dcdcdc',rg=concrete(ico(r,0),Mx([x,r*.45,z],[W2(),W2()*3,0],[1,.7,1]),tc,1.4,1.4,true);LS.push(rg);W2()}addTree(x,z,r*.92)}
 scene.add(new THREE.Mesh(mergeGeometries(L),MAT));scene.add(new THREE.Mesh(mergeGeometries(LS),new THREE.MeshLambertMaterial({map:STONE,vertexColors:true,flatShading:true})));scene.add(new THREE.Mesh(mergeGeometries(LB),new THREE.MeshLambertMaterial({map:BRICK,vertexColors:true,flatShading:true})))}
{const g=tree(),n=170,im=new THREE.InstancedMesh(g,MAT,n),d=new THREE.Object3D();let i=0;
 for(;i<70;i++){const a=i/70*Math.PI*2+WR()*.05,r=ARENA+2+WR()*6;d.position.set(Math.cos(a)*r,0,Math.sin(a)*r);d.scale.setScalar(1+WR()*.8);d.rotation.y=WR()*6;d.updateMatrix();im.setMatrixAt(i,d.matrix)}
 for(;i<n;i++){let x,z;do{x=(WR()*2-1)*ARENA;z=(WR()*2-1)*ARENA}while(x*x+z*z<100||x*x+z*z>ARENA*ARENA||TREES.some(t=>Math.hypot(t.x-x,t.z-z)<3.2)||Math.hypot(x-BX,z-BZ)<8||FXZ.some(f=>Math.hypot(f.x-x,f.z-z)<f.r));const sc=.7+WR()*.6;d.position.set(x,0,z);d.scale.setScalar(sc);addTree(x,z,1.05*sc);MAPF.trees.push({x,z,r:1.05*sc});d.rotation.y=WR()*6;d.updateMatrix();im.setMatrixAt(i,d.matrix)}
 scene.add(im)}
{const g=new THREE.BufferGeometry(),n=400,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=(Math.random()-.5)*30;g.setAttribute('position',new THREE.BufferAttribute(p,3));
 var snowPts=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.08}));scene.add(snowPts)}
const blob=new THREE.Mesh(new THREE.CircleGeometry(.45,16),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.01;scene.add(blob);

// ---------- minimap ----------
const MMS=300,MMK=(MMS/2-6)/(ARENA+2);let mmBase=null,mmT=0;
function mmXY(x,z){return[MMS/2+x*MMK,MMS/2+z*MMK]}
function mmBuild(){const c=document.createElement('canvas');c.width=c.height=MMS;const g=c.getContext('2d');
 g.save();g.beginPath();g.arc(MMS/2,MMS/2,MMS/2-1,0,7);g.clip();g.fillStyle='#e9eef2';g.fillRect(0,0,MMS,MMS);
 g.fillStyle='#9fd0e6';for(const l of MAPF.lakes){const[x,y]=mmXY(l.x,l.z);g.beginPath();g.arc(x,y,l.r*MMK,0,7);g.fill()}
 g.fillStyle='#8c7f70';for(const h of MAPF.houses){const[x,y]=mmXY(h.x-h.w/2,h.z-h.d/2);g.fillRect(x,y,h.w*MMK,h.d*MMK)}
 g.fillStyle='#4c514b';for(const t of MAPF.tanks){const[x,y]=mmXY(t.x,t.z);g.save();g.translate(x,y);g.rotate(-t.rot);g.fillRect(-1.3*MMK,-2.3*MMK,2.6*MMK,4.6*MMK);g.restore()}
 g.fillStyle='#55585e';for(const t of MAPF.hog){const[x,y]=mmXY(t.x,t.z);g.fillRect(x-2,y-2,4,4)}
 g.fillStyle='#8a8f96';for(const r of MAPF.rocks){const[x,y]=mmXY(r.x,r.z);g.beginPath();g.arc(x,y,Math.max(2,r.r*MMK),0,7);g.fill()}
 g.fillStyle='#2f6b3f';for(const t of MAPF.trees){const[x,y]=mmXY(t.x,t.z);g.beginPath();g.arc(x,y,Math.max(2.2,t.r*MMK*1.1),0,7);g.fill()}
 if(MAPF.fire){const[x,y]=mmXY(MAPF.fire.x,MAPF.fire.z);g.fillStyle='#ff8a1f';g.beginPath();g.arc(x,y,4,0,7);g.fill()}
 {const[x,y]=mmXY(BX,BZ);g.fillStyle='#6f7378';g.fillRect(x-2.4*MMK,y-1.9*MMK,4.8*MMK,3.8*MMK)}
 g.restore();g.strokeStyle='#e0202a';g.lineWidth=3;g.setLineDash([7,5]);g.beginPath();g.arc(MMS/2,MMS/2,ARENA*MMK,0,7);g.stroke();mmBase=c}
function mmDraw(t,m){const cv=$('mm');if(cv.style.display==='none')return;if(!mmBase)mmBuild();const g=cv.getContext('2d');g.clearRect(0,0,MMS,MMS);g.drawImage(mmBase,0,0);
 g.save();g.beginPath();g.arc(MMS/2,MMS/2,MMS/2-1,0,7);g.clip();
 if(S.tier>=ECON.helperTier&&!S.h&&S.t>=S.hReadyAt){const[x,y]=mmXY(BX,BZ);g.fillStyle='#ffc83a';g.beginPath();g.arc(x,y,6+2*Math.sin(t*5),0,7);g.fill();g.fillStyle='#1a1a1a';g.font='bold 11px WSF,Oswald,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',x,y+.5)}
 g.fillStyle='rgba(200,32,47,.85)';let big=[];for(const e of S.en){if(e.type==='boss'||e.type==='santa'||e.type==='krampus'||isMiniboss(e.type)){big.push(e);continue}const[x,y]=mmXY(e.x,e.z);g.fillRect(x-1.6,y-1.6,3.2,3.2)}
 for(const e of big){const[x,y]=mmXY(e.x,e.z);g.fillStyle=e.type==='boss'?'#7b2cbf':e.type==='santa'?'#e0202a':isMiniboss(e.type)?'#e88732':'#111';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,e.type==='krampus'?5:isMiniboss(e.type)?6.5:8,0,7);g.fill();g.stroke()}
 if(S.mission)for(const o of S.mission.sites){if(o.done)continue;const[x,y]=mmXY(o.x,o.z);g.fillStyle='#d7ad4c';g.strokeStyle='#312617';g.lineWidth=2;g.beginPath();g.arc(x,y,6+Math.sin(t*5),0,7);g.fill();g.stroke();g.fillStyle='#19140b';g.font='bold 11px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',x,y+.5)}
 g.fillStyle='#d42a2a';for(const r of S.mags){const[x,y]=mmXY(r.x,r.z);g.fillRect(x-4,y-4,8,8)}
 for(const r of S.chests){const[x,y]=mmXY(r.x,r.z);g.fillStyle=r.g===2?['#ff2fb4','#29e6ff','#ffe23a'][((t*4)|0)%3]:'#ffc83a';g.fillRect(x-5,y-4,10,8);g.strokeStyle='#1a1a1a';g.lineWidth=1.5;g.strokeRect(x-5,y-4,10,8)}
 g.fillStyle='#7ee08a';for(const r of S.radios){const[x,y]=mmXY(r.x,r.z);g.fillRect(x-4,y-4,8,8);g.strokeStyle='#1a1a1a';g.lineWidth=1.5;g.strokeRect(x-4,y-4,8,8)}
 if(S.h){const[x,y]=mmXY(S.h.x,S.h.z);g.fillStyle='#ffc83a';g.strokeStyle='#1a1a1a';g.lineWidth=1.5;g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.stroke()}
 for(const p of S.pl){if(p===m)continue;const[x,y]=mmXY(p.x,p.z);g.fillStyle=p.down?'#ff9d2e':'#3fa7ff';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(x,y,5,0,7);g.fill();g.stroke()}
 if(m){const[x,y]=mmXY(m.x,m.z),a=m.yaw;g.save();g.translate(x,y);g.rotate(-a);g.fillStyle='#fff';g.strokeStyle='#1a1a1a';g.lineWidth=2;g.beginPath();g.moveTo(0,9);g.lineTo(6,-6);g.lineTo(0,-3);g.lineTo(-6,-6);g.closePath();g.fill();g.stroke();g.restore()}
 g.restore()}
// ---------- enemy types ----------
const TYPES={
 gnome:{...ENEMIES.gnome,geo:enemyGeometry('gnome')},
 runner:{...ENEMIES.runner,geo:enemyGeometry('runner')},
 thrower:{...ENEMIES.thrower,geo:enemyGeometry('thrower')},
 kami:{...ENEMIES.kami,geo:enemyGeometry('kami')},
 snow:{...ENEMIES.snow,geo:enemyGeometry('snow')},
 frost:{...ENEMIES.frost,geo:enemyGeometry('frost')},
 healer:{...ENEMIES.healer,geo:enemyGeometry('healer')},
 krampus:{...ENEMIES.krampus,geo:enemyGeometry('krampus')},
 santa:{...ENEMIES.santa,geo:enemyGeometry('santa')},
 boss:{...ENEMIES.boss,geo:enemyGeometry('boss')},
 nut:{...ENEMIES.nut,geo:enemyGeometry('nut')},
 iceguard:{...ENEMIES.iceguard,geo:enemyGeometry('iceguard')},
 nutcaptain:{...ENEMIES.nutcaptain,geo:enemyGeometry('nutcaptain')}};
for(const k in TYPES){const t=TYPES[k];t.mesh=new THREE.InstancedMesh(t.geo,ENEMY_MAT,t.max);t.mesh.frustumCulled=false;t.mesh.count=0;scene.add(t.mesh)}
function refreshEnemyGeometry(){for(const [k,t] of Object.entries(TYPES)){const next=enemyGeometry(k);t.geo.dispose();t.geo=t.mesh.geometry=next}}
// pickups, bullets, grenades
const GEMG=new THREE.InstancedMesh(ginger(),MAT,500);GEMG.frustumCulled=false;GEMG.count=0;scene.add(GEMG);
const CHOG=new THREE.InstancedMesh(choco(),MAT,20);CHOG.frustumCulled=false;CHOG.count=0;scene.add(CHOG);
function radioGeo(){const L=[];L.push(P(box(.42,.5,.24),'#4d5540',Mx([0,.25,0])));L.push(P(box(.36,.2,.02),'#2c2f27',Mx([0,.34,.125])));
 for(let i=0;i<3;i++)L.push(P(cyl(.03,.03,.03,8),'#c8c3b0',Mx([-.11+i*.11,.18,.13],[Math.PI/2,0,0])));L.push(P(box(.44,.04,.26),'#3a4031',Mx([0,.51,0])));
 L.push(P(cyl(.012,.012,.9,6),'#1a1a1a',Mx([.15,.95,-.06],[0,0,-.08])));L.push(P(ico(.025,0),'#e0202a',Mx([.19,1.4,-.06])));
 L.push(P(box(.06,.14,.1),'#2c2f27',Mx([-.25,.3,0])));return mergeGeometries(L)}
const RADG=new THREE.InstancedMesh(radioGeo(),MAT,3);RADG.frustumCulled=false;RADG.count=0;scene.add(RADG);
function magnetGeo(){const L=[];L.push(P(new THREE.TorusGeometry(.2,.07,8,14,Math.PI),'#d42a2a',Mx([0,.36,0])));
 for(const sx of[-1,1]){L.push(P(box(.14,.16,.14),'#d42a2a',Mx([sx*.2,.28,0])));L.push(P(box(.145,.12,.145),'#d9dde2',Mx([sx*.2,.14,0])))}return mergeGeometries(L)}
function chestGeo(g){if(g===2){const L=[];L.push(P(box(.64,.36,.42),'#3a1450',Mx([0,.2,0])));L.push(P(box(.68,.13,.46),'#5a1f7a',Mx([0,.43,0])));
  for(const sx of[-.2,.2])L.push(P(box(.06,.52,.48),'#ff2fb4',Mx([sx,.26,0])));L.push(P(box(.7,.05,.06),'#29e6ff',Mx([0,.3,.21])));L.push(P(box(.1,.12,.04),'#ffe23a',Mx([0,.34,.23])));
  L.push(P(cyl(.01,.01,.18,4),'#9a9a9a',Mx([0,.58,0])));L.push(P(ico(.11,1),'#e8ecff',Mx([0,.72,0])));return mergeGeometries(L)}
 const L=[],W=g?'#d9a63a':'#7a5230',D=g?'#b8862a':'#5e3d22',B=g?'#fff2c0':'#3d3f44';L.push(P(box(.64,.36,.42),W,Mx([0,.2,0])));L.push(P(box(.68,.13,.46),D,Mx([0,.43,0])));
 for(const sx of[-.2,.2])L.push(P(box(.06,.52,.48),B,Mx([sx,.26,0])));L.push(P(box(.1,.12,.04),'#e0b84a',Mx([0,.34,.23])));return mergeGeometries(L)}
function missionCrate(){
 const L=[];L.push(P(box(.84,.52,.62),'#525d3c',Mx([0,.27,0])));L.push(P(box(.88,.09,.66),'#777a53',Mx([0,.57,0])));
 for(const sx of [-.31,.31])L.push(P(box(.08,.64,.68),'#b5a376',Mx([sx,.31,0])));
 L.push(P(box(.2,.14,.025),'#d0b562',Mx([0,.41,.335])));
 L.push(P(cyl(.025,.025,1.1,7),'#807d66',Mx([.35,1.08,-.24])));
 L.push(P(box(.30,.20,.035),'#e0b253',Mx([.49,1.49,-.24])));
 return mergeGeometries(L);
}
const MC=new THREE.InstancedMesh(missionCrate(),MAT,3);MC.frustumCulled=false;MC.count=0;scene.add(MC);
const GC=new THREE.InstancedMesh(ginger(),MAT,3);GC.frustumCulled=false;GC.count=0;scene.add(GC);
const BPS=128/60;
function festoGeo(){const L=[],SK='#e9c1a0',BK='#16161a',WH='#f2f2f2';
 for(const sx of[-1,1]){L.push(P(box(.13,.78,.15),'#2b3a55',Mx([sx*.09,.39,0])));L.push(P(box(.15,.09,.26),WH,Mx([sx*.09,.045,.04])))}
 L.push(P(box(.42,.56,.24),BK,Mx([0,1.06,0])));L.push(P(box(.44,.08,.25),'#c9c9c9',Mx([0,.82,0])));
 L.push(P(box(.12,.12,.12),SK,Mx([0,1.4,0])));L.push(P(ico(.15,1),SK,Mx([0,1.58,0],[0,0,0],[1,1.1,1])));
 L.push(P(box(.31,.1,.31),'#6b4a2e',Mx([0,1.72,0])));L.push(P(box(.27,.045,.04),BK,Mx([0,1.6,.14])));
 L.push(P(new THREE.TorusGeometry(.17,.022,6,12,Math.PI),'#e8e8e8',Mx([0,1.6,0],[0,Math.PI/2,0])));for(const sx of[-1,1])L.push(P(cyl(.07,.07,.06,10),'#e8e8e8',Mx([sx*.17,1.58,0],[0,0,Math.PI/2])));
 return mergeGeometries(L)}
function festoArm(){const L=[];L.push(P(box(.11,.5,.11),'#16161a',Mx([0,-.22,0])));L.push(P(ico(.06,0),'#e9c1a0',Mx([0,-.5,0])));return mergeGeometries(L)}
function vinylGeo(){const L=[];L.push(P(cyl(.26,.26,.025,20),'#111114',Mx()));L.push(P(cyl(.09,.09,.03,14),'#e0202a',Mx()));return mergeGeometries(L)}
const FEST=new THREE.Group();FEST.add(new THREE.Mesh(festoGeo(),MAT));const FARM=[0,1].map(i=>{const a=new THREE.Mesh(festoArm(),MAT);a.position.set(i?.27:-.27,1.3,0);FEST.add(a);return a});
const FVIN=new THREE.Mesh(vinylGeo(),MAT);FVIN.position.set(.28,.78,.06);FVIN.rotation.z=Math.PI/2;FEST.add(FVIN);FEST.visible=false;scene.add(FEST);
const VING=new THREE.InstancedMesh(vinylGeo(),MAT,6);VING.frustumCulled=false;VING.count=0;scene.add(VING);
// disco: darkness, coloured lights, lasers, mirror ball, floor spots
const DISCC=['#ff2fb4','#29e6ff','#ffe23a','#7cff4a','#8a5bff'].map(c=>new THREE.Color(c));
const DISCO=new THREE.Group();scene.add(DISCO);DISCO.visible=false;const DCOL=[0xff2fb4,0x29e6ff,0xffe23a,0x7cff4a,0x8a5bff];
const DPL=[0,1,2].map(i=>{const l=new THREE.PointLight(DCOL[i],0,16,1.2);DISCO.add(l);return l});
const DLAS=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,34),new THREE.MeshBasicMaterial({color:DCOL[i%5],transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.geometry.translate(0,0,17);m.rotation.order='YXZ';DISCO.add(m);DLAS.push(m)}
const DSPOT=[];for(let i=0;i<12;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(1.3,20),new THREE.MeshBasicMaterial({color:DCOL[i%5],transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.userData={a:Math.random()*6.28,r:3+Math.random()*10,s:.3+Math.random()*.6};DISCO.add(m);DSPOT.push(m)}
// mirror ball: "Free Realistic Disco Ball" by zoozi (sketchfab.com/zoozi), CC BY 4.0, reduced for the game
const BALL=new THREE.Group();BALL.visible=false;BALL.scale.setScalar(1.5);scene.add(BALL);
BALL.add(new THREE.Mesh(new THREE.SphereGeometry(.44,20,14),new THREE.MeshLambertMaterial({color:0x050505})));
{const ch=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,24,5),new THREE.MeshLambertMaterial({color:0x8a8a8a}));ch.position.y=1.14+12;BALL.add(ch)}
{const cv=document.createElement('canvas');cv.width=256;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#1a1630';c.fillRect(0,0,256,128);
 const cols=['#ff2fb4','#29e6ff','#ffe23a','#7cff4a','#8a5bff','#ffffff'];for(let i=0;i<110;i++){const x=Math.random()*256,y=20+Math.random()*90,r=3+Math.random()*12,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,cols[i%6]);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 const tx=new THREE.CanvasTexture(cv);tx.mapping=THREE.EquirectangularReflectionMapping;tx.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.PMREMGenerator(R);BALL.userData.env=pm.fromEquirectangular(tx).texture;tx.dispose();pm.dispose()}
new GLTFLoader().load('assets/models/disco_ball.glb',g=>{g.scene.traverse(o=>{if(o.isMesh){o.material.envMap=BALL.userData.env;o.material.envMapIntensity=o.material.name==='plates'?3.5:1;o.material.needsUpdate=true}});BALL.add(g.scene)},undefined,()=>{});
let ballY=30;
let dk=0;const SKYC=new THREE.Color(SKY),DARKC=new THREE.Color(0x0a0816),TMPC=new THREE.Color();
// big rainbow title with a Mexican wave for the whole party
{const el=document.getElementById('festoT');[...'Günther Fësto'].forEach((ch,i)=>{const sp=document.createElement('span');sp.textContent=ch===' '?'\u00a0':ch;sp.style.animationDelay=`${i*.07}s,${-i*.15}s`;el.append(sp)});const sm=document.createElement('small');el.append(sm)}
// LED spectrum along the bottom of the screen, mirrored from the centre (driven by the beat, not real analysis)
const EQ={c:null,v:[],pk:[],ph:[]};
function eqDraw(dt,t){const cv=EQ.c||(EQ.c=$('eqv'));if(dk<=.01){cv.style.display='none';return}cv.style.display='block';cv.style.opacity=String(Math.min(1,dk*1.2));
 const dpr=Math.min(renderQuality.eq,devicePixelRatio||1),W=Math.round(cv.clientWidth*dpr),H=Math.round(cv.clientHeight*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const g=cv.getContext('2d');g.clearRect(0,0,W,H);const cw=Math.max(18,22*dpr),half=Math.ceil(W/2/cw),rows=14,gap=Math.max(2,3*dpr),sh=(H-gap*2)/rows;
 const beat=t*BPS,b=Math.pow(1-(beat%1),2.2),off=Math.pow(1-((beat+.5)%1),3);
 for(let i=0;i<half;i++){if(EQ.ph[i]==null){EQ.ph[i]=Math.random()*6.28;EQ.v[i]=0;EQ.pk[i]=0}const f=i/Math.max(1,half-1),
   tgt=Math.min(1,(.25+.55*b*(1-f*.6)+.35*off*f+.22*Math.abs(Math.sin(t*(3+f*9)+EQ.ph[i]))+.15*Math.random())*(.75+.35*Math.sin(t*.7+i*.4)));
   EQ.v[i]=tgt>EQ.v[i]?tgt:Math.max(tgt,EQ.v[i]-dt*1.8);EQ.pk[i]=Math.max(EQ.v[i],EQ.pk[i]-dt*.45);
   const lit=Math.round(EQ.v[i]*rows),pk=Math.min(rows-1,Math.round(EQ.pk[i]*rows));
   for(const side of[-1,1]){const x=W/2+(side>0?i*cw:-(i+1)*cw)+gap;
    for(let r=0;r<rows;r++){const y=H-gap-(r+1)*sh;const col=r>=rows-2?'255,59,59':r>=rows-5?'255,154,42':'70,255,95';const on=r<lit||r===pk&&pk>=lit;
     g.fillStyle=on?`rgba(${col},${r===pk&&r>=lit?.95:.9})`:`rgba(${col},.07)`;g.fillRect(x,y+gap*.5,cw-gap*2,sh-gap)}}}
 // glow: blurred copy of the lit diodes added on top
 if(renderQuality!==QUALITY.low&&'filter' in g){g.save();g.globalCompositeOperation='lighter';g.filter=`blur(${Math.round(7*dpr)}px)`;g.globalAlpha=.9;g.drawImage(cv,0,0);g.filter=`blur(${Math.round(2.5*dpr)}px)`;g.globalAlpha=.6;g.drawImage(cv,0,0);g.restore()}}
function discoDraw(dt,t){{const el=$('festoT'),on=festOn()&&(S.state==='play'||S.state==='level');el.style.display=on?'block':'none';if(on){const v=Math.ceil(S.festo.t)+' s',sm=el.lastChild;if(sm.textContent!==v)sm.textContent=v}}const F=festOn()&&(S.state==='play'||S.state==='level')?S.festo:null;dk+=((F?1:0)-dk)*Math.min(1,dt*(F?9:2.5));if(dk<.002)dk=0;
 hemi.intensity=1.6*(1-.9*dk);sun.intensity=1.8*(1-.93*dk);ground.material.emissive.setHex(0x262a30).multiplyScalar(1-dk);TMPC.copy(SKYC).lerp(DARKC,dk);scene.background.copy(TMPC);scene.fog.color.copy(TMPC);
 eqDraw(dt,t);DISCO.visible=dk>0;FEST.visible=!!S.festo&&(S.state==='play'||S.state==='level');{const G=S.festo;if(G&&!F){FEST.position.set(G.x,0,G.z);FEST.rotation.y=G.yaw||0}}{const G=S.festo&&(S.state==='play'||S.state==='level')?S.festo:null,top=3.1;
  if(G&&G.pre>0){const p=Math.max(0,Math.min(1,1-G.pre/.85));ballY=top+24*Math.pow(1-p,3)}else if(F)ballY=top;else ballY=top+24*Math.pow(1-dk,2);
  BALL.visible=!!G||dk>0;if(G){BALL.position.set(G.x,ballY,G.z)}else BALL.position.y=ballY;BALL.rotation.y=t*.9}
 if(!F&&!dk){VING.count=0;return}const fx0=F?F.x:DISCO.position.x,fz0=F?F.z:DISCO.position.z;DISCO.position.set(fx0,0,fz0);
 const beat=t*BPS,pulse=Math.pow(1-(beat%1),3);
 DPL.forEach((l,i)=>{const a=t*1.3+i*2.09;l.position.set(Math.sin(a)*6,3.2,Math.cos(a)*6);l.intensity=dk*(5+9*pulse)});
 DLAS.forEach((m,i)=>{m.position.set(0,ballY-.05,0);m.rotation.set(.2+.12*Math.sin(t*.9+i),i/DLAS.length*6.283+t*(i%2?.7:-.5),0);m.material.opacity=dk*(.45+.4*pulse)});
 DSPOT.forEach((m,i)=>{const u=m.userData;u.a+=dt*u.s;m.position.set(Math.sin(u.a)*u.r,.04,Math.cos(u.a*1.3)*u.r);m.material.opacity=dk*(.3+.3*(((beat+i*.25)|0)%3===0?1:0))});
  if(F){FEST.position.set(F.x,Math.abs(Math.sin(t*Math.PI*BPS))*.12,F.z);FEST.rotation.y=F.yaw||0;FARM[0].rotation.x=-2.6+Math.sin(t*Math.PI*BPS)*.5;FARM[1].rotation.x=-.4+Math.sin(t*Math.PI*BPS*.5)*.3;FVIN.visible=S.vinyl.length<4}
 let c=0;for(const v of S.vinyl){if(c>=6)break;D.position.set(v.x,1,v.z);D.rotation.set(0,t*22,0);D.scale.setScalar(1.4);D.updateMatrix();VING.setMatrixAt(c++,D.matrix)}VING.count=c;VING.instanceMatrix.needsUpdate=true;D.rotation.set(0,0,0);D.scale.setScalar(1)}
// Festo track: plays from 0:00 when he is summoned, the party starts on the drop (0.85 s), the melody ends at 42 s
const FESTO_SRC='assets/music/festo_trance.mp3';let ftrack=null,festoPlaying=false,ftGain=1,mDuck=1,fRetry=0;
function festoMusic(on){
 if(on&&festoPlaying)return;
 if(on){if(!ftrack){ftrack=new Audio(FESTO_SRC);ftrack.preload='auto'}try{ftrack.currentTime=0}catch{}ftGain=1;festoPlaying=true;fRetry=0;}else festoPlaying=false;
}
function musicMix(dt){
 const active=!!S.festo&&S.state!=='end'&&S.state!=='start';
 const frozen=NET.mode==='solo'&&['pause','bunker','level'].includes(S.state);
 if(active!==festoPlaying)festoMusic(active);
 mDuck=active?Math.max(0,mDuck-dt*3):Math.min(1,mDuck+dt/3.5);
 music.volume=Math.max(0,Math.min(1,VOL.mus*mDuck));
 if(!ftrack)return;
 if(active){
  if(frozen||document.hidden||muteAll||VOL.mus<=0){if(!ftrack.paused)ftrack.pause();return}
  const elapsed=S.festo.pre>0?.85-S.festo.pre:42-S.festo.t;
  if(ftrack.readyState>=1&&Math.abs(ftrack.currentTime-elapsed)>.75){try{ftrack.currentTime=clamp(elapsed,0,Math.max(0,(Number.isFinite(ftrack.duration)?ftrack.duration:42)-.01))}catch{}}
  ftrack.volume=VOL.mus;fRetry=Math.max(0,fRetry-dt);
  if(ftrack.paused&&fRetry<=0&&elapsed<Math.min(42,Number.isFinite(ftrack.duration)?ftrack.duration:42)){fRetry=1;ftrack.play().catch(()=>{})}
 }else if(!ftrack.paused){ftGain=Math.max(0,ftGain-dt/1.5);ftrack.volume=VOL.mus*ftGain;if(ftGain<=0)ftrack.pause()}
}
const festOn=()=>!!(S.festo&&!(S.festo.pre>0));
const MAGG=new THREE.InstancedMesh(magnetGeo(),MAT,3);MAGG.frustumCulled=false;MAGG.count=0;scene.add(MAGG);
const CHG=[0,1,2].map(g=>new THREE.InstancedMesh(chestGeo(g),MAT,4));for(const m of CHG){m.frustumCulled=false;m.count=0;scene.add(m)}
function present(){const L=[];L.push(P(box(.3,.3,.3),'#c8202f',Mx()));L.push(P(box(.32,.06,.32),'#e8b923',Mx()));L.push(P(box(.06,.32,.32),'#e8b923',Mx()));L.push(P(ico(.07,0),'#e8b923',Mx([0,.18,0])));return mergeGeometries(L)}
const EPG=new THREE.InstancedMesh(present(),MAT,80);EPG.frustumCulled=false;EPG.count=0;scene.add(EPG);
const NUTB=new THREE.InstancedMesh(mergeGeometries([P(ico(.24,1),'#6b4423',Mx()),P(ico(.1,0),'#a7763f',Mx([.08,.12,.12])),P(box(.5,.02,.06),'#4a2e16',Mx([0,0,0],[0,0,0],[.98,1,1]))]),MAT,150);NUTB.frustumCulled=false;NUTB.count=0;scene.add(NUTB);
const NUTS=new THREE.InstancedMesh(new THREE.CircleGeometry(.3,12),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.25,depthWrite:false}),150);NUTS.frustumCulled=false;NUTS.count=0;scene.add(NUTS);
const MUGG=new THREE.InstancedMesh(mug(),MAT,30);MUGG.frustumCulled=false;MUGG.count=0;scene.add(MUGG);
const RBUL=new THREE.InstancedMesh(new THREE.BoxGeometry(.09,.09,1.1),new THREE.MeshBasicMaterial({color:0xff1a1a}),60);RBUL.frustumCulled=false;RBUL.count=0;scene.add(RBUL);
const MINEG=new THREE.InstancedMesh(mergeGeometries([P(cyl(.22,.25,.08,10),'#3d4a2e',Mx([0,.04,0])),P(cyl(.05,.05,.05,6),'#c8202f',Mx([0,.1,0]))]),MAT,90);MINEG.frustumCulled=false;MINEG.count=0;scene.add(MINEG);
const BUL=new THREE.InstancedMesh(new THREE.BoxGeometry(.06,.06,.5),new THREE.MeshBasicMaterial({color:0xffd34d}),500);BUL.frustumCulled=false;BUL.count=0;scene.add(BUL);
function rocket(){const L=[];L.push(P(cyl(.05,.05,.4,8),'#4d5a3a',Mx([0,0,-.05],[Math.PI/2,0,0])));L.push(P(cone(.09,.26,8),'#3a3f2e',Mx([0,0,.28],[Math.PI/2,0,0])));L.push(P(cyl(.09,.06,.06,8),'#3a3f2e',Mx([0,0,.12],[Math.PI/2,0,0])));for(let i=0;i<4;i++){const a=i*Math.PI/2;L.push(P(box(.015,.12,.1),'#2c2c2e',Mx([Math.sin(a)*.07,Math.cos(a)*.07,-.22],[0,0,-a])))}return mergeGeometries(L)}
const ROCK=new THREE.InstancedMesh(rocket(),MAT,30);ROCK.frustumCulled=false;ROCK.count=0;scene.add(ROCK);
const PROJ=new THREE.InstancedMesh(P(cyl(.07,.07,.35,6),'#3d4236',Mx([0,0,0],[Math.PI/2,0,0])),MAT,40);PROJ.frustumCulled=false;PROJ.count=0;scene.add(PROJ);
const booms=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({color:0xffa53a,transparent:true,depthWrite:false}));m.visible=false;scene.add(m);booms.push({m,t:0,r:1})}
const rings=[];for(let i=0;i<62;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),new THREE.MeshBasicMaterial({color:0xff5a1f,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);
 const f=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshBasicMaterial({color:0xff8a3a,transparent:true,depthWrite:false,opacity:0}));f.rotation.x=-Math.PI/2;f.visible=false;scene.add(f);rings.push({m,f,mode:0,t:0})}
function grabRing(x,z,rad,col=0xff5a1f,priority=false){const r=rings.find((r,i)=>!r.mode&&(priority?i>=48:i<48))||(priority?rings.find((r,i)=>!r.mode&&i<48):null);if(!r)return null;r.mode=1;r.t=0;r.m.material.color.setHex(col);r.f.material.color.setHex(col===0xff5a1f?0xff8a3a:col===0xe02020?0xff2a2a:col);for(const o of[r.m,r.f]){o.position.set(x,.03,z);o.scale.setScalar(rad);o.visible=true}r.f.position.y=.02;return r}
// particles
const PN=1500,pg=new THREE.BufferGeometry(),pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),parts=[];
pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
const PTS=new THREE.Points(pg,new THREE.PointsMaterial({size:.16,vertexColors:true}));PTS.frustumCulled=false;scene.add(PTS);
const FIRE=[new THREE.Color('#ffb347'),new THREE.Color('#ff6a2b')],SMOKE=new THREE.Color('#a8a8a8');
const CONF=['#c8202f','#2e7d43','#e8b923','#ffffff','#f4f1ea'].map(c=>new THREE.Color(c));
function emit(x,y,z,n,cols,spd=4,life=.8,up=3){for(let i=0;i<n&&parts.length<renderQuality.particles;i++){const c=cols[(Math.random()*cols.length)|0];parts.push({x,y,z,vx:(Math.random()-.5)*spd,vy:Math.random()*up+1,vz:(Math.random()-.5)*spd,l:life*(.6+Math.random()*.6),c})}}
// ---------- audio ----------
let AC=null,SFXG=null,muteAll=false,lastShot=0;
const VOL={mus:.6,sfx:.8};try{const v=JSON.parse(localStorage.getItem('frontZimowy.vol')||'null');if(v){VOL.mus=Math.min(1,Math.max(0,+v.mus||0));VOL.sfx=Math.min(1,Math.max(0,+v.sfx||0))}}catch(e){}
const music=new Audio();music.loop=true;music.preload='auto';music.volume=VOL.mus;let musicOn=false;
// local files are loaded into memory first: some players (the Windows app) cannot stream audio from the game's own files
{const src='assets/music.mp3';if(src.startsWith('data:'))music.src=src;else fetch(src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{music.src=URL.createObjectURL(b);if(musicOn&&VOL.mus>0)music.play().catch(()=>{})}).catch(()=>{music.src=src})}
addEventListener('pointerdown',()=>{if(musicOn&&VOL.mus>0&&music.paused&&music.src&&!document.hidden)music.play().catch(()=>{})});
function startMusic(){musicOn=true;if(VOL.mus>0&&music.paused&&music.src)music.play().catch(()=>{});if(festoPlaying&&ftrack&&VOL.mus>0&&!document.hidden)ftrack.play().catch(()=>{})}
function applyVol(save=true){music.volume=VOL.mus*mDuck;if(ftrack&&VOL.mus<=0)ftrack.pause();if(SFXG)SFXG.gain.value=VOL.sfx;if(VOL.mus<=0)music.pause();else if(musicOn)startMusic();
 for(const el of document.querySelectorAll('[data-vol]')){const k=el.dataset.vol;if(+el.value!==Math.round(VOL[k]*100))el.value=Math.round(VOL[k]*100);const o=el.parentElement.querySelector('output');if(o)o.textContent=Math.round(VOL[k]*100)+'%'}
 if(save)try{localStorage.setItem('frontZimowy.vol',JSON.stringify(VOL))}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();if(ftrack)ftrack.pause()}else if(musicOn&&VOL.mus>0)startMusic()});
// weapon samples (user-supplied); everything else stays synthesized
const SFX_SRC={v_king:'assets/sfx/glos_krol.mp3',v_santa:'assets/sfx/glos_mikolaj.mp3',v_low:'assets/sfx/glos_low_hp.mp3',v_help:'assets/sfx/glos_pomocy.mp3',v_lvl:'assets/sfx/glos_lvl_up.mp3',pz:'assets/sfx/panzerschreck.mp3',boom:'assets/sfx/wybuch.mp3',kar:'assets/sfx/kar98.mp3',mp40:'assets/sfx/mp40.mp3',stg:'assets/sfx/stg44.mp3',mg42:'assets/sfx/mg42.mp3'};
const SFXB={},SFXO={},SFXV={};let sfxLoading=false;
function loadSfx(){if(sfxLoading||!AC)return;sfxLoading=true;for(const k in SFX_SRC)fetch(SFX_SRC[k]).then(r=>r.arrayBuffer()).then(a=>AC.decodeAudioData(a)).then(b=>{const d=b.getChannelData(0);let o=0;while(o<d.length&&Math.abs(d[o])<.01)o++;SFXO[k]=Math.max(0,o-20)/b.sampleRate;SFXB[k]=b}).catch(()=>{})}
// one call = one bullet; delay staggers simultaneous bullets so each is heard
let ECHO=null;
function echoBus(){if(ECHO||!AC)return ECHO;const inp=AC.createGain(),dl=AC.createDelay(1),fb=AC.createGain(),lp=AC.createBiquadFilter(),dl2=AC.createDelay(1),fb2=AC.createGain();
 dl.delayTime.value=.23;fb.gain.value=.38;lp.type='lowpass';lp.frequency.value=1400;dl2.delayTime.value=.37;fb2.gain.value=.25;
 inp.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(SFXG);inp.connect(dl2);dl2.connect(fb2);fb2.connect(dl2);dl2.connect(lp);ECHO=inp;return ECHO}
const SVOL={kar:.6,pz:.6,boom:.75,v_lvl:.9,v_help:1,v_king:1,v_santa:1,v_low:.9};
// player voice lines: own soldier, no pitch jitter, not spammed
let voiceT=0;function voice(k){const m=me();if(!m||!SFXB[k]||!AC||AC.currentTime<voiceT)return false;voiceT=AC.currentTime+SFXB[k].duration+.4;playW(k,m.x,m.z,1);return true}
// explosions use the recorded sample, synth fallback until it is decoded
function boomS(x,z,v=1){if(SFXB.boom)playW('boom',x,z,v);else snd('boom')}
// one call = one bullet; far shots are quieter, muffled and echo
function playW(k,x,z,vol=1,delay=0){if(muteAll||VOL.sfx<=0||!AC)return;const b=SFXB[k];if(!b)return;const m=me();let g=vol,d=0,pan=0;if(m){const dx=fin(x)-m.x;d=Math.hypot(dx,fin(z)-m.z);if(d>45)return;g*=1/(1+d*d/220);pan=Math.max(-1,Math.min(1,dx/Math.max(d,.001)*Math.min(1,d/5)))*.9}
 if((SFXV[k]|0)>=10)return;SFXV[k]=(SFXV[k]|0)+1;const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=k[0]==='v'&&k[1]==='_'?1:.95+Math.random()*.1;
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=d<3?20000:Math.max(650,16000*Math.pow(.88,d));lp.Q.value=.5;
 const gn=AC.createGain();gn.gain.value=(SVOL[k]||.42)*g;let out=SFXG;if(pan&&AC.createStereoPanner){const sp=AC.createStereoPanner();sp.pan.value=pan;sp.connect(SFXG);out=sp}s.connect(lp).connect(gn).connect(out);
 const wet=Math.min(.8,Math.max(0,(d-4)/22));if(wet>0){const e=echoBus(),eg=AC.createGain();eg.gain.value=(SVOL[k]||.42)*vol*wet*.55;if(pan&&AC.createStereoPanner){const ep=AC.createStereoPanner();ep.pan.value=pan*.6;lp.connect(eg).connect(ep).connect(e)}else lp.connect(eg).connect(e)}
 s.onended=()=>{SFXV[k]=Math.max(0,(SFXV[k]|0)-1)};s.start(AC.currentTime+Math.max(0,Math.min(.3,fin(delay)))+d/340,SFXO[k]||0)}
function snd(type){if(muteAll||VOL.sfx<=0)return;try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();SFXG=AC.createGain();SFXG.gain.value=VOL.sfx;SFXG.connect(AC.destination);loadSfx()}const t=AC.currentTime;
 if(type==='shot'||type==='boom'){if(type==='shot'&&t-lastShot<.05)return;lastShot=t;const len=type==='boom'?.45:.08,b=AC.createBuffer(1,AC.sampleRate*len,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,type==='boom'?2:4);
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=type==='boom'?600:2200;g.gain.value=type==='boom'?.5:.18;s.connect(f).connect(g).connect(SFXG);s.start()}
 else{const o=AC.createOscillator(),g=AC.createGain();o.type=type==='lvl'||type==='pick'||type==='tick'?'square':'triangle';const f=type==='lvl'?[523,659,784]:type==='rare'?[659,784,988,1319]:type==='leg'?[523,659,784,1047,1319,1568]:type==='combo'?[784,988,1175,1568]:type==='mag'?[330,440,587,784,1047]:type==='chest'?[392,523,659,784,1047]:type==='tick'?[1200]:[880];o.frequency.setValueAtTime(f[0],t);f.forEach((v,i)=>o.frequency.setValueAtTime(v,t+i*.08));g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+f.length*.08+.1);o.connect(g).connect(SFXG);o.start();o.stop(t+f.length*.08+.12)}}catch(e){}}
// ---------- weapons & passives ----------
// ---------- state ----------
// S is the world. In solo/host it is simulated here; a client mirrors it from the host's snapshots.
let S;const K={};
const NET={mode:'solo',peer:null,conns:new Map(),conn:null,code:'',lobby:[],started:false,awaitSeq:null,awaitAt:0,sendT:0,inT:0,jumpSeq:0,dashSeq:0};
let ME='me';
const ringMap=new Map();
const TK=Object.keys(TYPES),TI=Object.fromEntries(TK.map((k,i)=>[k,i]));
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const fin=(v,d=0)=>Number.isFinite(v)?v:d;
function newPlayer(id,name,lk,wep,i=0,role=null){const pl=_np(id,name,{...cleanLook(lk),gun:GUNS.includes(wep)?wep:'kar'},wep,i);pl.role=own(ROLES,role)?role:null;return pl}
function _np(id,name,lk,wep,i=0){const a=i*1.26;return{id,name,look:lk,x:i?Math.sin(a)*1.6:0,z:i?Math.cos(a)*1.6:0,rx:0,rz:0,y:0,vy:0,yaw:0,hp:100,mhp:100,inv:0,
 w:{[GUNS.includes(wep)?wep:'kar']:1},p:{},cd:{},dash:0,dashCd:0,dx:0,dz:1,moving:false,buff:0,flameT:0,fla:0,fyaw:0,aim:0,aimT:0,down:false,rev:0,pk:0,ps:0,offer:null,dashing:false,role:null,eb:false,ult:null,ultCd:0,ultPick:0,trench:0,rb:false,jc:0,jpPrev:false}}
function reset(){for(const r of rings){r.mode=0;r.m.visible=r.f.visible=false}ringMap.clear();
 for(const k in TYPES)TYPES[k].mesh.count=0;
 S={state:'start',countdown:0,t:0,xp:0,need:xpNeed(1),lvl:1,kills:0,en:[],bul:[],proj:[],gems:[],mugs:[],chocs:[],radios:[],barr:null,radioNext:75,mags:[],magNext:60,discoNext:90,chests:[],festo:null,vinyl:[],cb:0,cbT:0,fzc:0,fz:0,eproj:[],nb:[],mines:[],strikes:[],spawnT:1,bossNext:ECON.bossFirst,boss:null,bh:-1,mission:null,hazards:[],mini:null,miniLeft:0,lastMission:null,lastMini:null,eventNext:ENCOUNTER_RULES.firstEvent+Math.random()*ENCOUNTER_RULES.eventJitter,miniNext:ENCOUNTER_RULES.firstMini+Math.random()*ENCOUNTER_RULES.miniJitter,sum:0,tier:0,score:0,h:null,hReadyAt:0,pl:[],ev:[],nid:1,shots:0,krNext:150+Math.random()*120};
 if(hModel)hModel.visible=false;simulation.reset();clearInput();clearTransientUI();syncModels()}
const me=()=>S.pl.find(p=>p.id===ME);
const alive=()=>S.pl.filter(p=>!p.down);
const NP=()=>Math.max(1,S.pl.length);
const L=(k,p)=>p?effectiveLevel(p,k):0;
const dmgMul=p=>1+ECON.damage*L('dmg',p),cdMul=p=>1/((1+ECON.rate*L('rate',p))*(p.buff>0?ECON.buffRate:1)*(p.trench>0?1.5:1)*(p.rb?1+ECON.partyRadio:1)*(S.fz>0?ECON.frenzyRate:1)),magR=p=>ECON.baseMagnet*(1+ECON.magnet*L('mag',p));
// sanitizers for anything that came over the network
const cleanName=n=>(typeof n==='string'?n:'').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮]/g,'').trim().slice(0,16)||'Żołnierz';
const GUNS=['kar','mp40','stg'];
const cleanLook=l=>({hat:HATS.some(h=>l&&h[0]===l.hat)?l.hat:'stahlhelm',uni:UNIS.some(u=>l&&u[0]===l.uni)?l.uni:'mantel',gun:GUNS.includes(l&&l.gun)?l.gun:'kar'});
const cleanLv=(o,T,max)=>{const r={};if(o&&typeof o==='object')for(const k of Object.keys(o))if(own(T,k)&&Number.isInteger(o[k])&&o[k]>0)r[k]=Math.min(max(k),o[k]);return r};
const cleanQ=(o,T)=>{const r={};if(o&&typeof o==='object')for(const k in T){const v=+o[k];if(v>0&&v<20)r[k]=Math.round(v*100)/100}return r};
const cleanW=o=>cleanLv(o,WEP,()=>5),cleanP=o=>cleanLv(o,PAS,k=>PAS[k].max);
// ---------- player model ----------
const HATS=[['stahlhelm','Stahlhelm'],['feldmuetze','Feldmütze'],['m43','Feldmütze M43'],['schirm','Schirmmütze'],['pelz','Pelzmütze'],['winterhelm','Biały Stahlhelm'],['wool','Wełniana czapka'],['schiff','Czarna furażerka']];
const UNIS=[['mantel','Płaszcz'],['feldbluse','Feldbluse'],['winter','Kombinezon zimowy'],['tropen','Mundur tropikalny'],['panzer','Czarna kurtka pancerniaka'],['tarn','Bluza maskująca'],['parka','Parka'],['sumpf','Sumpftarnmuster']];
let look={hat:'stahlhelm',uni:'mantel'};try{const l=JSON.parse(localStorage.getItem('frontZimowy.look')||'null');if(l&&HATS.some(h=>h[0]===l.hat)&&UNIS.some(u=>u[0]===l.uni))look=l}catch(e){}
let nick='';try{nick=cleanName(localStorage.getItem('frontZimowy.nick')||'');if(nick==='Żołnierz'&&!localStorage.getItem('frontZimowy.nick'))nick=''}catch(e){}
let startWep='kar';
function lookTo(obj,lk){const on=(n,t)=>n===t||n.startsWith(t+'_');obj.traverse(o=>{if(o.name.startsWith('hat_'))o.visible=on(o.name,'hat_'+lk.hat);else if(o.name.startsWith('uni_'))o.visible=on(o.name,'uni_'+lk.uni);else if(o.name.startsWith('gun_'))o.visible=on(o.name,'gun_'+(GUNS.includes(lk.gun)?lk.gun:'kar'))})}
// walk cycle: hips swing, knees bend while the leg travels forward
function walkLegs(obj,ph,amt){let L=obj.userData.legs;if(!L){L=[];obj.traverse(o=>{if(/^leg[LR]/.test(o.name))L.push({o,s:o.name[3]==='L'?1:-1,sh:o.children.find(c=>c.name.startsWith('shin'))})});obj.userData.legs=L}
 for(const l of L){const sw=Math.sin(ph)*l.s;l.o.rotation.x=-sw*.55*amt;if(l.sh)l.sh.rotation.x=(Math.max(0,Math.cos(ph-.35)*l.s)*.8+.06)*amt}}
function applyLook(){look.gun=GUNS.includes(startWep)?startWep:'kar';if(model)lookTo(model,look)}
function lookUI(){for(const[id,list,key]of[['hatChips',HATS,'hat'],['uniChips',UNIS,'uni']]){const el=$(id);el.innerHTML='';const i=Math.max(0,list.findIndex(x=>x[0]===look[key]));
  const step=d=>{look[key]=list[(i+d+list.length)%list.length][0];try{localStorage.setItem('frontZimowy.look',JSON.stringify(look))}catch(e){}applyLook();lookUI();snd('pick')};
  const prev=document.createElement('button');prev.className='arrow';prev.textContent='◀';prev.setAttribute('aria-label','Poprzedni');prev.onclick=()=>step(-1);
  const nx=document.createElement('button');nx.className='arrow';nx.textContent='▶';nx.setAttribute('aria-label','Następny');nx.onclick=()=>step(1);
  const lab=document.createElement('div');lab.className='lname';const b=document.createElement('b');b.textContent=list[i][1];const sm=document.createElement('small');sm.textContent=`${i+1} / ${list.length}`;lab.append(b,sm);
  el.append(prev,lab,nx)}}
lookUI();
const models=new Map();const SANDG=(()=>{const L=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2;L.push(P(ico(.22,1),'#b8a77a',Mx([Math.sin(a)*.75,.13,Math.cos(a)*.75],[0,a,0],[1.1,.55,.7])));if(i%2)L.push(P(ico(.2,1),'#a8976a',Mx([Math.sin(a)*.75,.36,Math.cos(a)*.75],[0,a,0],[1.1,.55,.7])))}return mergeGeometries(L)})();
const BUBM=new THREE.MeshLambertMaterial({color:0x6fb6ff,transparent:true,opacity:.22,depthWrite:false}),BUBG=new THREE.IcosahedronGeometry(1.05,2);
const ICEM=new THREE.MeshLambertMaterial({color:0xbfe9ff,transparent:true,opacity:.5,depthWrite:false}),ICEG=new THREE.BoxGeometry(.95,2.05,.95);
function syncModels(){if(!model)return;const ids=new Set(S.pl.map(p=>p.id));
 for(const[id,o]of models)if(!ids.has(id)){scene.remove(o.m);scene.remove(o.ice);scene.remove(o.sand);scene.remove(o.bub);o.label.remove();models.delete(id)}
 for(const p of S.pl){let o=models.get(p.id);if(!o){const m=model.clone();m.rotation.set(0,0,0);m.position.set(0,0,0);m.visible=true;scene.add(m);const lab=document.createElement('div');lab.className='tag';$('names').append(lab);const ice=new THREE.Mesh(ICEG,ICEM);ice.visible=false;scene.add(ice);const sand=new THREE.Mesh(SANDG,MAT);sand.visible=false;scene.add(sand);const bub=new THREE.Mesh(BUBG,BUBM);bub.visible=false;scene.add(bub);o={m,ice,sand,bub,label:lab,lk:'',rx:p.x,rz:p.z,ry:0};models.set(p.id,o)}
  const lk=p.look.hat+'|'+p.look.uni+'|'+p.look.gun;if(o.lk!==lk){lookTo(o.m,p.look);o.lk=lk}}
 model.visible=S.state==='start'}
$('bSolo').disabled=$('bHost').disabled=true;$('joinForm').querySelector('button').disabled=true;new GLTFLoader().load('assets/soldier.glb',g=>{model=g.scene;scene.add(model);applyLook();hModel=model.clone();hModel.rotation.set(0,0,0);hModel.visible=false;scene.add(hModel);$('loadmsg').textContent='';$('bSolo').disabled=$('bHost').disabled=false;$('joinForm').querySelector('button').disabled=false;renderStart()},undefined,()=>{fatal('Nie udało się wczytać modelu. Odśwież stronę i spróbuj ponownie.','The soldier model could not be loaded. Reload and try again.')});
// ---------- spatial grid ----------
const G=new Map(),CS=2;
function cellKey(cx,cz){return (cx+500)*2000+(cz+500)}
function gridBuild2(){G.clear();for(const e of S.en){const k=cellKey(Math.floor(e.x/CS),Math.floor(e.z/CS));let a=G.get(k);if(!a)G.set(k,a=[]);a.push(e)}}
function around(x,z,fn,rad=1){const cx=Math.floor(x/CS),cz=Math.floor(z/CS);for(let i=-rad;i<=rad;i++)for(let j=-rad;j<=rad;j++){const a=G.get(cellKey(cx+i,cz+j));if(a)for(const e of a)if(e.hp>0)fn(e)}}
function nearestPlayer(x,z,onlyAlive=true){let b=null,bd=1e9;for(const p of S.pl){if(onlyAlive&&p.down)continue;const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=p}}return b}
// ---------- effects (run locally, and on the host also sent to everyone) ----------
const C=s=>new THREE.Color(s);
const FXC={nut:[C('#6b4423'),C('#a7763f'),C('#3a2412')],boom:[C('#ffb347'),C('#ff6a2b'),C('#5a5a5a')],kb:[C('#c8202f'),C('#ffd34d'),C('#ffffff'),C('#ff6a2b')],pres:[C('#c8202f'),C('#e8b923'),C('#ffffff')],heal:[C('#7ee08a')],choc:[C('#e8b923'),C('#6b3a1a')],hdie:[C('#5f6b52'),C('#c8202f')],white:[C('#ffffff')],smoke:[C('#bdbdbd'),C('#ffb347')],gold:[C('#e8b923')],ice:[C('#ffffff'),C('#bfefff'),C('#7fd4ff')],dirt:[C('#8a7a55'),C('#b8a77a'),C('#5a4a30')],poof:[C('#2b211c'),C('#6b5a8a'),C('#a8a8a8'),C('#d9cbb0')]};
function fadeRing(x,z,rad,col){const r=grabRing(x,z,rad,col);if(r){r.mode=2;r.t=.55}}
function flash(b){const bm=booms.find(q=>q.t<=0);if(bm){bm.t=.35;bm.r=b.r;bm.m.position.set(b.x,.3,b.z);bm.m.visible=true}}
const FX={
 kill:(x,y,z,big)=>emit(fin(x),fin(y),fin(z),big?120:14,CONF,big?9:5),
 spark:(x,z)=>emit(fin(x),.7,fin(z),3,CONF,2,.3,1),
 boom:(x,z,rad,g)=>{x=fin(x);z=fin(z);rad=Math.min(6,fin(rad,2));boomS(x,z,Math.min(1,.55+rad*.12));if(!g)fadeRing(x,z,rad);flash({x,z,r:rad});emit(x,.4,z,26,FXC.boom,8,.6,4)},
 kboom:(x,z,rad)=>{x=fin(x);z=fin(z);rad=Math.min(6,fin(rad,2));boomS(x,z,Math.min(1,.55+rad*.12));flash({x,z,r:rad});emit(x,.5,z,40,FXC.kb,9,.7,5)},
 nutwu:(x,z)=>{snd('nut')},nutpop:(x,z)=>{emit(fin(x),.9,fin(z),8,FXC.nut,3,.4,1.5)},
 pboom:(x,z)=>{boomS(fin(x),fin(z),.7);emit(fin(x),.3,fin(z),18,FXC.pres,6,.6,3)},
 heal:(x,z)=>emit(fin(x),1,fin(z),10,FXC.heal,2,.6,2),
 radio:(x,z,n)=>{banner(`${String(n||'').slice(0,16)}: Ostrzał moździerzy!`);snd('lvl');emit(fin(x),1,fin(z),16,FXC.choc,3,.7,3)},
 choc:(x,z,id)=>{if(id===ME){banner('Panzerschokolade! 16 s');snd('lvl')}emit(fin(x),1,fin(z),16,FXC.choc,3,.7,3)},
 frost:(x,z,rad)=>{x=fin(x);z=fin(z);snd('boom');fadeRing(x,z,Math.min(5,fin(rad,3)),0x7fd4ff);emit(x,.6,z,40,FXC.ice,7,.7,3)},
 hpulse:(x,z,rad)=>{x=fin(x);z=fin(z);fadeRing(x,z,Math.min(7,fin(rad,5)),0x5fdc6a);emit(x,.8,z,24,FXC.heal,4,.8,3)},
 crit:(x,z)=>emit(fin(x),1,fin(z),6,FXC.gold,3,.4,2),
 slash:(x,z,rad)=>{x=fin(x);z=fin(z);rad=Math.min(4,fin(rad,2));fadeRing(x,z,rad,0xf0f0f0);for(let i=0;i<18&&parts.length<renderQuality.particles;i++){const a=i/18*6.283;parts.push({x:x+Math.sin(a)*rad*.8,y:1,z:z+Math.cos(a)*rad*.8,vx:Math.cos(a)*3,vy:.5,vz:-Math.sin(a)*3,l:.25,c:FXC.white[0],fire:1})}},
 shield:(x,z)=>{fadeRing(fin(x),fin(z),5,0x6fb6ff);emit(fin(x),1,fin(z),14,FXC.ice,3,.6,2)},
 trench:(x,z)=>{snd('pick');emit(fin(x),.3,fin(z),20,FXC.dirt,3,.6,2)},
 flare:(x,z)=>{x=fin(x);z=fin(z);snd('lvl');fadeRing(x,z,12,0xffe066);for(let i=0;i<40&&parts.length<renderQuality.particles;i++)parts.push({x,y:1.5,z,vx:(Math.random()-.5)*3,vy:6+Math.random()*4,vz:(Math.random()-.5)*3,l:1.2,c:FXC.gold[0],fire:1})},
 whistle:(x,z)=>{x=fin(x);z=fin(z);snd('boom');fadeRing(x,z,6,0xffffff);emit(x,.6,z,30,FXC.white,10,.5,2)},
 poof:(x,z)=>{snd('boom');emit(fin(x),.8,fin(z),40,FXC.poof,6,.9,3)},
 hdie:(x,z)=>emit(fin(x),1,fin(z),30,FXC.hdie,5,.8,3),
 ws:(k,x,z,v,dl)=>playW(String(k),x,z,v==null?1:Math.min(1,fin(v,1)),dl||0),
 muzzle:(x,y,z)=>emit(fin(x),fin(y),fin(z),8,FXC.smoke,2,.5,.6),
 banner:(t)=>banner(String(t).slice(0,120)),
 encmsg:(pl,en)=>banner(String(LANG==='en'?en:pl).slice(0,120)),
 lvl:()=>snd('lvl'),
 festo:on=>{on=fin(on);if(on===1)festoMusic(true);else if(on===2)banner('Günther Fësto wchodzi na scenę!');else{festoMusic(false);banner('Günther Fësto schodzi ze sceny')}},
 dn:(x,z,v,c,h)=>dnAdd(fin(x),fin(h,1.2),fin(z),fin(v),!!c),
 combo:n=>{n=fin(n);banner(`${CB_N(n)} x${n}`);snd('combo');if(SFXB['v_c'+n]){voiceT=0;voice('v_c'+n)}},
 frenzy:()=>{banner('Szał! Wszyscy strzelają 2× szybciej');snd('leg')},
 magnet:(x,z)=>{banner('Magnes! Wszystkie pierniki lecą do oddziału');snd('mag');emit(fin(x),1,fin(z),24,FXC.gold,5,.8,3)},
 chest:(id,x,z,g,res)=>{x=fin(x);z=fin(z);emit(x,.8,z,g?60:30,FXC.gold,7,1,5);snd('chest');if(id===ME)showChest(fin(g)|0,arr(res).slice(0,5));else{const p=S.pl.find(q=>q.id===id);if(p)banner(`${p.name} otwiera skrzynię`)}},
 bvoice:s=>{voiceT=0;voice(s?'v_santa':'v_king')},
 help:(x,z)=>playW('v_help',fin(x),fin(z),1),
};
function fx(t,...a){FX[t](...a);if(NET.mode==='host'&&NET.started&&S.ev.length<160&&(t!=='spark'&&t!=='crit'&&t!=='dn'||S.ev.length<60))S.ev.push([t,...a])}
// ---------- spawning ----------
function spawn(type,ang){const T=TYPES[type];if(S.en.filter(e=>e.type===type).length>=T.max)return null;const al=alive();const c=al.length?al[(Math.random()*al.length)|0]:{x:0,z:0};
 const a=ang??Math.random()*Math.PI*2,r=type==='boss'?20:17+Math.random()*5;let x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;
 const d=Math.hypot(x,z);if(d>ARENA){x*=ARENA/d;z*=ARENA/d}
 const big=type==='boss'||type==='santa'||isMiniboss(type),scale=enemyScale(S.t,S.tier,NP(),big);
 const e={id:S.nid++,type,x,z,hp:T.hp*scale.hp,mhp:T.hp*scale.hp,sp:T.sp*scale.speed,dmg:T.dmg*scale.damage,r:T.r,fl:0,ph:Math.random()*6,kx:0,kz:0};
 if(!big&&type!=='krampus'&&Math.random()<eliteChance(S.tier)){e.el=1;e.hp*=2.6;e.mhp*=2.6;e.dmg*=1.35;e.r*=1.25}
 S.en.push(e);return e}
function DMG(){return enemyScale(S.t,S.tier,NP()).damage}
function spawner(dt){const t=S.t;const wave=waveProfile(t,NP()),pressure=S.mini?ENCOUNTER_RULES.miniWaveMul:S.mission?ENCOUNTER_RULES.eventWaveMul:1;S.spawnT+=dt*wave.rate*pressure;
 // Fractional credits avoid large spawn bursts and frame-rate dependence.
 while(S.spawnT>=1){S.spawnT-=1;spawn(drawEnemy(t,S.tier))}
 if(NP()>1&&alive().length>=2&&!S.mission&&!S.mini&&t>=S.krNext&&!S.en.some(e=>e.type==='krampus')){S.krNext=t+180+Math.random()*180;const al=alive(),tg=al[(Math.random()*al.length)|0];const e=spawn('krampus');if(e){e.tgt=tg.id;e.hp=e.mhp=ENEMIES.krampus.hp*(1+.11*S.tier)*(1+.40*(NP()-1));fx('banner',`Krampus wyszedł z lasu. Poluje na: ${tg.name}!`)}}
 if(t>=S.bossNext&&!S.boss){const kind=bossType(S.tier),sa=kind==='santa';S.boss=spawn(kind);if(S.boss){fx('bvoice',sa?1:0);S.bossNext=Infinity;S.bn=sa?'Święty Mikołaj':'Król Skrzatów';fx('banner',sa?'Święty Mikołaj nadchodzi! Uważaj na wielkie prezenty':'Król Skrzatów nadchodzi!')}}}
// ---------- optional encounters (host simulation only) ----------
const ECR=ENCOUNTER_RULES;
function encounterName(k){const d=MISSIONS[k]||MINIBOSSES[k];return LANG==='en'?(d?.en||k):(d?.n||k)}
function encounterBanner(pl,en){fx('encmsg',pl,en)}
function eventSites(n,order){
 if(!n)return [];
 const al=alive().filter(p=>!p.carried);
 if(!al.length)return null;
 const origin=al[(Math.random()*al.length)|0],sites=[];
 for(let i=0;i<80&&sites.length<n;i++){
  const a=Math.random()*Math.PI*2,r=8+Math.random()*8;
  const x=origin.x+Math.cos(a)*r,z=origin.z+Math.sin(a)*r,d=Math.hypot(x,z);
  if(d>ARENA-4||sites.some(s=>Math.hypot(s.x-x,s.z-z)<5)||Math.hypot(x-BDOOR.x,z-BDOOR.z)<4)continue;
  const point={x,z};treePush(point,order==='supply'?1.5:1);
  if(Math.hypot(point.x-x,point.z-z)>.05)continue;
  sites.push({x,z,done:false});
 }
 return sites.length===n?sites:null;
}
function startMission(kind){
 if(S.mission||S.mini||S.boss||S.festo||!own(MISSIONS,kind))return false;
 const d=MISSIONS[kind],sites=eventSites(d.sites,kind);
 if(!sites)return false;
 S.mission={id:S.nid++,kind,left:d.duration,progress:0,sites,next:.9};
 S.lastMission=kind;
 if(kind==='supply')encounterBanner('Zrzut zaopatrzenia! Przejmij złotą strefę (6 s)','Supply drop! Secure the gold zone (6 s)');
 if(kind==='cookies')encounterBanner('Zaginione pierniki! Zbierz 3 zapasy zaznaczone na mapie','Lost gingerbread! Collect 3 marked caches');
 if(kind==='storm')encounterBanner('Zamieć lodowa! Unikaj niebieskich kręgów przez 18 s','Ice storm! Avoid blue circles for 18 s');
 return true;
}
function recoverEncounterGems(sites,radius=ECR.recoverRadius){
 for(const g of S.gems)if(!g.dead&&sites.some(p=>Math.hypot(g.x-p.x,g.z-p.z)<radius)){g.pull=true;g.mag=1}
}
function finishMission(success,cancelled=false){
 const m=S.mission;if(!m)return;
 const d=MISSIONS[m.kind];S.mission=null;
 S.hazards=S.hazards.filter(h=>h.owner!==m.id);
 S.eventNext=S.t+ECR.eventGap+Math.random()*ECR.eventGapJitter;
 if(success){
  const xp=Math.round((m.kind==='cookies'?d.xp-3*ECR.cookiePartial:d.xp)*(1+.25*(NP()-1)));S.xp+=xp;recoverEncounterGems(alive().filter(p=>!p.carried));S.score+=Math.round(d.score*(1+.1*S.tier));
  if(m.kind==='supply')for(const p of alive().filter(p=>!p.carried)){
   p.hp=Math.min(p.mhp,p.hp+ECR.supplyHeal);p.buff=Math.max(p.buff||0,ECR.supplyBuff);
   fx('heal',r1(p.x),r1(p.z));
  }
  fx('lvl');
  encounterBanner(d.n+' — ukończono! +'+xp+' XP'+(m.kind==='supply'?', leczenie i przyspieszenie.':'.'),d.en+' — completed! +'+xp+' XP'+(m.kind==='supply'?', healing and speed boost.':'.'));
 }else if(cancelled)encounterBanner('Wydarzenie przerwane — nadciąga boss.','Event interrupted — boss approaching.');
 else encounterBanner('Czas minął — '+d.n+'.','Time expired — '+d.en+'.');
}
function addEncounterHazard(owner,x,z,rad,left,dmg,freeze){
 if(S.hazards.length>=ECR.maxHazards)return false;
 S.hazards.push({id:S.nid++,owner,x,z,rad,left,dmg,freeze});return true;
}
function missionTick(dt){
 const m=S.mission;if(!m)return;
 const d=MISSIONS[m.kind],step=Math.min(dt,m.left);
 m.left=Math.max(0,m.left-dt);
 const al=alive().filter(p=>!p.carried&&p.y<.65);
 if(m.kind==='supply'){
  const o=m.sites[0],on=al.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<d.radius);
  m.progress=Math.max(0,Math.min(d.goal,m.progress+(on?step:-step*.6)));
 }else if(m.kind==='cookies'){
  for(const o of m.sites)if(!o.done&&al.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<d.radius)){
   o.done=true;fx('heal',r1(o.x),r1(o.z));m.progress++;S.xp+=ECR.cookiePartial*(1+.25*(NP()-1));recoverEncounterGems([o],8);
  }
 }else{
  m.progress=d.duration-m.left;m.next-=step;
  if(!S.festo&&m.next<=0&&m.left>=1.15){
   const targets=alive().filter(p=>!p.carried);
   if(targets.length){
    const p=targets[(Math.random()*targets.length)|0];
    addEncounterHazard(m.id,p.x,p.z,2.4,1.15,6*DMG(),.65);
   }
   m.next=ECR.stormInterval;
  }
 }
 if(m.progress>=d.goal-1e-8)finishMission(true);
 else if(m.left<=0)finishMission(false);
}
function startMini(kind){
 if(S.mini||S.mission||S.boss||S.festo||!isMiniboss(kind))return false;
 const e=spawn(kind);if(!e)return false;
 if(S.tier===0){e.hp*=ECR.earlyMiniHp;e.mhp=e.hp}
 e.cd=1.5;e.miniCast=0;S.mini=e;S.miniLeft=ECR.miniTime;S.lastMini=kind;
 const d=MINIBOSSES[kind];encounterBanner('Miniboss: '+d.n+'! Masz 30 s.','Miniboss: '+d.en+'! You have 30 s.');
 return true;
}
function finishMini(e,won,cancelled=false){
 if(S.mini!==e)return;
 S.mini=null;S.miniLeft=0;S.hazards=S.hazards.filter(h=>h.owner!==e.id);
 S.miniNext=S.t+ECR.miniGap+Math.random()*ECR.miniGapJitter;
 const d=MINIBOSSES[e.type];
 if(won){
  // One fixed upgrade, never a golden roll. Crowded loot slots exchange
  // the crate for XP without destroying existing boss or disco chests.
  recoverEncounterGems(alive().filter(p=>!p.carried));const crate=S.chests.length<4;
  if(crate)S.chests.push({x:e.x,z:e.z,g:0,fixed:1});
  else combineGem(S.gems,{x:e.x,z:e.z,v:10,ph:0,pull:false});
  fx('lvl');encounterBanner('Miniboss pokonany — '+d.n+(crate?'! Skrzynia z ulepszeniem.':'! Bonus XP.'),'Miniboss defeated — '+d.en+(crate?'! Upgrade chest.':'! Bonus XP.'));
 }else{
  e.hp=0;e.selfdet=1;e.gone=1;fx('poof',r1(e.x),r1(e.z));
  if(!cancelled)encounterBanner(d.n+' ucieka w las!','The '+d.en+' retreats into the forest!');
 }
}
function hazardTick(dt){
 for(const h of S.hazards){
  h.left-=dt;if(h.left>0)continue;
  h.dead=true;fx('frost',r1(h.x),r1(h.z),h.rad);
  for(const p of alive())if(!p.carried&&!p.dashing&&p.inv<=0&&p.y<.65&&Math.hypot(p.x-h.x,p.z-h.z)<h.rad+.3){
   hurt(p,h.dmg);if(!p.down){p.frz=Math.max(p.frz||0,h.freeze);p.moving=false}
  }
 }
 S.hazards=S.hazards.filter(h=>!h.dead);
}
function encounterTick(dt){
 // Main boss has precedence. An active party cancels hostile warnings,
 // but optional objective deadlines keep running so their reserved window stays valid.
 if(S.boss&&S.boss.hp>0){
  if(S.mission)finishMission(false,true);
  if(S.mini)finishMini(S.mini,false,true);
  return;
 }
 if(S.festo)S.hazards=[];
 if(S.mission){missionTick(dt);return}
 if(S.mini){
  if(S.mini.hp<=0){finishMini(S.mini,false);return}
  S.miniLeft-=dt;if(S.miniLeft<=1e-8)finishMini(S.mini,false);
  return;
 }
 if(S.festo||S.en.some(e=>e.hp>0&&e.type==='krampus'))return;
 const eventDue=S.t>=S.eventNext,miniDue=S.t>=S.miniNext;
 if(!eventDue&&!miniDue)return;
 const choices=eventDue?Object.keys(MISSIONS).filter(k=>k!==S.lastMission&&fitsEncounter(S.t,S.bossNext,MISSIONS[k].duration)):[];
 const miniOK=miniDue&&(S.lvl>=ECR.miniMinLevel||S.tier>0)&&fitsEncounter(S.t,S.bossNext,ECR.miniTime);
 if(choices.length&&(!miniOK||S.eventNext<=S.miniNext)){
  if(!startMission(chooseDifferent(choices,S.lastMission)))S.eventNext=S.t+8;
 }else if(miniOK){
  if(!startMini(chooseDifferent(Object.keys(MINIBOSSES),S.lastMini)))S.miniNext=S.t+8;
 }
}
// ---------- combat ----------
function hit(e,d,kx=0,kz=0,by=null,cc=false){if(e.hp<=0)return;if(by){e.lh=by;if(cc&&L('crit',by)&&Math.random()<Math.min(ECON.critCap,ECON.crit*L('crit',by))){d*=2;e.dcr=1;fx('crit',r1(e.x),r1(e.z))}}e.dacc=(e.dacc||0)+d;e.hp-=d;e.fl=.09;e.kx+=kx;e.kz+=kz;if(e.hp<=0){dnFlush(e);kill(e)}}
// damage is summed per gnome and shown a few times per second, so numbers stay readable and cheap to send
function dnFlush(e){if(!(e.dacc>0))return;fx('dn',r1(e.x),r1(e.z),Math.round(e.dacc),e.dcr?1:0,r1(1.1*TYPES[e.type].sc+.4));e.dacc=0;e.dcr=0;e.dT=.22}
const CB_T=[25,50,100,200,300,500,750,1000],CB_N=n=>n>=300?'Unaufhaltsam!':n>=200?'Wunderbar!':n>=100?'Blitzkrieg!':n>=50?'Sehr gut!':'Gut!';
const SCORE={frost:30,healer:40,krampus:300,santa:1500,kami:20,thrower:25,nut:35,gnome:10,runner:15,snow:60,boss:1000,iceguard:240,nutcaptain:220};
function kill(e){if(e.type==='krampus'&&e.carry){krRelease(e,'uratowany');}if(e.type==='kami'&&!e.blown){e.blown=1;kboom(e.x,e.z,2.6,23*DMG(),e)}if(e.selfdet)return;S.kills++;S.cb++;S.cbT=3;if(CB_T.includes(S.cb)||S.cb>1000&&S.cb%500===0)fx('combo',S.cb);if(!(S.fz>0)&&++S.fzc>=ECON.frenzyThreshold){S.fz=ECON.frenzySeconds;S.fzc=0;fx('frenzy')}
 S.score+=SCORE[e.type]*(1+.25*S.tier)*(e.el?3:1)*(1+Math.min(S.cb,200)/200);const T=TYPES[e.type];fx('kill',r1(e.x),r1(.6*T.sc),r1(e.z),e.type==='boss'||e.type==='santa'?1:0);
 const big=e.type==='boss'||e.type==='santa',mini=isMiniboss(e.type),n=big?20:mini?5:1,v=killXP(e.type,!!e.el,S.cb)/n;
 for(let i=0;i<n;i++)combineGem(S.gems,{x:e.x+(Math.random()-.5)*(n>1?3:.2),z:e.z+(Math.random()-.5)*(n>1?3:.2),v,ph:Math.random()*6,pull:false});
 const luck=Math.max(0,...S.pl.map(p=>L('luck',p))),drops=dropRates(e.type,!!e.el,luck,NP());
 if(e.lh&&!e.lh.down&&L('vamp',e.lh)&&(e.lh.vb||0)>0){const h=Math.min(e.lh.vb,ECON.vamp*L('vamp',e.lh));e.lh.vb-=h;e.lh.hp=Math.min(e.lh.mhp,e.lh.hp+h)}
 if(mini){finishMini(e,true);return}
 if(Math.random()<drops.heal&&S.mugs.length<30)S.mugs.push({x:e.x,z:e.z});
 if(Math.random()<drops.buff&&S.chocs.length<20)S.chocs.push({x:e.x+.6,z:e.z});
 if(S.t>=S.radioNext&&!S.radios.length&&!S.barr&&Math.random()<drops.radio){S.radios.push({x:e.x-.6,z:e.z});S.radioNext=S.t+145}
 if(S.t>=S.magNext&&!S.mags.length&&Math.random()<drops.magnet){S.mags.push({x:e.x,z:e.z+.6});S.magNext=S.t+105}
 if(S.chests.length<4&&!S.festo&&S.t>=S.discoNext&&!S.chests.some(c=>c.g===2)&&Math.random()<drops.disco){S.chests.push({x:e.x+.8,z:e.z+.8,g:2});S.discoNext=S.t+160}
 if(Math.random()<drops.chest){
  // Boss chest is guaranteed even when the ordinary chest slots are occupied.
  // Evicted loot becomes XP locally instead of disappearing.
  if(big&&S.chests.length>=4){const i=S.chests.findIndex(c=>!c.boss);const old=S.chests.splice(i>=0?i:0,1)[0];combineGem(S.gems,{x:old.x,z:old.z,v:12,ph:0,pull:false})}
  if(S.chests.length<4)S.chests.push({x:e.x,z:e.z-.8,g:Math.random()<drops.gold?1:0,boss:big});
 }
 if(e===S.boss){const wasSanta=e.type==='santa';S.boss=null;S.tier++;S.bossNext=S.t+ECON.bossInterval;fx('banner',wasSanta?`Święty Mikołaj pokonany! Trudność ${S.tier+1}`:S.tier===ECON.helperTier&&!S.h?'2 bossów pokonanych! Pomocnik czeka w bunkrze (złoty słup światła)':`Król pokonany! Trudność ${S.tier+1}: skrzaty silniejsze i szybsze`)}}
function krRelease(e,how){const p=S.pl.find(q=>q.id===e.carry);e.carry=null;if(!p)return;p.carried=0;p.tp=(p.tp|0)+1;p.x=e.x;p.z=e.z;treePush(p,.35);p.inv=1.5;
 fx('poof',r1(e.x),r1(e.z));fx('banner',how==='uratowany'?`${p.name} uratowany z kosza Krampusa!`:`Krampus porzucił ${p.name} daleko od oddziału!`)}
function krampusAI(e,dt){
 if(!e.carry){let tp=S.pl.find(p=>p.id===e.tgt&&!p.down&&!p.carried);if(!tp){const al=alive().filter(p=>!p.carried);if(!al.length)return;tp=al[(Math.random()*al.length)|0];e.tgt=tp.id}
  const dx=tp.x-e.x,dz=tp.z-e.z,d=Math.hypot(dx,dz)||1;e.x+=dx/d*e.sp*dt+e.kx*dt;e.z+=dz/d*e.sp*dt+e.kz*dt;e.kx*=.9;e.kz*=.9;e.fl-=dt;
  if(d<1.1&&tp.y<.6){const others=alive().filter(p=>p!==tp);let cx=0,cz=0;for(const o of others){cx+=o.x;cz+=o.z}if(others.length){cx/=others.length;cz/=others.length}else{cx=tp.x;cz=tp.z}
   let ux=tp.x-cx,uz=tp.z-cz,ul=Math.hypot(ux,uz);if(ul<1){const a=Math.random()*6.28;ux=Math.cos(a);uz=Math.sin(a);ul=1}ux/=ul;uz/=ul;
   let tx=cx+ux*42,tz=cz+uz*42;const tl=Math.hypot(tx,tz);if(tl>ARENA-4){tx*=(ARENA-4)/tl;tz*=(ARENA-4)/tl}if(Math.hypot(tx-cx,tz-cz)<20){tx=-cx*.8;tz=-cz*.8}
   e.carry=tp.id;e.tx=tx;e.tz=tz;e.ct=0;tp.carried=e.id;tp.moving=false;fx('banner',`Krampus porwał ${tp.name}! Zestrzelcie go!`)}
  return}
 const p=S.pl.find(q=>q.id===e.carry);if(!p){e.carry=null;return}
 const dx=e.tx-e.x,dz=e.tz-e.z,d=Math.hypot(dx,dz);e.ct+=dt;const sp=Math.max(11,e.sp*1.5);
 if(d>.6){e.x+=dx/d*Math.min(d,sp*dt);e.z+=dz/d*Math.min(d,sp*dt)}
 p.x=e.x;p.z=e.z;p.y=0;p.inv=Math.max(p.inv,.2);
 if(d<=.6||e.ct>7){krRelease(e,'porzucony');e.hp=0;e.selfdet=1;e.gone=1}}
function hurt(p,dmg){if(p.down||p.inv>0||p.carried)return;dmg*=(1-Math.min(ECON.armorCap,ECON.armor*L('armor',p)))*(p.trench>0?.5:1);if(p.eb)dmg*=1-ECON.partyEng;p.hp-=dmg;p.inv=.4;if(!(S.fz>0))S.fzc=0;if(p.hp<=0){p.hp=0;p.down=true;p.rev=0;p.helpT=10;fx('help',r1(p.x),r1(p.z));if(NP()>1)fx('banner',`${p.name} jest ranny!`)}}
function nearest(rng,pick,o){let best=null,bd=rng*rng;for(const e of S.en){if(e.hp<=0)continue;const dx=e.x-o.x,dz=e.z-o.z,d=dx*dx+dz*dz;if(pick==='fat'){if(d<bd&&(!best||e.hp>best.hp))best=e}else if(d<bd){bd=d;best=e}}return best}
function shoot(dirA,spd,dmg,pierce,life,o,red=false,evo=null){const by=o&&o.w?o:null;S.bul.push({x:o.x+Math.sin(dirA)*.4,z:o.z+Math.cos(dirA)*.4,y:(o.y||0)+1.15,vx:Math.sin(dirA)*spd,vz:Math.cos(dirA)*spd,dmg,pierce,l:life,hit:new Set(),by,red,evo,ric:by&&!red?Math.floor(L('ric',by)+Math.random()):0});S.shots++}
function boom(x,z,rad,dmg,g,by=null,evo=null){fx('boom',r1(x),r1(z),rad,g?1:0);
 around(x,z,e=>{const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz);if(d<rad+e.r){const kb=11*(1-.5*Math.min(1,d/rad))*(e.type==='boss'?.12:isMiniboss(e.type)?.36:e.type==='snow'?.45:1)*(evo==='pz'&&!heavyTarget(e)&&e.type!=='krampus'?1.4:1);
  hit(e,dmg*(1-.4*d/rad),dx/(d||1)*kb,dz/(d||1)*kb,by,true);
  if(e.hp>0&&evo==='gren')ignite(e,dmg*.12,2,by);
  if(e.hp>0&&evo==='pz'&&!heavyTarget(e)&&e.type!=='krampus')e.stun=Math.max(e.stun||0,.4)}},Math.ceil(rad/CS)+1)}
function kboom(x,z,rad,dmg,src){fx('kboom',r1(x),r1(z),rad);
 for(const p of S.pl)if(Math.hypot(p.x-x,p.z-z)<rad+.3&&p.y<.6)hurt(p,dmg);
 if(S.h&&Math.hypot(S.h.x-x,S.h.z-z)<rad+.3)hurtHelper(dmg);around(x,z,e=>{if(e===src)return;const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz);if(d<rad+e.r)hit(e,dmg*1.6,dx/(d||1)*7,dz/(d||1)*7)},2)}
// Burn refreshes the strongest active effect, never stacks DPS. Keep the
// source separate from last-hit credit for multiplayer kills.
function ignite(e,dps,seconds,by){
 if(e.hp<=0)return;
 if(!(e.burn>0)||dps>=e.bdps){e.bdps=dps;e.burn=seconds;e.burnBy=by}
}
const heavyTarget=e=>e.type==='boss'||e.type==='santa'||isMiniboss(e.type);
const priorityTarget=e=>heavyTarget(e)||!!e.el||SPECIAL.has(e.type);
function guidedTurn(b,e){
 if(b.evo!=='snip'||!priorityTarget(e))return false;
 let next=null,bd=64;
 around(b.x,b.z,o=>{if(!priorityTarget(o)||b.hit.has(o))return;const d=(o.x-b.x)**2+(o.z-b.z)**2;if(d<bd){bd=d;next=o}},5);
 if(!next)return false;
 const a=Math.atan2(next.x-b.x,next.z-b.z),sp=Math.hypot(b.vx,b.vz);
 b.vx=Math.sin(a)*sp;b.vz=Math.cos(a)*sp;b.dmg*=.65;b.evo=null;
 b.pierce=Math.max(1,b.pierce);b.l=Math.max(b.l,.22);return true;
}
// ---------- helper from the bunker (one per squad) ----------
const HELP={kar:{n:'Strzelec',w:'Kar98k',d:'Celne strzały z dystansu, przebija kilku skrzatów',look:{hat:'m43',uni:'feldbluse'}},
 mp40:{n:'Szturmowiec',w:'MP40',d:'Seria z bliska, kosi roje',look:{hat:'stahlhelm',uni:'winter',gun:'mp40'}},
 mg42:{n:'Kaemista',w:'MG42',d:'Ogromna szybkostrzelność, zatrzymuje się, żeby strzelać',look:{hat:'pelz',uni:'mantel',gun:'stg'}},
 gren:{n:'Grenadier',w:'Granaty',d:'Rzuca granatami w tłum, odpycha skrzaty',look:{hat:'feldmuetze',uni:'tropen'}}};
function recruit(k,owner){if(!own(HELP,k)||S.h||S.tier<ECON.helperTier||S.t<S.hReadyAt)return;const lv=Math.min(5,2+Math.floor((S.tier-ECON.helperTier)/2)),hp=185*(1+.10*S.tier)*(1+.22*(NP()-1));
 S.h={k,lv,owner,x:BDOOR.x+1,z:BDOOR.z+1,y:0,yaw:0,hp,mhp:hp,inv:0,cd:0,moving:false};const o=S.pl.find(p=>p.id===owner);
 fx('banner',`${HELP[k].n} dołącza do oddziału${o&&NP()>1?' ('+o.name+')':''}!`);fx('lvl')}
function helper(dt){const h=S.h;if(!h)return;h.inv-=dt;h.hp=Math.min(h.mhp,h.hp+ECON.helperRecovery*dt);
 let o=S.pl.find(p=>p.id===h.owner&&!p.down)||alive()[0];if(!o)return;
 const side=1.6,fx_=o.x-Math.sin(o.yaw)*1.4+Math.cos(o.yaw)*side,fz=o.z-Math.cos(o.yaw)*1.4-Math.sin(o.yaw)*side;
 const dx=fx_-h.x,dz=fz-h.z,d=Math.hypot(dx,dz);const W=WEP[h.k],lv=h.lv-1;const tg=nearest(typeof W.rng==='number'?W.rng:W.rng[lv],null,h);
 const hold=h.k==='mg42'&&tg&&d<6;h.moving=d>1&&!hold;
 if(d>25){h.x=fx_;h.z=fz}else if(h.moving){const sp=Math.min(d*3,6.6);h.x+=dx/d*sp*dt;h.z+=dz/d*sp*dt;h.yaw=Math.atan2(dx,dz)}
 treePush(h,.35);h.cd-=dt;
 if(tg){h.yaw=Math.atan2(tg.x-h.x,tg.z-h.z);if(h.cd<=0){const a=h.yaw;
  if(h.k==='kar'){shoot(a,46,W.dmg[lv],W.pierce[lv],.38,h);fx('ws','kar',r1(h.x),r1(h.z),.7);h.cd=nextCooldown(h.cd,W.cd[lv])}
  else if(h.k==='mp40'){shoot(a+(Math.random()-.5)*.16,34,W.dmg[lv],1,.45,h);fx('ws','mp40',r1(h.x),r1(h.z),.7);h.cd=nextCooldown(h.cd,W.cd[lv])}
  else if(h.k==='mg42'){if(!h.moving){shoot(a+(Math.random()-.5)*.1,34,W.dmg[lv],2,.45,h);fx('ws','mg42',r1(h.x),r1(h.z),.7);h.cd=nextCooldown(h.cd,W.cd[lv])}}
  else if(h.k==='gren'){S.proj.push({k:'g',id:S.nid++,sx:h.x,sz:h.z,tx:tg.x,tz:tg.z,t:0,T:.65,dmg:W.dmg[lv],rad:W.rad[lv],x:h.x,z:h.z,y:1.2});h.cd=nextCooldown(h.cd,W.cd[lv])}}}}
function useUlt(p){if(!p||!p.ult||p.ultCd>0||p.down||p.carried||S.state!=='play')return;const U=ULT[p.ult];p.ultCd=U.cd;const dm=dmgMul(p);
 if(p.ult==='stuka'){const a=p.aimT>0?p.aim:p.yaw;for(let i=0;i<8;i++)S.strikes.push({id:S.nid++,x:p.x+Math.sin(a)*(3+i*2.6),z:p.z+Math.cos(a)*(3+i*2.6),t:1.4+i*.12,rad:2.8,dmg:160*dm,by:p});fx('banner',`${p.name}: Nalot Stukasów!`)}
 else if(p.ult==='trench'){p.trench=4;fx('trench',r1(p.x),r1(p.z))}
 else if(p.ult==='flare'){gridBuild2();around(p.x,p.z,e=>{if(Math.hypot(e.x-p.x,e.z-p.z)<12)e.slow=4},7);fx('flare',r1(p.x),r1(p.z))}
 else if(p.ult==='whistle'){gridBuild2();around(p.x,p.z,e=>{const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d<6+e.r){const big=heavyTarget(e);e.stun=big?.2:.8;hit(e,20*dm,dx/(d||1)*(big?3:18),dz/(d||1)*(big?3:18),p)}},4);fx('whistle',r1(p.x),r1(p.z))}}
function ultKey(){const m=me();if(!m||!m.ult)return;if(NET.mode==='client')sendHost({t:'ult'});else useUlt(m)}
function hurtHelper(dmg){const h=S.h;if(!h||h.inv>0)return;h.hp-=dmg;h.inv=.5;if(h.hp<=0){fx('hdie',r1(h.x),r1(h.z));fx('banner',`${HELP[h.k].n} poległ. Zastępstwo w bunkrze za 75 s.`);S.h=null;S.hReadyAt=S.t+ECON.helperCooldown}}
// ---------- weapons (per player) ----------
function weapons(p,dt){const dm0=dmgMul(p),cm=cdMul(p);
 for(const k in p.w){const lv=p.w[k]-1,W=WEP[k],dm=dm0*(1+(p.wq&&p.wq[k]||0)),ev=evolved(p,k);p.cd[k]=(p.cd[k]||0)-dt;const aimAt=a=>{p.aim=a;p.aimT=.35};
  if(k==='flame'){const tg=nearest(W.rng[lv],null,p);if(tg){const a=Math.atan2(tg.x-p.x,tg.z-p.z);aimAt(a);p.fla=.15;p.fyaw=a;let contact=false;
    around(p.x,p.z,e=>{const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d<W.rng[lv]+e.r){let da=Math.abs(Math.atan2(dx,dz)-a);if(da>Math.PI)da=2*Math.PI-da;if(da<.45){contact=true;hit(e,W.dps[lv]*dm*dt/cm,0,0,p)}}},3);if(ev&&contact)p.hp=Math.min(p.mhp,p.hp+.8*dt)}
   continue}
  if(p.cd[k]>0)continue;
  if(k==='mg42'&&(p.moving||p.y>.05))continue;
  if(k==='bay'){let any=false,slain=false;around(p.x,p.z,e=>{if(Math.hypot(e.x-p.x,e.z-p.z)<W.rad[lv]*.8+e.r)any=true},2);if(!any)continue;
   around(p.x,p.z,e=>{const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d<W.rad[lv]+e.r){const kb=6*(heavyTarget(e)?.1:1);hit(e,W.dmg[lv]*dm,dx/(d||1)*kb,dz/(d||1)*kb,p,true);if(e.hp<=0)slain=true}},2);
   if(ev&&slain&&(p.bayHealAt||0)<=S.t){p.hp=Math.min(p.mhp,p.hp+2);p.bayHealAt=S.t+1}
   fx('slash',r1(p.x),r1(p.z),W.rad[lv]);p.cd[k]=nextCooldown(p.cd[k],W.cd[lv]*cm);continue}
  if(k==='mine'){if(S.mines.filter(m=>m.by===p).length>=W.max[lv]){p.cd[k]=.5;continue}S.mines.push({id:S.nid++,x:p.x,z:p.z,arm:ev?.25:.6,trigger:ev?1.2:.55,l:35,dmg:W.dmg[lv]*dm,rad:W.rad[lv],by:p});p.cd[k]=nextCooldown(p.cd[k],W.cd[lv]*cm);continue}
  if(k==='snip'){let tg=null,bd=1e9;for(const e of S.en){if(e.hp<=0||!SPECIAL.has(e.type))continue;const d=(e.x-p.x)**2+(e.z-p.z)**2;if(d<bd){bd=d;tg=e}}
   if(!tg)tg=S.boss&&S.boss.hp>0?S.boss:nearest(30,'fat',p);if(!tg)continue;const a=Math.atan2(tg.x-p.x,tg.z-p.z);aimAt(a);shoot(a,95,W.dmg[lv]*dm,12,1.4,p,true,ev?'snip':null);p.cd[k]=nextCooldown(p.cd[k],W.cd[lv]*cm);continue}
  if(k==='kar'){const tg=nearest(W.rng,null,p);if(!tg)continue;const a=Math.atan2(tg.x-p.x,tg.z-p.z);aimAt(a);const n=W.shots[lv];for(let i=0;i<n;i++){shoot(a+(i-(n-1)/2)*.12,46,W.dmg[lv]*dm,W.pierce[lv],.38,p,false,ev?'kar':null);fx('ws','kar',r1(p.x),r1(p.z),1,i*.06)}p.cd[k]=nextCooldown(p.cd[k],W.cd[lv]*cm)}
  else if(k==='stg'){const tg=nearest(W.rng,null,p);if(!tg){p.sb=0;continue}if(!(p.sb>0))p.sb=W.cnt[lv];const a=Math.atan2(tg.x-p.x,tg.z-p.z);aimAt(a);const final=ev&&p.sb===1;shoot(a+(Math.random()-.5)*.06,38,W.dmg[lv]*dm*(final?1.2:1),final?3:1,.6,p);fx('ws','stg',r1(p.x),r1(p.z));p.sb--;p.cd[k]=nextCooldown(p.cd[k],p.sb>0?.085:W.cd[lv]*cm)}
  else if(k==='mp40'||k==='mg42'){const tg=nearest(W.rng,null,p);if(!tg)continue;const a=Math.atan2(tg.x-p.x,tg.z-p.z);aimAt(a);shoot(a+(Math.random()-.5)*(k==='mp40'?.16:.1),34,W.dmg[lv]*dm,k==='mg42'?2:1,.45,p,false,ev?k:null);fx('ws',k,r1(p.x),r1(p.z));p.cd[k]=nextCooldown(p.cd[k],W.cd[lv]*cm*(ev&&k==='mp40'&&p.moving?.8:1))}
  else if(k==='gren'){const tg=nearest(W.rng,null,p);if(!tg)continue;for(let i=0;i<W.cnt[lv];i++){const tx=tg.x+(Math.random()-.5)*(i?4:1),tz=tg.z+(Math.random()-.5)*(i?4:1);S.proj.push({k:'g',id:S.nid++,sx:p.x,sz:p.z,tx,tz,t:0,T:.65,dmg:W.dmg[lv]*dm,rad:W.rad[lv],x:p.x,z:p.z,y:1.2,by:p,evo:ev?'gren':null})}p.cd[k]=nextCooldown(p.cd[k],W.cd[lv]*cm)}
  else if(k==='pz'){const tg=nearest(W.rng,'fat',p);if(!tg)continue;const a0=Math.atan2(tg.x-p.x,tg.z-p.z);aimAt(a0);for(let i=0;i<W.cnt[lv];i++){const a=a0+(i?(i%2?1:-1)*Math.ceil(i/2)*.28:0);S.proj.push({k:'r',id:S.nid++,x:p.x+Math.sin(a)*.8,z:p.z+Math.cos(a)*.8,y:p.y+1.25,vx:Math.sin(a)*15,vz:Math.cos(a)*15,l:1.6,dmg:W.dmg[lv]*dm,rad:W.rad[lv],by:p,evo:ev?'pz':null});S.shots++;fx('muzzle',r1(p.x-Math.sin(a)*.5),r1(p.y+1.25),r1(p.z-Math.cos(a)*.5));fx('ws','pz',r1(p.x),r1(p.z),1,i*.12)}p.cd[k]=nextCooldown(p.cd[k],W.cd[lv]*cm)}}}
// ---------- input ----------
addEventListener('keydown',e=>{if(e.target&&['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;K[e.code]=1;if(e.code==='KeyE'&&S.state==='play'&&nearDoor())openBunker();if(e.code==='KeyQ'&&S.state==='play'&&!e.repeat)ultKey();if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
 if((e.code==='KeyP'||e.code==='Escape')&&NET.mode==='solo'){if(S.state==='play')pause(true);else if(S.state==='pause')pause(false)}
 if($('ovLevel').classList.contains('on')&&/^Digit[1-4]$/.test(e.code)){const b=$('lvCards').children[+e.code.slice(5)-1];if(b)b.click()}});
addEventListener('keyup',e=>{K[e.code]=0});
const joy={id:null,ox:0,oy:0,x:0,y:0};
wrap.addEventListener('pointerdown',e=>{if(S.state!=='play'||bunkerOpen||e.pointerType==='mouse'||joy.id!==null)return;if(e.clientX>innerWidth*.6&&e.clientY>innerHeight*.55)return;joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;const j=$('joy');j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.style.display='block';$('knob').style.transform=''});
addEventListener('pointermove',e=>{if(e.pointerId!==joy.id)return;let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const d=Math.hypot(dx,dy),m=50;if(d>m){dx*=m/d;dy*=m/d}joy.x=dx/m;joy.y=dy/m;$('knob').style.transform=`translate(${dx}px,${dy}px)`});
const joyEnd=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;$('joy').style.display='none'};
addEventListener('pointerup',joyEnd);addEventListener('pointercancel',joyEnd);
let jumpQ=false,dashQ=false;
$('bJump').addEventListener('pointerdown',e=>{e.stopPropagation();jumpQ=true});$('bUlt').addEventListener('pointerdown',e=>{e.stopPropagation();ultKey()});$('ulti').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();ultKey()});$('bDash').addEventListener('pointerdown',e=>{e.stopPropagation();dashQ=true});
const touchDev=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
$('bPause').onclick=()=>pause(true);$('bSnd').onclick=()=>$('sndPanel').classList.toggle('on');
for(const el of document.querySelectorAll('[data-vol]'))el.addEventListener('input',()=>{VOL[el.dataset.vol]=el.value/100;applyVol();if(el.dataset.vol==='sfx')snd('pick')});applyVol(false);$('bResume').onclick=()=>pause(false);
addEventListener('blur',()=>{if(S.state==='play'&&NET.mode==='solo')pause(true);clearInput()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(S.state==='play'&&NET.mode==='solo')pause(true)}});
// Predict local movement; the host runs the same movement code from input, never client positions.
let jumpHeld=false,localInput={x:0,z:0,jump:false,dash:false};
function clearInput(){for(const k in K)K[k]=0;joy.id=null;joy.x=joy.y=0;jumpQ=dashQ=jumpHeld=false;localInput={x:0,z:0,jump:false,dash:false};$('joy').style.display='none'}
function readInput(){
 const enabled=S.state==='play'&&!bunkerOpen&&!document.hidden;
 const j=enabled&&!!K.Space;
 const jump=enabled&&(jumpQ||(j&&!jumpHeld)),dashTap=enabled&&dashQ;
 const dash=enabled&&!!(K.ShiftLeft||K.ShiftRight);
 const v=enabled?normalizeInput((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+joy.x,(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)+joy.y):{x:0,z:0};
 jumpHeld=j;jumpQ=dashQ=false;
 if(jump)NET.jumpSeq++;if(dashTap)NET.dashSeq++;
 localInput={...v,jump,dash};
 return {...v,jump,dash:dash||dashTap};
}
function movePlayer(p,dt,input){
 if(p.down||p.carried||p.frz>0||p.trench>0){p.moving=false;p.dashing=false;return}
 const {x:mx,z:mz}=normalizeInput(input.x,input.z),ml=Math.hypot(mx,mz);p.moving=ml>.15;
 if(p.moving){p.dx=mx/Math.max(ml,1e-3);p.dz=mz/Math.max(ml,1e-3)}
 p.dashCd=Math.max(0,p.dashCd-dt);
 if(input.dash&&p.dashCd<=0){p.dash=.22;p.dashCd=dashCooldown(p);if(NET.mode!=='client')p.inv=Math.max(p.inv,.3);emit(p.x,.2,p.z,10,FXC.white,3,.4,1)}
 const sp=6*(1+ECON.speed*L('spd',p))*(p.buff>0?ECON.buffSpeed:1);
 if(p.dash>0){p.dash=Math.max(0,p.dash-dt);p.x+=p.dx*sp*2.8*dt;p.z+=p.dz*sp*2.8*dt}else{p.x+=mx*sp*dt;p.z+=mz*sp*dt}p.dashing=p.dash>0;
 treePush(p,.35);const pd=Math.hypot(p.x,p.z);if(pd>ARENA){p.x*=ARENA/pd;p.z*=ARENA/pd}
 if(input.jump){if(p.y<=0){p.jc=1;p.vy=8;emit(p.x,.1,p.z,6,FXC.white,2,.3,1)}else if(L('pack',p)>=2&&p.jc<2){p.jc=2;p.vy=7.5;emit(p.x,p.y,p.z,8,FXC.white,2,.3,.5)}}
 p.vy-=24*dt;p.y=Math.max(0,p.y+p.vy*dt);if(p.y===0){p.vy=0;p.jc=0}
 if(p.moving)p.yaw=Math.atan2(p.dx,p.dz)
}
function moveLocal(p,dt){movePlayer(p,dt,readInput())}
function remoteMove(p,dt){
 const input=p.input;
 if(!input||performance.now()-input.at>750){movePlayer(p,dt,{x:0,z:0,jump:false,dash:false});return}
 movePlayer(p,dt,{x:input.x,z:input.z,jump:input.jump,dash:input.dash||input.dashTap});
 input.jump=input.dashTap=false;
}
// ---------- UI ----------
const DN=[];function dnAdd(x,y,z,v,c){if(!(v>0))return;if(DN.length>=70){const o=DN.shift();o.el.remove()}const el=document.createElement('div');el.className='dn'+(c?' c':'');el.textContent=v>=10000?(v/1000).toFixed(0)+'k':v>=1000?(v/1000).toFixed(1)+'k':String(v|0);$('dnums').append(el);DN.push({x:x+(Math.random()-.5)*.5,y,z,t:0,el,c})}
function dnDraw(dt){const W=innerWidth,H=innerHeight;for(let i=DN.length-1;i>=0;i--){const d=DN[i];d.t+=dt;if(d.t>.85){d.el.remove();DN.splice(i,1);continue}PV.set(d.x,d.y+d.t*1.1,d.z).project(cam);
 if(PV.z>1){d.el.style.display='none';continue}d.el.style.display='';d.el.style.left=((PV.x+1)/2*W)+'px';d.el.style.top=((1-PV.y)/2*H)+'px';const s=d.t<.12?.6+d.t/.12*(d.c?.75:.5):(d.c?1.35:1.1)-Math.min(.25,(d.t-.12));d.el.style.transform=`translate(-50%,-50%) scale(${s.toFixed(2)})`;d.el.style.opacity=d.t>.55?String(1-(d.t-.55)/.3):'1'}}
const chestTimers=makeTimers();function showChest(g,res){const box=$('chestBox'),sl=box.querySelector('.sl');chestTimers.clear();box.className=g===2?'d':g?'g':'';box.querySelector('h3').textContent=g===2?'Skrzynia disco!':g?'Złota skrzynia!':'Skrzynia!';sl.innerHTML='';box.style.display='block';
 const names=[...Object.values(WEP),...Object.values(PAS)].map(o=>o.n);res.forEach((r,i)=>{const d=document.createElement('div');sl.append(d);let k=0;const iv=chestTimers.every(()=>{d.textContent=names[(k++ +i*3)%names.length]},70);
  chestTimers.after(()=>{chestTimers.cancel(iv);d.className='done';const nm=r[0]==='f'?'Günther Fësto!':r[0]==='w'?WEP[r[1]]&&WEP[r[1]].n:r[0]==='p'?PAS[r[1]]&&PAS[r[1]].n:'Zapasy (+35 HP)';d.innerHTML='';d.append(uiIcon(r[0]==='f'?'festo':r[0]==='m'?'mug':r[1]));const rn=document.createElement('span');rn.className='reward-name';rn.textContent=nm||'?';d.append(rn);if(r[0]==='f'){const sm=document.createElement('small');sm.textContent='DJ na 41 s';d.append(sm)}else if(r[0]!=='m'){const sm=document.createElement('small');sm.textContent=`Poziom ${r[2]}`;d.append(sm)}snd(i===res.length-1&&g?'leg':'pick')},900+i*450)});
 chestTimers.after(()=>{box.style.display='none';wepUI()},900+res.length*450+2200)}
function clearTransientUI(){
 chestTimers.clear();$('chestBox').style.display='none';for(const d of DN)d.el.remove();DN.length=0;parts.length=0;
 for(const b of booms){b.t=0;b.m.visible=false}
 clearTimeout(banner.h);$('banner').style.opacity=0;$('encounter').style.display='none';$('hurt').style.opacity=0;cbLast=0;lastHp=null;lowSaid=false;wepKey='';hudT=0;
 festoMusic(false);if(ftrack)ftrack.pause();mDuck=1;dk=0;
}
let cbLast=0;function comboUI(){const c=$('combo'),on=(S.state==='play'||S.state==='level')&&(S.cb>=5||S.fz>0||S.fzc>=20);c.style.display=on?'block':'none';$('fzv').style.opacity=S.fz>0?'1':'0';if(!on)return;
 const b=c.querySelector('b');if(S.cb!==cbLast){b.textContent=S.cb>=5?'x'+S.cb:'';if(S.cb>cbLast){b.style.transform='scale(1.25)';setTimeout(()=>b.style.transform='',90)}cbLast=S.cb}
 c.querySelector('.cbt').style.visibility=S.cb>=5?'visible':'hidden';c.querySelector('.cbt i').style.width=(Math.max(0,Math.min(1,S.cbT/3))*100)+'%';c.querySelector('.fzb span').style.width=(S.fz>0?S.fz/ECON.frenzySeconds*100:S.fzc)+'%'}
function banner(t){const b=$('banner');b.textContent=t;b.style.opacity=1;clearTimeout(banner.h);banner.h=setTimeout(()=>b.style.opacity=0,2400)}
const RAR=['','Rzadka','Epicka','Legendarna'];
function card(o,slot=null){
 const b=document.createElement('button');b.type='button';b.className='card'+(o.isNew?' new':'')+(o.sel?' sel':'')+(o.rar?' r'+o.rar:'');
 b.dataset.kind=o.kind||'';if(o.selectable)b.setAttribute('aria-pressed',String(!!o.sel));
 const art=document.createElement('div');art.className='card-art';art.append(uiIcon(o.key||'snow'));
 const body=document.createElement('div');body.className='card-body';
 const tt=document.createElement('b');tt.textContent=o.n;const sm=document.createElement('small');sm.textContent=o.tag;const sp=document.createElement('span');sp.className='card-desc';sp.textContent=o.d;body.append(tt,sm,sp);
 if(o.evo){const r=document.createElement('span');r.className='evo-recipe'+(o.evo.unlocks?' unlock':'');r.textContent=(o.evo.active?'★ Aktywna: ':o.evo.unlocks?'★ Odblokujesz: ':o.evo.blocked?'Brak slotu: ':'Ewolucja: ')+o.evo.n+' · '+o.evo.recipe;const d=document.createElement('span');d.className='evo-effect';d.textContent=o.evo.d;body.append(r,d)}
 if(o.max){const bar=document.createElement('div');bar.className='level-pips';bar.setAttribute('aria-hidden','true');for(let i=0;i<o.max;i++){const pip=document.createElement('i');if(i<(o.level||0))pip.className='filled';else if(i===(o.level||0))pip.className='next';bar.append(pip)}body.append(bar)}
 b.append(art,body);
 if(slot!=null){const key=document.createElement('span');key.className='hotkey';key.textContent=String(slot);key.setAttribute('aria-hidden','true');b.append(key)}
 b.onclick=()=>o.go();return b
}
let curPg='main';
function showPage(p){curPg=p;$('ovStart').dataset.page=p;for(const el of document.querySelectorAll('#ovStart [data-pg]'))el.style.display=el.dataset.pg.split(' ').includes(p)?'':'none';
 if(p==='solo'||p==='multi')$('pgTitle').textContent=p==='solo'?'Gra solo':'Gra wieloosobowa';netErr('');$('ovStart').scrollTop=0}
for(const b of document.querySelectorAll('#ovStart [data-go]'))b.addEventListener('click',()=>{showPage(b.dataset.go);snd('pick')});
$('bQuit').style.display=window.desktop?'':'none';$('bQuit').onclick=()=>{if(window.desktop)window.desktop.quit()};
$('bNick').onclick=()=>askNick();
showPage('main');
function renderStart(){showBest();$('who').textContent='';if(nick){$('who').append('Grasz jako ');const b=document.createElement('b');b.textContent=nick;$('who').append(b,' ');}
 const c=$('startCards');c.innerHTML='';['kar','mp40','stg'].forEach(k=>c.append(card({key:k,kind:'w',selectable:true,n:WEP[k].n,d:WEP[k].d,tag:startWep===k?'Wybrana broń startowa':'Broń startowa',isNew:true,sel:startWep===k,go:()=>{startWep=k;applyLook();renderStart();snd('pick')}})))}
function askNick(){$('ovStart').classList.remove('on');$('ovNick').classList.add('on');const i=$('nickIn');i.value=nick;setTimeout(()=>{try{i.focus();i.select()}catch(e){}},50)}
$('nickForm').addEventListener('submit',e=>{e.preventDefault();const n=cleanName($('nickIn').value);if(!$('nickIn').value.trim())return;nick=n;try{localStorage.setItem('frontZimowy.nick',nick)}catch(e){}
 $('ovNick').classList.remove('on');$('ovStart').classList.add('on');document.activeElement&&document.activeElement.blur();renderStart();snd('pick')});
$('nickIn').value=nick;
function nearDoor(){const m=me();return !!m&&!m.down&&Math.hypot(m.x-BDOOR.x,m.z-BDOOR.z)<1.8}
let bunkerOpen=false;
function openBunker(){bunkerOpen=true;if(NET.mode==='solo')S.state='bunker';clearInput();const c=$('bunkCards'),t=$('bunkTxt');c.innerHTML='';
 if(S.h)t.textContent=`Oddział ma już pomocnika: ${HELP[S.h.k].n} (${HELP[S.h.k].w}). Może być tylko jeden.`;
 else if(S.tier<ECON.helperTier)t.textContent=`Pokonajcie jeszcze ${ECON.helperTier-S.tier} bossów, żeby zwerbować pomocnika.`;
 else if(S.t<S.hReadyAt)t.textContent=`Posiłki dotrą za ${Math.ceil(S.hReadyAt-S.t)} s.`;
 else{t.textContent='Wybierz pomocnika. Ma jedną broń i idzie za tobą. Jeśli polegnie, możecie tu wrócić po nowego.'+(NET.mode!=='solo'?' Gra toczy się dalej, gdy tu jesteś!':'');
  for(const k in HELP)c.append(card({key:k,kind:'h',n:HELP[k].n,tag:HELP[k].w,d:HELP[k].d,isNew:true,go:()=>{if(NET.mode==='client')sendHost({t:'recruit',k});else recruit(k,ME);closeBunker()}}))}
 $('ovBunker').classList.add('on');for(const k in K)K[k]=0}
function closeBunker(){bunkerOpen=false;$('ovBunker').classList.remove('on');if(S.state==='bunker')S.state='play';clearInput();simulation.reset();document.activeElement&&document.activeElement.blur()}
$('bEnter').onclick=()=>{if(S.state==='play'&&nearDoor())openBunker()};$('bLeave').onclick=closeBunker;
function beginPlay(){document.activeElement&&document.activeElement.blur();['ovStart','ovEnd','ovLobby','ovNick'].forEach(i=>$(i).classList.remove('on'));
 $('hud').style.display='block';$('mm').style.display='block';$('weps').style.display='flex';$('bPause').style.display=NET.mode==='solo'?'block':'none';$('bSnd').style.display='block';$('bSnd').style.right=NET.mode==='solo'?'62px':'10px';$('sndPanel').style.right=NET.mode==='solo'?'62px':'10px';if(touchDev)$('touch').style.display='flex';snd('pick');syncModels();wepUI();countdownUI()}
function startSolo(){if(!model)return;leaveNet();reset();S.pl=[newPlayer('me',nick||'Żołnierz',look,startWep)];ME='me';S.state='countdown';S.countdown=COUNTDOWN_SECONDS;beginPlay()}
function ensureOffer(p){if(p.pk>0&&(!p.offer||p.offerSeq!==p.ps)){p.offer=makeOffer(p);p.offerSeq=p.ps}return p.offer||[]}
function options(p){
 const offer=NET.mode==='client'?(p.offer||[]):ensureOffer(p);
 return offer.map(({kind,k,r})=>{
  if(kind==='u')return {key:k,kind,n:ULT[k].n,d:ULT[k].d,tag:`Ultimate · odnowienie ${ULT[k].cd} s · klawisz Q`,isNew:true,go:()=>pick(kind,k,r)};
  if(kind==='m')return {key:'mug',kind,n:'Kubek grzańca',d:'Leczy 35 HP',tag:'Zapasy',go:()=>pick(kind,k,r)};
  const weapon=kind==='w',item=(weapon?WEP:PAS)[k],l=(weapon?p.w:p.p)[k]||0;
  let tag=l?`${weapon?'Broń':'Wyposażenie'} · poziom ${l} → ${l+1}`:(weapon?'Nowa broń':'Nowe wyposażenie');
  if(r)tag+=weapon?` · ${RAR[r]}: +${Math.round(WQ[r]*100)}% obrażeń tej broni`:` · ${RAR[r]}: ulepszenie +${Math.round(PQ[r]*100)}% mocniejsze`;
  const fmt=v=>typeof v==='number'?Math.round(v*100)/100:v;
  const delta=(key,label)=>Array.isArray(item[key])&&item[key][l]!=null?label+': '+(l?fmt(item[key][l-1])+' → ':'')+fmt(item[key][l]):'';
  const stats=weapon?[delta('dmg','DMG'),delta('dps','DPS'),delta('cd','CD (s)'),delta('shots','×'),delta('cnt','×'),delta('pierce','Pierce'),delta('rad','Radius'),delta('rng','Range')].filter(Boolean).join(' · '):'';
  return {key:k,kind,level:l,max:weapon?5:item.max,n:item.n,d:weapon&&stats?(l?stats:item.d+' · '+stats):item.d,tag,isNew:!l,rar:r,evo:evolutionInfo(p,kind,k,true),go:()=>pick(kind,k,r)};
 });
}
function upgradeWithEvolution(p,kind,k,r=0){
 const info=evolutionInfo(p,kind,k,true);
 if(!applyUpgrade(p,kind,k,r))return false;
 if(info?.unlocks&&evolved(p,info.w))fx('banner',(NP()>1?p.name+': ':'')+'Ewolucja — '+info.n+'!');
 return true;
}
// chest: 1-3 random level-ups (golden: 3) for the player who opened it
function openChest(p,c){const fe=c.g===2&&!S.festo,n=c.fixed===1&&c.g===0?1:chestRoll(c.g),res=[];
 for(let i=0;i<n;i++){const pool=upgradePool(p);
  if(!pool.length){p.hp=Math.min(p.mhp,p.hp+ECON.levelHeal);S.score+=ECON.levelScore;res.push(['m','mug',0]);continue}
  const[kind,k]=pool[(Math.random()*pool.length)|0];upgradeWithEvolution(p,kind,k,0);
  res.push([kind,k,(kind==='w'?p.w:p.p)[k]])}
 if(!p.ult&&!p.ultOff&&maxedItems(p)>=2){p.ultOff=1;p.ultPick=1;p.pk++;if(S.festo||fe)S.lvWait=1;else if(S.state!=='level')S.state='level'}
 if(fe){if(S.state==='level'){S.state='play';S.lvWait=1}res.push(['f','festo',0]);S.festo={x:p.x-1.5,z:p.z-1.5,t:41.15,pre:.85,by:p.id,cd:.3,yaw:0};S.vinyl=[];fx('festo',1)}
 fx('chest',p.id,r1(c.x),r1(c.z),c.g|0,res)}
// Günther Fësto: DJ helper for 40 s. Gnomes freeze and dance, he throws vinyl records that fly out and come back like boomerangs
function festoTick(dt){const F=S.festo;if(!F)return;const time=partyClock(F,dt);if(time.started)fx('festo',2);if(time.ended){S.festo=null;S.vinyl=[];fx('festo',0);return}
 const o=S.pl.find(p=>p.id===F.by&&!p.down)||alive()[0];if(o){const tx=o.x-Math.sin(o.yaw||0)*2.2,tz=o.z-Math.cos(o.yaw||0)*2.2,dx=tx-F.x,dz=tz-F.z,d=Math.hypot(dx,dz);if(d>.6){const st=Math.min(d,(d>6?9:5)*dt);F.x+=dx/d*st;F.z+=dz/d*st;F.yaw=Math.atan2(dx,dz)}}
 if(F.pre>0)return;F.cd-=dt;if(F.cd<=0&&S.vinyl.length<4){const near=S.en.filter(e=>e.hp>0&&(e.x-F.x)**2+(e.z-F.z)**2<400);if(near.length){const e=near[(Math.random()*near.length)|0],a=Math.atan2(e.x-F.x,e.z-F.z);S.vinyl.push({id:S.nid++,x:F.x,z:F.z,vx:Math.sin(a)*17,vz:Math.cos(a)*17,t:0,back:0,hit:new Set()});F.cd=.45}else F.cd=.3}
 const by=S.pl.find(p=>p.id===F.by)||null,dmg=48*(1+.12*S.tier)*(1+S.t/850);
 for(const v of S.vinyl){v.t+=dt;if(!v.back&&v.t>1){v.back=1;v.hit.clear()}if(v.back){const dx=F.x-v.x,dz=F.z-v.z,d=Math.hypot(dx,dz);if(d<.8){v.dead=1;continue}v.vx=dx/d*20;v.vz=dz/d*20}
  v.x+=v.vx*dt;v.z+=v.vz*dt;around(v.x,v.z,e=>{if(e.hp>0&&!v.hit.has(e)&&Math.hypot(e.x-v.x,e.z-v.z)<e.r+.5){v.hit.add(e);hit(e,dmg,v.vx*.03,v.vz*.03,by)}},1)}
 S.vinyl=S.vinyl.filter(v=>!v.dead)}
function applyPick(p,kind,k,rr=0,seq=p?.ps){
 if(!p||S.state!=='level'||!validOfferItem({kind,k,r:rr}))return false;
 ensureOffer(p);if(!matchingOffer(p,seq,kind,k,rr)||p.ultPick&&kind!=='u')return false;
 if(kind==='w'||kind==='p'){if(!upgradeWithEvolution(p,kind,k,rr))return false}
 else if(kind==='m'){p.hp=Math.min(p.mhp,p.hp+ECON.levelHeal);S.score+=ECON.levelScore}
 else if(kind==='u'&&own(ULT,k)&&p.ultPick){p.ult=k;p.ultCd=0;p.ultPick=0;}
 else return false;
 p.pk--;p.ps++;p.offer=null;
 if(!p.ult&&!p.ultOff&&maxedItems(p)>=2){p.ultOff=1;p.ultPick=1;p.pk++}
 return true;
}
function pick(kind,k,r=0){
 const m=me();if(!m||S.state!=='level'||NET.awaitSeq!==null)return;
 if(NET.mode==='client'){NET.awaitSeq=m.ps;NET.awaitAt=performance.now();sendHost({t:'pick',kind,k,r,seq:m.ps})}
 else if(!applyPick(m,kind,k,r))return;
 $('ovLevel').classList.remove('on');document.activeElement&&document.activeElement.blur();clearInput();wepUI();
}
function openLevel(){const m=me();if(!m)return;const op=options(m);if(!op.length)return;snd('lvl');voice('v_lvl');$('lvTitle').textContent=m.ultPick?'Ultimate odblokowane! Wybierz jedno':`Awans! Poziom ${S.lvl}`;const c=$('lvCards');c.innerHTML='';op.forEach((o,i)=>c.append(card(o,i+1)));const best=Math.max(0,...op.map(o=>o.rar||0));if(best>=2)setTimeout(()=>snd(best>=3?'leg':'rare'),250);$('ovLevel').dataset.u=String(m.ultPick|0);$('ovLevel').dataset.seq=String(m.ps);$('ovLevel').classList.add('on');document.activeElement&&document.activeElement.blur()}
function levelUI(){const m=me(),on=$('ovLevel').classList.contains('on'),w=$('waitMsg');
 if(!m||S.state!=='level'){NET.awaitSeq=null;if(on)$('ovLevel').classList.remove('on');w.style.display='none';return}
 if(NET.awaitSeq!=null&&(m.ps>NET.awaitSeq||performance.now()-NET.awaitAt>2000))NET.awaitSeq=null;
 if(m.pk>0&&!on&&NET.awaitSeq==null){if(bunkerOpen)closeBunker();openLevel();}
 else if(on&&m.pk>0&&(String(m.ultPick|0)!==$('ovLevel').dataset.u||String(m.ps)!==$('ovLevel').dataset.seq))openLevel();
 else if(on&&m.pk<=0)$('ovLevel').classList.remove('on');
 if(!$('ovLevel').classList.contains('on')){const left=S.pl.filter(p=>p.pk>0).map(p=>p.name);w.textContent=left.length?`Czekam, aż wybiorą ulepszenie: ${left.join(', ')}`:'';w.style.display=left.length?'block':'none'}else w.style.display='none'}
let wepKey='';
function wepUI(){const m=me();if(!m)return;
 const h=[...Object.keys(m.w).map(k=>[k,WEP[k].n,m.w[k],false]),...Object.keys(m.p).map(k=>[k,PAS[k].n,m.p[k],true])];
 const key=JSON.stringify(h);if(key===wepKey)return;wepKey=key;
 for(const el of[$('weps'),$('pauseW')]){el.innerHTML='';for(const[k,n,l,passive]of h){const s=document.createElement('span');s.className='inventory-item'+(passive?' passive':'');const info=evolutionInfo(m,passive?'p':'w',k),active=!passive&&info?.active;
  if(active)s.classList.add('evolved');
  s.title=n+' · '+l+(info?' · '+(info.active?'Ewolucja aktywna: ':'Ewolucja: ')+info.n+' · '+info.recipe+' · '+info.d:'');s.setAttribute('aria-label',s.title);
  const name=document.createElement('span');name.className='inventory-name';name.textContent=n;
  const b=document.createElement('b');b.textContent=active?'5★':l;s.append(uiIcon(k),name,b);
  if(el.id==='pauseW'&&info&&!passive){const d=document.createElement('small');d.className='inventory-evo';d.textContent=active?'★ '+info.n:(info.blocked?'Brak slotu · ':'')+info.recipe;s.append(d)}
  el.append(s)}}
}
function pause(on){if(NET.mode!=='solo')return;if(on&&S.state==='play'){S.state='pause';clearInput();simulation.reset();$('ovPause').classList.add('on');wepUI()}else if(!on&&S.state==='pause'){S.state='play';$('ovPause').classList.remove('on');clearInput();simulation.reset()}}
function loadScores(){try{const a=JSON.parse(localStorage.getItem('frontZimowy.scores.v3')||'[]');return Array.isArray(a)?a.filter(r=>r&&Number.isFinite(r.s)&&r.s>=0).slice(0,5):[]}catch{return[]}}
function saveScores(a){try{localStorage.setItem('frontZimowy.scores.v3',JSON.stringify(a))}catch(e){}}
function showBest(){const a=loadScores();$('best').textContent=a.length&&Number.isFinite(a[0].s)?`Rekord: ${a[0].s.toLocaleString(LOCALE())} pkt`:''}
function endGame(){S.state='end';if(NET.mode==='host')sendSnap();showEnd()}
function showEnd(disconnected=false){if($('ovEnd').classList.contains('on'))return;S.state='end';clearInput();chestTimers.clear();$('chestBox').style.display='none';bunkerOpen=false;['ovBunker','ovLevel','ovPause','ovCountdown'].forEach(i=>$(i).classList.remove('on'));$('waitMsg').style.display='none';$('downMsg').style.display='none';
 $('bEnter').style.display='none';$('hhp').style.display='none';const team=S.pl.map(p=>p.name);const sc=Math.floor(S.score),old=loadScores(),rec=!disconnected&&(!old.length||sc>old[0].s);
 const a=disconnected?old:[...old,{s:sc,t:Math.floor(S.t),k:S.kills,d:new Date().toLocaleDateString('pl-PL'),n:team.join(', ')}].sort((x,y)=>y.s-x.s).slice(0,5);if(!disconnected)saveScores(a);
 $('endT').textContent=disconnected?'Połączenie z założycielem pokoju przerwane':rec?'Nowy rekord!':(team.length>1?'Oddział poległ':'Poległeś');$('endTeam').textContent=team.length>1?'Oddział: '+team.join(', '):'';const st=$('endS');st.innerHTML='';
 [[sc.toLocaleString(LOCALE()),'punktów'],[fmt(S.t),'przetrwany czas'],[S.kills,'skrzatów'],[S.lvl,'poziom'],[S.tier+1,'trudność']].forEach(([v,l])=>{const d=document.createElement('div');d.textContent=v;const s=document.createElement('span');s.textContent=l;d.append(s);st.append(d)});
 const tb=$('top');tb.innerHTML='';a.forEach(r=>{const li=document.createElement('li');li.textContent=`${Number(r.s).toLocaleString(LOCALE())} pkt · ${fmt(r.t||0)} · ${r.k||0} skrzatów${r.n?' · '+r.n:''} · ${r.d||''}`;if(r.s===sc&&r.t===Math.floor(S.t))li.style.color='var(--gold)';tb.append(li)});
 $('ovEnd').classList.add('on');$('touch').style.display='none';$('bPause').style.display='none';$('bSnd').style.display='none';$('sndPanel').classList.remove('on');$('joy').style.display='none';joy.id=null}
$('bAgain').onclick=()=>{leaveNet();$('ovEnd').classList.remove('on');$('ovStart').classList.add('on');showPage('main');$('hud').style.display='none';$('mm').style.display='none';$('weps').style.display='none';reset();idle();renderStart()};
// desktop app (Electron) extras: quit button + auto-update status
if(window.desktop){for(const id of['dkPause','dkEnd']){const q=document.createElement('button');q.className='btn';q.style.background='#2b3640';q.style.marginLeft='8px';q.textContent='Wyjdź z gry';q.onclick=()=>window.desktop.quit();$(id).append(q)}
 window.desktop.onUpdate(st=>{const u=$('upd');u.textContent='';const v=st.version?String(st.version):'';
  if(st.state==='downloading')u.textContent=`Pobieram aktualizację ${v}${st.percent!=null?' · '+st.percent+'%':''}…`;
  else if(st.state==='latest')u.textContent=`Wersja ${v} · aktualna`;
  else if(st.state==='ready'){u.textContent=`Aktualizacja ${v} gotowa. `;const b=document.createElement('button');b.className='btn';b.style.marginTop='0';b.textContent='Uruchom ponownie';b.onclick=()=>window.desktop.installUpdate();u.append(b)}})}
const fmt=t=>`${(t/60)|0}:${String((t%60)|0).padStart(2,'0')}`;
// ---------- multiplayer (PeerJS, host-authoritative) ----------
const CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const peerId=c=>'frontzimowy-v'+NET_VERSION+'-'+c.toLowerCase();
function netErr(t){$('netErr').textContent=t;$('lobErr').textContent=t}
function leaveNet(){const peer=NET.peer;NET.mode='solo';NET.peer=null;NET.conns.clear();NET.conn=null;NET.lobby=[];NET.started=false;NET.awaitSeq=null;NET.awaitAt=0;NET.sendT=NET.inT=0;NET.jumpSeq=NET.dashSeq=0;clearInput();$('ovLobby').classList.remove('on');$('ovCountdown').classList.remove('on');try{peer?.destroy()}catch{}}
function lostHost(){if(NET.mode!=='client')return;const playing=NET.started&&S.state!=='end';leaveNet();if(playing){showEnd(true);banner('Połączenie z założycielem pokoju przerwane')}else if(S.state!=='end'){$('ovStart').classList.add('on');netErr('Rozłączono z pokojem.')}}
function sendHost(m){try{if(NET.conn&&NET.conn.open)NET.conn.send(m)}catch(e){}}
function broadcast(m){for(const c of NET.conns.values())try{if(c.open&&(m.t!=='st'||m.st==='end'||(c.dataChannel?.bufferedAmount||0)<262144))c.send(m)}catch(e){}}
function renderLobby(){$('lobCode').textContent=NET.code||'····';const ul=$('lobList');ul.innerHTML='';
 NET.lobby.forEach((l,i)=>{const li=document.createElement('li');li.className=i===0||l.ready?'rdy':'wait';const n=document.createElement('span');n.textContent=(i===0?'★ ':'')+l.name+(l.id===ME?' (ty)':'');const st=document.createElement('span');st.className='st '+(i===0||l.ready?'ok':'no');st.textContent=i===0?'założyciel':l.ready?'✓ gotowy':'czeka…';n.append(' ',st);const s=document.createElement('small');s.textContent=(own(WEP,l.wep)?WEP[l.wep].n:'')+' · '+(own(ROLES,l.role)?ROLES[l.role].n:'');li.append(n,s);ul.append(li)});
 const me_=NET.lobby.find(l=>l.id===ME);myRole=me_&&own(ROLES,me_.role)?me_.role:myRole;const rc=$('roleCards');rc.innerHTML='';for(const k in ROLES)rc.append(card({key:k,kind:'role',selectable:true,n:ROLES[k].n,d:ROLES[k].d,tag:myRole===k?'Twoja specjalizacja':'Specjalizacja oddziałowa',sel:myRole===k,go:()=>setRole(k)}));
 const host=NET.mode==='host';$('bGo').style.display=host?'inline-block':'none';$('bReady').style.display=host?'none':'inline-block';
 const waiting=NET.lobby.slice(1).filter(l=>!l.ready).map(l=>l.name);$('bGo').disabled=waiting.length>0;$('bGo').textContent=waiting.length?`Czekam na gotowość (${waiting.length})`:'Start';
 const mine=NET.lobby.find(l=>l.id===ME);const rd=!!(mine&&mine.ready);$('bReady').classList.toggle('on',rd);$('bReady').textContent=rd?'✓ Gotowy (kliknij, by cofnąć)':'Jestem gotowy';$('lobTitle').textContent=host?'Twój pokój':'Pokój';
 $('lobInfo').textContent=host?(waiting.length?`Graczy: ${NET.lobby.length} / 5. Czekamy, aż wszyscy klikną „Jestem gotowy”: ${waiting.join(', ')}.`:`Graczy: ${NET.lobby.length} / 5. Wszyscy gotowi – możesz startować.`):(rd?`Graczy: ${NET.lobby.length} / 5. Czekamy na pozostałych i na start założyciela.`:`Graczy: ${NET.lobby.length} / 5. Wybierz specjalizację i kliknij „Jestem gotowy”.`)}
let myRole='medic';try{const r=localStorage.getItem('frontZimowy.role');if(r==='shield')myRole='eng';else if(own(ROLES,r))myRole=r}catch(e){}
function setRole(k){if(!own(ROLES,k))return;myRole=k;try{localStorage.setItem('frontZimowy.role',k)}catch(e){}snd('pick');if(NET.mode==='host'){NET.lobby[0].role=k;broadcast({t:'lobby',pl:NET.lobby,code:NET.code});renderLobby()}else{sendHost({t:'role',k});const l=NET.lobby.find(q=>q.id===ME);if(l)l.role=k;renderLobby()}}
function openLobby(){$('ovStart').classList.remove('on');$('ovLobby').classList.add('on');netErr('');renderLobby()}
$('bCopy').onclick=()=>{try{navigator.clipboard.writeText(NET.code).then(()=>banner('Skopiowano kod'),()=>{})}catch(e){}};
$('bLobLeave').onclick=()=>{leaveNet();$('ovStart').classList.add('on');renderStart()};
function hostRoom(){
 if(!model)return;if(typeof Peer==='undefined'){netErr('Gra wieloosobowa jest niedostępna (brak biblioteki sieciowej).');return}
 leaveNet();NET.mode='host';ME='host';NET.code=Array.from({length:4},()=>CODE_CH[(Math.random()*CODE_CH.length)|0]).join('');
 NET.lobby=[{id:'host',name:nick||'Żołnierz',look,wep:startWep,role:myRole,ready:true}];netErr('Łączenie z serwerem pokoi…');
 const peer=new Peer(peerId(NET.code));NET.peer=peer;
 const timeout=setTimeout(()=>{if(NET.peer===peer&&!NET.started&&!$('ovLobby').classList.contains('on')){leaveNet();netErr('Nie udało się założyć pokoju. Sprawdź internet i spróbuj ponownie.')}},15000);
 peer.on('open',()=>{if(NET.peer!==peer)return;clearTimeout(timeout);netErr('');openLobby()});
 peer.on('error',e=>{if(NET.peer!==peer)return;clearTimeout(timeout);if(e&&e.type==='unavailable-id'){hostRoom();return}if(!NET.started){leaveNet();$('ovStart').classList.add('on');netErr('Nie udało się założyć pokoju. Sprawdź internet i spróbuj ponownie.')}else banner('Utracono połączenie z serwerem pokoi.')});
 peer.on('disconnected',()=>{if(NET.peer===peer)try{peer.reconnect()}catch{}});
 peer.on('connection',conn=>{
  if(NET.peer!==peer){conn.close();return}
  conn.on('data',d=>{if(NET.peer===peer)onHostData(conn,d)});
  const drop=()=>{if(NET.peer===peer&&NET.conns.get(conn.peer)===conn)dropPlayer(conn.peer)};
  conn.on('close',drop);conn.on('error',drop);
 });
}
function dropPlayer(id){if(!NET.conns.has(id)&&!NET.lobby.some(l=>l.id===id))return;NET.conns.delete(id);NET.lobby=NET.lobby.filter(l=>l.id!==id);
 const p=S.pl.find(q=>q.id===id);if(p&&NET.started){S.pl=S.pl.filter(q=>q!==p);S.need=xpNeed(S.lvl,NP());fx('banner',`${p.name} opuścił grę`);syncModels()}
 if(!NET.started){broadcast({t:'lobby',pl:NET.lobby,code:NET.code});renderLobby()}}
function onHostData(conn,d){
 if(!d||typeof d!=='object'||Array.isArray(d))return;const id=conn.peer;
 if(d.t==='hello'){
  const deny=why=>{try{conn.send({t:'deny',why})}catch{}setTimeout(()=>conn.close(),300)};
  if(d.v!==NET_VERSION){deny('Inna wersja gry. Odśwież stronę u wszystkich graczy.');return}
  if(NET.started){deny('Gra w tym pokoju już trwa.');return}
  if(NET.lobby.length>=5&&!NET.lobby.some(l=>l.id===id)){deny('Pokój jest pełny (max 5 graczy).');return}
  if(NET.conns.has(id)&&NET.conns.get(id)!==conn){deny('Ten gracz jest już w pokoju.');return}
  NET.conns.set(id,conn);NET.lobby=NET.lobby.filter(l=>l.id!==id);
  NET.lobby.push({id,name:cleanName(d.name),look:cleanLook(d.look),wep:GUNS.includes(d.wep)?d.wep:'kar',role:own(ROLES,d.role)?d.role:'medic',ready:false});
  broadcast({t:'lobby',pl:NET.lobby,code:NET.code});renderLobby();snd('pick');return
 }
 if(NET.conns.get(id)!==conn)return;
 const p=S.pl.find(q=>q.id===id);
 if(d.t==='in'&&p&&NET.started&&S.state==='play'){
  if(!Number.isFinite(d.x)||!Number.isFinite(d.z)||!Number.isSafeInteger(d.j)||!Number.isSafeInteger(d.dj)||d.j<0||d.dj<0)return;
  const now=performance.now();
  if(p.lastInputAt!=null&&now-p.lastInputAt<8)return; // cap excessive message rate
  p.lastInputAt=now;
  const v=normalizeInput(d.x,d.z),prior=p.input||{},j=d.j>(p.lastJ||0),dashTap=d.dj>(p.lastD||0);
  p.lastJ=Math.max(p.lastJ||0,d.j);p.lastD=Math.max(p.lastD||0,d.dj);
  p.input={...v,at:now,dash:d.ds===1,jump:!!prior.jump||j,dashTap:!!prior.dashTap||dashTap};
 }
 else if(d.t==='pick'&&p){
  let ok=false;
  try{if(Number.isSafeInteger(d.seq)&&Number.isInteger(d.r))ok=applyPick(p,d.kind,d.k,d.r,d.seq)}catch(error){console.warn('Invalid upgrade',error)}
  try{conn.send({t:'pickAck',seq:d.seq,ok})}catch{}
 }
 else if(d.t==='ult'&&p)useUlt(p);
 else if(d.t==='ready'&&!NET.started){const l=NET.lobby.find(q=>q.id===id);if(l){l.ready=!!d.v;broadcast({t:'lobby',pl:NET.lobby,code:NET.code});renderLobby();snd('pick')}}
 else if(d.t==='role'&&!NET.started){const l=NET.lobby.find(q=>q.id===id);if(l&&own(ROLES,d.k)){l.role=d.k;broadcast({t:'lobby',pl:NET.lobby,code:NET.code});renderLobby()}}
 else if(d.t==='recruit'&&p&&S.state==='play'&&!p.down&&!p.carried&&own(HELP,d.k)&&Math.hypot(p.x-BDOOR.x,p.z-BDOOR.z)<3)recruit(d.k,id)
}
function startHostGame(){if(NET.mode!=='host'||NET.started||NET.lobby.slice(1).some(l=>!l.ready))return;NET.started=true;reset();S.pl=NET.lobby.map((l,i)=>newPlayer(l.id,l.name,l.look,l.wep,i,l.role));S.need=xpNeed(1,NP());S.state='countdown';S.countdown=COUNTDOWN_SECONDS;broadcast({t:'go'});sendSnap();beginPlay()}
$('bGo').onclick=startHostGame;
$('bReady').onclick=()=>{const m=NET.lobby.find(l=>l.id===ME);if(!m||NET.mode!=='client')return;m.ready=!m.ready;sendHost({t:'ready',v:m.ready});renderLobby();snd('pick')};
function joinRoom(code){
 if(!model)return;code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==4){netErr('Kod pokoju ma 4 znaki.');return}
 if(typeof Peer==='undefined'){netErr('Gra wieloosobowa jest niedostępna (brak biblioteki sieciowej).');return}
 leaveNet();NET.mode='client';NET.code=code;netErr('Łączenie…');const peer=new Peer();NET.peer=peer;
 const fail=t=>{if(NET.peer!==peer)return;if(NET.started){lostHost();return}leaveNet();$('ovStart').classList.add('on');netErr(t)};
 const to=setTimeout(()=>{if(NET.peer===peer&&!NET.lobby.length)fail('Nie udało się połączyć z pokojem. Sprawdź kod albo spróbuj ponownie.')},15000);
 peer.on('open',id=>{if(NET.peer!==peer)return;ME=id;const conn=peer.connect(peerId(code),{serialization:'json',reliable:true});NET.conn=conn;
  conn.on('open',()=>{if(NET.peer===peer)conn.send({t:'hello',v:NET_VERSION,name:nick||'Żołnierz',look,wep:startWep,role:myRole})});
  conn.on('data',d=>{if(NET.peer===peer&&NET.conn===conn){if(d?.t==='lobby'||d?.t==='deny')clearTimeout(to);onClientData(d)}});
  conn.on('close',()=>{clearTimeout(to);if(NET.peer===peer)lostHost()});
  conn.on('error',()=>{clearTimeout(to);if(NET.peer===peer)fail('Nie udało się połączyć z pokojem. Sprawdź kod albo spróbuj ponownie.')});
 });
 peer.on('error',e=>{clearTimeout(to);fail(e&&e.type==='peer-unavailable'?'Nie ma pokoju o tym kodzie.':'Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.')})
}
function onClientData(d){
 if(!d||typeof d!=='object'||Array.isArray(d))return;
 if(d.t==='lobby'&&Array.isArray(d.pl)&&!NET.started){
  NET.lobby=d.pl.filter(l=>l&&typeof l.id==='string').slice(0,5).map(l=>({id:l.id,name:cleanName(l.name),look:cleanLook(l.look),wep:GUNS.includes(l.wep)?l.wep:'kar',role:own(ROLES,l.role)?l.role:'medic',ready:!!l.ready}));
  if(!$('ovLobby').classList.contains('on'))openLobby();renderLobby()
 }
 else if(d.t==='deny'&&!NET.started){const why=String(d.why||'Nie można dołączyć.').slice(0,100);leaveNet();$('ovStart').classList.add('on');netErr(why)}
 else if(d.t==='go'&&!NET.started&&NET.lobby.length){NET.started=true;reset();S.state='countdown';S.countdown=COUNTDOWN_SECONDS;beginPlay()}
 else if(d.t==='pickAck'&&NET.started&&d.seq===NET.awaitSeq&&!d.ok){NET.awaitSeq=null;banner('Nie udało się wybrać ulepszenia. Spróbuj ponownie.')}
 else if(d.t==='st'&&NET.started&&Array.isArray(d.pl)){try{applySnap(d)}catch(error){console.warn('Invalid world snapshot',error)}}
}
$('bSolo').onclick=startSolo;$('bHost').onclick=hostRoom;
$('joinForm').addEventListener('submit',e=>{e.preventDefault();joinRoom($('joinIn').value)});
function snap(){return{t:'st',st:S.state,cds:r2(S.countdown),tm:r1(S.t),sc:Math.floor(S.score),ti:S.tier,lv:S.lvl,xp:Math.floor(S.xp),nd:S.need,k:S.kills,sh:S.shots,bh:S.bh,bn:S.bn||'',hrt:S.hReadyAt,enc:packEncounters(S),
 pl:S.pl.map(p=>({id:p.id,n:p.name,lk:p.look,x:r2(p.x),z:r2(p.z),y:r2(p.y),yw:r2(p.yaw),mv:p.moving?1:0,hp:Math.ceil(p.hp),mh:p.mhp,dn:p.down?1:0,cr:p.carried?1:0,ro:p.role||'',eb:p.eb?1:0,u:p.ult||'',uc:Math.ceil(Math.max(0,p.ultCd)),up:p.ultPick?1:0,tr:p.trench>0?r1(p.trench):0,ps:p.ps|0,of:S.state==='level'&&p.pk>0?ensureOffer(p):[],ds:p.dash>0?1:0,dc:r2(Math.max(0,p.dashCd)),dr:r2(Math.max(0,p.dash)),vy:r2(p.vy),jc:p.jc|0,dx:r2(p.dx),dz:r2(p.dz),aj:p.lastJ||0,ad:p.lastD||0,fz:p.frz>0?r1(p.frz):0,tp:p.tp|0,rv:r1(p.rev),pk:p.pk,w:p.w,p:p.p,wq:p.wq||{},pq:p.pq||{},bf:Math.ceil(Math.max(0,p.buff)),am:p.aimT>0?r2(p.aim):null,fl:p.fla>0?r2(p.fyaw):null,iv:p.inv>0?1:0})),
 en:S.en.map(e=>[e.id,TI[e.type],r1(e.x),r1(e.z),e.arm!=null?1:0,e.fl>0?1:0,e.chg!=null?1:0,e.burn>0?1:0,e.el?1:0,e.wu!=null?1:0]),
 bu:S.bul.map(b=>[r1(b.x),r1(b.z),r1(b.y),r1(b.vx),r1(b.vz),b.red?1:0]),mn:S.mines.map(m=>[r1(m.x),r1(m.z)]),sk:S.strikes.map(k=>[k.id,r1(k.x),r1(k.z),k.rad]),
 pr:S.proj.map(p=>p.k==='g'?[0,p.id,r1(p.sx),r1(p.sz),r1(p.tx),r1(p.tz),r2(p.t),p.T,p.rad]:[1,p.id,r1(p.x),r1(p.z),r1(p.y),r1(p.vx),r1(p.vz)]),
 nb:S.nb.map(b=>[b.id,r1(b.x),r1(b.z),r1(b.vx),r1(b.vz)]),
 ep:S.eproj.map(p=>[p.id,r1(p.sx),r1(p.sz),r1(p.tx),r1(p.tz),r2(p.t),r2(p.T),p.rad]),
 gm:S.gems.map(g=>[r1(g.x),r1(g.z)]),mu:S.mugs.map(m=>[r1(m.x),r1(m.z)]),ch:S.chocs.map(c=>[r1(c.x),r1(c.z)]),ra:S.radios.map(c=>[r1(c.x),r1(c.z)]),mgn:S.mags.map(c=>[r1(c.x),r1(c.z)]),chs:S.chests.map(c=>[r1(c.x),r1(c.z),c.g]),cb:S.cb,ct:r1(Math.max(0,S.cbT)),fe:S.festo?[r1(S.festo.x),r1(S.festo.z),r1(S.festo.t),r2(S.festo.yaw),r2(Math.max(0,S.festo.pre||0))]:null,vy:S.vinyl.map(v=>[v.id,r1(v.x),r1(v.z)]),fc:S.fzc,fz:r1(Math.max(0,S.fz)),
 h:S.h?{k:S.h.k,x:r2(S.h.x),z:r2(S.h.z),yw:r2(S.h.yaw),mv:S.h.moving?1:0,hp:Math.ceil(S.h.hp),mh:Math.ceil(S.h.mhp)}:null,ev:S.ev}}
function sendSnap(){const m=snap();broadcast(m);S.ev=[];S.shots=0}
const N=v=>fin(+v);const arr=v=>Array.isArray(v)?v:[];const tuples=v=>arr(v).filter(a=>Array.isArray(a));
function applySnap(d){const prev=S.state;S.state=['countdown','play','level','end'].includes(d.st)?d.st:'play';S.countdown=clamp(N(d.cds),0,COUNTDOWN_SECONDS);S.t=N(d.tm);S.hReadyAt=N(d.hrt);S.score=N(d.sc);S.tier=N(d.ti)|0;S.lvl=N(d.lv)|0;S.xp=N(d.xp);S.need=Math.max(1,N(d.nd));S.kills=N(d.k)|0;S.bh=N(d.bh);S.bn=d.bn==='Święty Mikołaj'?d.bn:'Król Skrzatów';
 
 const keep=[];for(const q of arr(d.pl).slice(0,5)){if(!q||typeof q.id!=='string')continue;let p=S.pl.find(x=>x.id===q.id);
  if(!p){p=newPlayer(q.id,'',cleanLook(q.lk),'kar');p.w={};p.x=N(q.x);p.z=N(q.z);if(q.id===ME){p.x=N(q.x);p.z=N(q.z)}}
  p.name=cleanName(q.n);p.look=cleanLook(q.lk);p.hp=N(q.hp);p.mhp=Math.max(1,N(q.mh));p.down=!!q.dn;p.rev=N(q.rv);p.pk=N(q.pk)|0;p.w=cleanW(q.w);p.p=cleanP(q.p);p.wq=cleanQ(q.wq,WEP);p.pq=cleanQ(q.pq,PAS);p.buff=N(q.bf);
  p.aim=N(q.am);p.aimT=q.am!=null?.25:0;p.fyaw=N(q.fl);p.fla=q.fl!=null?.2:0;p.iv=!!q.iv;
  p.carried=q.cr?1:0;p.role=own(ROLES,q.ro)?q.ro:null;p.eb=!!q.eb;p.ult=own(ULT,q.u)?q.u:null;p.ultCd=N(q.uc);p.ultPick=q.up?1:0;p.trench=N(q.tr);p.ps=N(q.ps)|0;p.offer=arr(q.of).filter(o=>o&&validOfferItem(o)).slice(0,4);p.offerSeq=p.ps;p.frz=Math.max(0,N(q.fz));
  const sx=N(q.x),sz=N(q.z),sy=clamp(N(q.y),0,3);
  if(q.id!==ME){p.x=sx;p.z=sz;p.y=sy;p.yaw=N(q.yw);p.moving=!!q.mv;p.dash=q.ds?N(q.dr):0}
  else{
   const hard=p.carried||p.down||p.frz>0||p.trench>0||(q.tp|0)!==(p.tpSeen|0)||S.state!=='play'||Math.hypot(p.x-sx,p.z-sz)>3;
   if(hard){p.x=sx;p.z=sz;p.y=sy;p.vy=N(q.vy);p.jc=N(q.jc)|0;p.dash=N(q.dr);p.dashCd=N(q.dc);p.tpSeen=q.tp|0}
   else{
    const gain=p.moving?.18:.45;p.x+=(sx-p.x)*gain;p.z+=(sz-p.z)*gain;
    if(N(q.aj)>=NET.jumpSeq&&Math.abs(p.y-sy)>.6){p.y=sy;p.vy=N(q.vy);p.jc=N(q.jc)|0}
    if(N(q.ad)>=NET.dashSeq&&!p.dashing&&Math.abs(p.dashCd-N(q.dc))>.15)p.dashCd=N(q.dc);
   }
  }
  keep.push(p)}
 S.pl=keep;
 const old=new Map(S.en.map(e=>[e.id,e]));S.en=tuples(d.en).slice(0,700).map(a=>{const id=N(a[0]),type=TK[a[1]]||'gnome';let e=old.get(id);if(!e||e.type!==type)e={id,type,x:N(a[2]),z:N(a[3]),ph:Math.random()*6,r:TYPES[type].r,hp:1};
  e.tx=N(a[2]);e.tz=N(a[3]);e.arm=a[4]?1:null;e.chg=a[6]?1:null;e.burn=a[7]?1:0;e.el=a[8]?1:0;e.wu=a[9]?1:null;e.fl=a[5]?.09:0;return e});
 const ec=readEncounters(d.enc,ARENA);S.mission=ec.mission;S.hazards=ec.hazards;S.mini=ec.mini?S.en.find(e=>e.id===ec.mini.id&&e.type===ec.mini.type)||null:null;S.miniLeft=ec.mini?.left||0;
 if(S.mini){S.mini.hp=ec.mini.hp;S.mini.mhp=100}
 S.bul=tuples(d.bu).slice(0,600).map(a=>({x:N(a[0]),z:N(a[1]),y:N(a[2]),vx:N(a[3]),vz:N(a[4]),red:!!a[5]}));S.mines=tuples(d.mn).slice(0,90).map(a=>({x:N(a[0]),z:N(a[1])}));S.strikes=tuples(d.sk).slice(0,40).map(a=>({id:N(a[0]),x:N(a[1]),z:N(a[2]),rad:Math.min(5,N(a[3]))}));
 S.proj=tuples(d.pr).slice(0,80).map(a=>a[0]===0?{k:'g',id:N(a[1]),sx:N(a[2]),sz:N(a[3]),tx:N(a[4]),tz:N(a[5]),t:N(a[6]),T:Math.max(.1,N(a[7])),rad:Math.min(6,N(a[8])),x:N(a[2]),z:N(a[3]),y:1.2}:{k:'r',id:N(a[1]),x:N(a[2]),z:N(a[3]),y:N(a[4]),vx:N(a[5]),vz:N(a[6])});
 S.nb=tuples(d.nb).slice(0,150).map(a=>({id:N(a[0]),x:N(a[1]),z:N(a[2]),vx:N(a[3]),vz:N(a[4])}));
 S.eproj=tuples(d.ep).slice(0,80).map(a=>({id:N(a[0]),sx:N(a[1]),sz:N(a[2]),tx:N(a[3]),tz:N(a[4]),t:N(a[5]),T:Math.max(.1,N(a[6])),rad:Math.min(4,N(a[7])),sp:N(a[0])%6,x:N(a[1]),z:N(a[2]),y:.6}));
 const og=S.gems;S.gems=tuples(d.gm).slice(0,500).map((a,i)=>({x:N(a[0]),z:N(a[1]),ph:og[i]?og[i].ph:Math.random()*6}));
 S.mugs=tuples(d.mu).slice(0,30).map(a=>({x:N(a[0]),z:N(a[1])}));S.chocs=tuples(d.ch).slice(0,20).map(a=>({x:N(a[0]),z:N(a[1])}));S.radios=tuples(d.ra).slice(0,3).map(a=>({x:N(a[0]),z:N(a[1])}));S.mags=tuples(d.mgn).slice(0,3).map(a=>({x:N(a[0]),z:N(a[1])}));S.chests=tuples(d.chs).slice(0,4).map(a=>({x:N(a[0]),z:N(a[1]),g:Math.max(0,Math.min(2,N(a[2])|0))}));S.cb=N(d.cb)|0;{const f=Array.isArray(d.fe)?d.fe:null;if(f){const F=S.festo||{x:N(f[0]),z:N(f[1])};F.tx=N(f[0]);F.tz=N(f[1]);F.t=N(f[2]);F.yaw=N(f[3]);F.pre=N(f[4]);S.festo=F}else S.festo=null;
 S.vinyl=tuples(d.vy).slice(0,6).map(a=>{const o=S.vinyl.find(v=>v.id===N(a[0]));return{id:N(a[0]),x:o?o.x:N(a[1]),z:o?o.z:N(a[2]),tx:N(a[1]),tz:N(a[2])}})}S.cbT=N(d.ct);S.fzc=N(d.fc)|0;S.fz=N(d.fz);
 if(d.h&&own(HELP,d.h.k)){const h=S.h&&S.h.k===d.h.k?S.h:{k:d.h.k,x:N(d.h.x),z:N(d.h.z)};h.tx=N(d.h.x);h.tz=N(d.h.z);h.yaw=N(d.h.yw);h.moving=!!d.h.mv;h.hp=N(d.h.hp);h.mhp=Math.max(1,N(d.h.mh));S.h=h}else S.h=null;
 for(const ev of arr(d.ev).slice(0,200)){if(Array.isArray(ev)&&typeof ev[0]==='string'&&Object.prototype.hasOwnProperty.call(FX,ev[0]))try{FX[ev[0]](...ev.slice(1))}catch(e){}}
 syncModels();if(S.state==='end'&&prev!=='end')showEnd()}
function clientTick(dt){const m=me();if(m&&S.state==='play')moveLocal(m,dt);
 const k=Math.min(1,dt*10);if(S.festo&&S.festo.tx!=null){S.festo.x+=(S.festo.tx-S.festo.x)*k;S.festo.z+=(S.festo.tz-S.festo.z)*k}for(const v of S.vinyl){v.x+=(v.tx-v.x)*Math.min(1,dt*14);v.z+=(v.tz-v.z)*Math.min(1,dt*14)}
 for(const e of S.en){if(e.tx==null)continue;e.x+=(e.tx-e.x)*k;e.z+=(e.tz-e.z)*k;e.fl-=dt}
 for(const p of S.pl){if(p.frz>0)p.frz-=dt;if(p.trench>0)p.trench-=dt;if(p.ultCd>0)p.ultCd-=dt;if(p.id!==ME){p.aimT-=dt;p.fla-=dt}}
 if(S.h&&S.h.tx!=null){S.h.x+=(S.h.tx-S.h.x)*k;S.h.z+=(S.h.tz-S.h.z)*k}
 if(S.state==='play'){for(const b of S.bul){b.x+=b.vx*dt;b.z+=b.vz*dt}for(const b of S.nb){b.x+=b.vx*dt;b.z+=b.vz*dt}
  for(const p of S.proj){if(p.k==='g'){p.t+=dt;const u=Math.min(1,p.t/p.T);p.x=p.sx+(p.tx-p.sx)*u;p.z=p.sz+(p.tz-p.sz)*u;p.y=1.2*(1-u)+Math.sin(u*Math.PI)*2.4}else{p.x+=p.vx*dt;p.z+=p.vz*dt}}
  for(const p of S.eproj){p.t+=dt;const u=Math.min(1,p.t/p.T);p.x=p.sx+(p.tx-p.sx)*u;p.z=p.sz+(p.tz-p.sz)*u;p.y=(p.rad>2?2.5:.6)*(1-u)+Math.sin(u*Math.PI)*(p.rad>2?5:3)}}}
function netTick(dt){
 if(NET.mode==='host'&&NET.started&&S.state!=='end'){NET.sendT-=dt;if(NET.sendT<=0){NET.sendT=1/15;sendSnap()}}
 else if(NET.mode==='client'&&NET.started&&S.state==='play'){
  NET.inT-=dt;const m=me();if(NET.inT<=0&&m){NET.inT=.05;sendHost({t:'in',x:localInput.x,z:localInput.z,ds:localInput.dash?1:0,j:NET.jumpSeq,dj:NET.dashSeq})}
 }
}
// ---------- simulation (solo / host) ----------
const D=new THREE.Object3D(),Q=new THREE.Quaternion(),ZA=V(0,0,1);
function update(dt){S.t+=dt;S.score+=5*dt;
 const m=me();if(m)moveLocal(m,dt);if(NET.mode==='host')for(const p of S.pl)if(p!==m)remoteMove(p,dt);
 for(const p of S.pl){if(p.down&&NP()>1){p.helpT=(p.helpT||10)-dt;if(p.helpT<=0){p.helpT=10;fx('help',r1(p.x),r1(p.z))}}p.inv-=dt;p.aimT-=dt;p.fla-=dt;if(p.frz>0)p.frz-=dt;if(p.ultCd>0)p.ultCd-=dt;if(p.trench>0)p.trench-=dt;if(L('vamp',p))p.vb=Math.min(2*ECON.vamp*L('vamp',p),(p.vb||0)+dt*ECON.vamp*L('vamp',p));if(p.dashing)p.inv=Math.max(p.inv,.05);if(!p.down&&L('regen',p))p.hp=Math.min(p.mhp,p.hp+ECON.regen*L('regen',p)*dt);if(p.buff>0)p.buff-=dt}
 if(NP()>1){for(const p of S.pl){p.rb=!p.down&&S.pl.some(o=>o!==p&&!o.down&&(o.role==='radio'||p.role==='radio')&&Math.hypot(o.x-p.x,o.z-p.z)<6)}
  for(const p of S.pl)if(!p.down&&S.pl.some(q=>q!==p&&!q.down&&q.role==='medic'&&Math.hypot(q.x-p.x,q.z-p.z)<4))p.hp=Math.min(p.mhp,p.hp+ECON.partyMed*dt);
  for(const p of S.pl)p.eb=!p.down&&S.pl.some(q=>q.role==='eng'&&!q.down&&Math.hypot(q.x-p.x,q.z-p.z)<5)}
 if(NP()===1){for(const p of S.pl){p.rb=false;p.eb=false}}
 for(const p of S.pl)if(p.down){const helpers=S.pl.filter(o=>o!==p&&!o.down&&Math.hypot(o.x-p.x,o.z-p.z)<1.8);const near=helpers.length>0,rate=helpers.some(o=>o.role==='medic')?2:1;p.rev=near?p.rev+dt*rate:Math.max(0,p.rev-dt*.5);
  if(p.rev>=3){p.down=false;p.hp=p.mhp*.4;p.inv=2;p.rev=0;fx('heal',r1(p.x),r1(p.z));fx('banner',`${p.name} wraca do walki!`)}}
 if(!alive().length){endGame();return}
 spawner(dt);encounterTick(dt);hazardTick(dt);gridBuild2();for(const p of S.pl)if(!p.down&&!p.carried&&!(p.frz>0))weapons(p,dt);helper(dt);festoTick(dt);
 // enemies
 for(const e of S.en){if(e.hp<=0)continue;const tp=nearestPlayer(e.x,e.z)||S.pl[0];const dx=tp.x-e.x,dz=tp.z-e.z,d=Math.hypot(dx,dz)||1;
  if(e.burn>0){const bt=Math.min(dt,e.burn);e.burn-=dt;hit(e,e.bdps*bt,0,0,e.burnBy||null);if(e.hp<=0){if(S.state==='end')return;continue}}
  if(e.slow>0)e.slow-=dt;if(e.stun>0||festOn()){if(e.stun>0)e.stun-=dt;e.kx*=.9;e.kz*=.9;e.x+=e.kx*dt;e.z+=e.kz*dt;continue}
  if(TYPES[e.type].krampus){krampusAI(e,dt);continue}
  let mv=1;
  if(e.type==='iceguard'){
   e.cd=(e.cd??1.5)-dt;
   if(e.miniCast>0){e.miniCast-=dt;mv=0}
   else if(!S.festo&&e.cd<=0&&d<4.5&&addEncounterHazard(e.id,e.x,e.z,4.1,.95,11*DMG(),.9)){e.cd=4.5;e.miniCast=.95;mv=0}
  }
  if(TYPES[e.type].kami){if(e.arm==null&&d<2.1)e.arm=.8;if(e.arm!=null){mv=0;e.arm-=dt;if(e.arm<=0){e.selfdet=1;e.hp=0;kill(e);if(S.state==='end')return;continue}}}
  if(TYPES[e.type].santa){e.cd=(e.cd??2)-dt;if(e.cd<=0&&d<20){e.cd=2.4;const lead=.5;for(let i=0;i<3;i++){const tx=tp.x+(tp.moving?tp.dx*6*lead:0)+(i?(Math.random()-.5)*7:0),tz=tp.z+(tp.moving?tp.dz*6*lead:0)+(i?(Math.random()-.5)*7:0);
    S.eproj.push({id:S.nid++,sx:e.x,sz:e.z,tx,tz,t:0,T:1.1+d*.03+i*.15,x:e.x,z:e.z,y:2.5,dmg:24*DMG(),rad:3,sp:Math.random()*6})}}}
  if(TYPES[e.type].frost){e.fcd=(e.fcd||0)-dt;if(e.chg==null&&e.fcd<=0&&d<3)e.chg=.7;
   if(e.chg!=null){mv=0;e.chg-=dt;if(e.chg<=0){e.chg=null;e.fcd=4.5;fx('frost',r1(e.x),r1(e.z),3.2);for(const p of S.pl)if(!p.down&&!p.carried&&p.y<.6&&Math.hypot(p.x-e.x,p.z-e.z)<3.4){p.frz=1;p.moving=false}}}}
  if(TYPES[e.type].healer){mv=d>11?1:d<8?-.8:0;e.hcd=(e.hcd??2)-dt;if(e.hcd<=0){let any=false;around(e.x,e.z,o=>{if(o!==e&&o.hp<o.mhp&&Math.hypot(o.x-e.x,o.z-e.z)<5.5)any=true},3);
    if(any){e.hcd=3;around(e.x,e.z,o=>{if(o===e||Math.hypot(o.x-e.x,o.z-e.z)>=5.5)return;const big=heavyTarget(o);o.hp=Math.min(o.mhp,o.hp+o.mhp*(big?.018:.16))},3);fx('hpulse',r1(e.x),r1(e.z),5.5)}else e.hcd=.5}}
  if(TYPES[e.type].ranged){mv=d>9?1:d<6?-.8:0;const dir=e.ph%2<1?1:-1;e.x+=(-dz/d*dir*.5)*e.sp*dt*(mv===0);e.z+=(dx/d*dir*.5)*e.sp*dt*(mv===0);
   e.cd=(e.cd??1.5+Math.random()*2)-dt;if(e.cd<=0&&d<13){e.cd=2.6+Math.random()*1.2;const lead=.35,tx=tp.x+(tp.moving?tp.dx*6*lead:0),tz=tp.z+(tp.moving?tp.dz*6*lead:0),T=.9+d*.035;
    S.eproj.push({id:S.nid++,sx:e.x,sz:e.z,tx,tz,t:0,T,x:e.x,z:e.z,y:.6,dmg:12*DMG(),rad:1.5,sp:Math.random()*6})}}
  if(TYPES[e.type].nut){mv=d>13?1:d<8?-.7:0;if(e.wu!=null||e.bn>0)mv=0;e.cd=(e.cd??2+Math.random()*2)-dt;
   if(e.wu==null&&!(e.bn>0)&&e.cd<=0&&d<16){e.wu=.75;fx('nutwu',r1(e.x),r1(e.z))}
   if(e.wu!=null){e.wu-=dt;if(e.wu<=0){e.wu=null;e.bn=e.type==='nutcaptain'?2:3;e.bt=0}}
   if(e.bn>0){e.bt-=dt;if(e.bt<=0){e.bt=.32;e.bn--;const base=Math.atan2(tp.x-e.x,tp.z-e.z),v=7,fan=e.type==='nutcaptain'?[-.28,0,.28]:[0];
    for(const angle of fan){if(S.nb.length>=150)break;const a=base+angle;S.nb.push({id:S.nid++,x:e.x+Math.sin(a)*.5,z:e.z+Math.cos(a)*.5,vx:Math.sin(a)*v,vz:Math.cos(a)*v,l:2.8,dmg:(e.type==='nutcaptain'?9:11)*DMG()})}
    if(!e.bn)e.cd=3.4+Math.random()*1.4}}}
  const sl=e.slow>0?.4:1;e.x+=(dx/d*e.sp*mv*sl+e.kx)*dt;e.z+=(dz/d*e.sp*mv*sl+e.kz)*dt;e.kx*=.9;e.kz*=.9;e.fl-=dt;
  around(e.x,e.z,o=>{if(o===e)return;const ox=e.x-o.x,oz=e.z-o.z,od=Math.hypot(ox,oz),mm=e.r+o.r;if(od<mm&&od>1e-4){const p=(mm-od)*.5;e.x+=ox/od*p;e.z+=oz/od*p}},1);treePush(e,e.r);if(isMiniboss(e.type)){const rd=Math.hypot(e.x,e.z);if(rd>ARENA-1){e.x*=(ARENA-1)/rd;e.z*=(ARENA-1)/rd}}
  if(e.dmg>0){if(S.h&&Math.hypot(S.h.x-e.x,S.h.z-e.z)<e.r+.35)hurtHelper(e.dmg);
   for(const p of S.pl)if(!p.down&&p.inv<=0&&p.y<.6&&Math.hypot(p.x-e.x,p.z-e.z)<e.r+.35)hurt(p,e.dmg)}}
 S.en=S.en.filter(e=>e.hp>0);gridBuild2();if(!alive().length){endGame();return}
 // bullets
 for(const b of S.bul){const step=Math.hypot(b.vx,b.vz)*dt,n=Math.ceil(step/.3);for(let s=0;s<n&&b.pierce>0;s++){b.x+=b.vx*dt/n;b.z+=b.vz*dt/n;
   around(b.x,b.z,e=>{if(b.pierce<=0||b.hit.has(e))return;if(Math.hypot(e.x-b.x,e.z-b.z)<e.r+.12){b.hit.add(e);b.pierce--;hit(e,b.dmg*(b.evo==='kar'&&(e.el||heavyTarget(e))?1.35:1),b.vx*.02,b.vz*.02,b.by,true);fx('spark',r1(b.x),r1(b.z));
    if(b.by&&L('fire',b.by)&&e.hp>0)ignite(e,(5+4*L('fire',b.by))*dmgMul(b.by),2,b.by);
    if(b.evo==='mg42'&&e.hp>0&&!heavyTarget(e)&&e.type!=='krampus')e.slow=Math.max(e.slow||0,.45);
    if(guidedTurn(b,e))return;
    if(b.ric>0&&b.pierce<=0){let nx=null,nd=49;around(b.x,b.z,o=>{if(o===e||b.hit.has(o))return;const d=(o.x-b.x)**2+(o.z-b.z)**2;if(d<nd){nd=d;nx=o}},4);
     if(nx){const sp=Math.hypot(b.vx,b.vz),a=Math.atan2(nx.x-b.x,nx.z-b.z);b.vx=Math.sin(a)*sp;b.vz=Math.cos(a)*sp;b.ric--;b.pierce=1;b.l=Math.max(b.l,.35)}}}},1)}b.l-=dt}
 S.bul=S.bul.filter(b=>b.l>0&&b.pierce>0);
 // projectiles
 for(const p of S.proj){if(p.k==='g'){p.t+=dt;const u=Math.min(1,p.t/p.T);p.x=p.sx+(p.tx-p.sx)*u;p.z=p.sz+(p.tz-p.sz)*u;p.y=1.2*(1-u)+Math.sin(u*Math.PI)*2.4;if(u>=1){boom(p.x,p.z,p.rad,p.dmg,1,p.by,p.evo);p.dead=1}}
  else{p.x+=p.vx*dt;p.z+=p.vz*dt;p.l-=dt;let h=p.l<=0;if(!h)around(p.x,p.z,e=>{if(Math.hypot(e.x-p.x,e.z-p.z)<e.r+.2)h=true},1);if(!h&&Math.hypot(p.x,p.z)>ARENA+2)h=true;if(h){boom(p.x,p.z,p.rad,p.dmg,0,p.by,p.evo);p.dead=1}}}
 S.proj=S.proj.filter(p=>!p.dead);
 for(const m of S.mines){m.arm-=dt;m.l-=dt;if(m.l<=0){m.dead=1;continue}if(m.arm>0)continue;let tr=false;around(m.x,m.z,e=>{if(!tr&&Math.hypot(e.x-m.x,e.z-m.z)<e.r+(m.trigger??.55))tr=true},2);if(tr){m.dead=1;boom(m.x,m.z,m.rad,m.dmg,0,m.by)}}
 S.mines=S.mines.filter(m=>!m.dead&&S.pl.includes(m.by));
 for(const k of S.strikes){k.t-=dt;if(k.t<=0){k.dead=1;boom(k.x,k.z,k.rad,k.dmg,0,k.by)}}S.strikes=S.strikes.filter(k=>!k.dead);
 for(const p of S.eproj){p.t+=dt;const u=Math.min(1,p.t/p.T);p.x=p.sx+(p.tx-p.sx)*u;p.z=p.sz+(p.tz-p.sz)*u;p.y=(p.rad>2?2.5:.6)*(1-u)+Math.sin(u*Math.PI)*(p.rad>2?5:3);
  if(u>=1){p.dead=1;fx(p.rad>2?'kboom':'pboom',r1(p.x),r1(p.z),p.rad);for(const q of S.pl)if(!q.down&&q.y<.6&&Math.hypot(q.x-p.x,q.z-p.z)<p.rad+.3)hurt(q,p.dmg);if(S.h&&Math.hypot(S.h.x-p.x,S.h.z-p.z)<p.rad+.3)hurtHelper(p.dmg)}}
 for(const b of S.nb){b.x+=b.vx*dt;b.z+=b.vz*dt;b.l-=dt;if(b.l<=0||Math.hypot(b.x,b.z)>ARENA+1){b.dead=1;continue}
  const o={x:b.x,z:b.z};treePush(o,.25);if(o.x!==b.x||o.z!==b.z){b.dead=1;fx('nutpop',r1(b.x),r1(b.z));continue}
  for(const q of S.pl)if(!q.down&&!q.carried&&q.y<.9&&Math.hypot(q.x-b.x,q.z-b.z)<.62){hurt(q,b.dmg);b.dead=1;fx('nutpop',r1(b.x),r1(b.z));break}
  if(!b.dead&&S.h&&Math.hypot(S.h.x-b.x,S.h.z-b.z)<.62){hurtHelper(b.dmg);b.dead=1}}
 S.nb=S.nb.filter(b=>!b.dead);
 S.eproj=S.eproj.filter(p=>!p.dead);if(!alive().length){endGame();return}
 for(const e of S.en)if(e.dacc>0&&(e.dT=(e.dT||0)-dt)<=0)dnFlush(e);
 if(S.cbT>0){S.cbT-=dt;if(S.cbT<=0)S.cb=0}if(S.fz>0)S.fz-=dt;
 // pickups (XP is shared by the squad)
 for(const g of S.gems){const p=nearestPlayer(g.x,g.z);if(!p)break;const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz);if(d<magR(p))g.pull=true;if(g.pull){const v=g.mag?Math.max(26,d*1.2):Math.max(9,14-d),st=Math.min(d,v*dt);g.x+=dx/(d||1)*st;g.z+=dz/(d||1)*st}
  if(d<.5){g.dead=1;S.xp+=g.v;if(p.id===ME)snd('pick')}}
 S.gems=S.gems.filter(g=>!g.dead);
 for(const c of S.mugs){const p=nearestPlayer(c.x,c.z);if(p&&Math.hypot(p.x-c.x,p.z-c.z)<.8){c.dead=1;p.hp=Math.min(p.mhp,p.hp+ECON.healPickup);fx('heal',r1(p.x),r1(p.z))}}
 S.mugs=S.mugs.filter(c=>!c.dead);
 for(const c of S.chocs){const p=nearestPlayer(c.x,c.z);if(p&&Math.hypot(p.x-c.x,p.z-c.z)<.9){c.dead=1;p.buff=ECON.buffSeconds;fx('choc',r1(p.x),r1(p.z),p.id)}}
 S.chocs=S.chocs.filter(c=>!c.dead);
 for(const r of S.radios){const p=nearestPlayer(r.x,r.z);if(p&&Math.hypot(p.x-r.x,p.z-r.z)<1){r.dead=1;S.barr={by:p,t:5,nx:0};S.radioNext=Math.max(S.radioNext,S.t+120);fx('radio',r1(p.x),r1(p.z),p.name)}}
 S.radios=S.radios.filter(r=>!r.dead);
 for(const g of S.mags){const p=nearestPlayer(g.x,g.z);if(p&&Math.hypot(p.x-g.x,p.z-g.z)<1){g.dead=1;for(const q of S.gems){q.pull=true;q.mag=1}fx('magnet',r1(p.x),r1(p.z))}}S.mags=S.mags.filter(g=>!g.dead);
 for(const c of S.chests){const p=nearestPlayer(c.x,c.z);if(p&&Math.hypot(p.x-c.x,p.z-c.z)<1.1){c.dead=1;openChest(p,c)}}S.chests=S.chests.filter(c=>!c.dead);
 if(S.barr){const B=S.barr,p=B.by;B.t-=dt;B.nx-=dt;if(B.t<=0||!S.pl.includes(p))S.barr=null;else if(B.nx<=0){B.nx=.22;const near=S.en.filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<16);
   let x,z;if(near.length&&Math.random()<.8){const e=near[(Math.random()*near.length)|0];x=e.x+(Math.random()-.5)*1.5;z=e.z+(Math.random()-.5)*1.5}else{const a=Math.random()*6.283,d=5+Math.random()*10;x=p.x+Math.sin(a)*d;z=p.z+Math.cos(a)*d}
   const dp=Math.hypot(x-p.x,z-p.z);if(dp<3.5){x=p.x+(x-p.x)/(dp||1)*3.5;z=p.z+(z-p.z)/(dp||1)*3.5}
   S.strikes.push({id:S.nid++,x,z,t:.9,rad:2.6,dmg:95*dmgMul(p)*(1+.12*S.tier),by:p})}}
 S.bh=S.boss&&S.boss.hp>0?Math.round(S.boss.hp/S.boss.mhp*100):-1;
 let up=0;while(S.xp>=S.need){S.xp-=S.need;S.lvl++;S.need=xpNeed(S.lvl,NP());up++}
 // level-ups during the DJ party wait until it ends, the game does not pause mid-party
 if(up){for(const p of S.pl)p.pk+=up;if(S.festo){if(!S.lvWait)fx('banner','Awans! Wybór ulepszenia po imprezie');S.lvWait=1}else{S.state='level';fx('lvl')}}
 if(S.lvWait&&!S.festo&&S.state==='play'){S.lvWait=0;S.state='level';fx('lvl')}
}
// ---------- render ----------
let lowSaid=false,hudT=0,lastHp=null,startYaw=0;const PV=new THREE.Vector3();
function syncRings(){const seen=new Set();const want=(key,x,z,rad,col,priority=false)=>{seen.add(key);let r=ringMap.get(key);if(!r){r=grabRing(x,z,rad,col,priority);if(!r)return;ringMap.set(key,r)}else if(r.mode===1){r.m.position.set(x,.03,z);r.f.position.set(x,.02,z)}};
 for(const p of S.proj)if(p.k==='g')want('g'+p.id,p.tx,p.tz,p.rad,0xff5a1f);
 for(const p of S.eproj)want('p'+p.id,p.tx,p.tz,p.rad,0xe02020);
 for(const k of S.strikes)want('s'+k.id,k.x,k.z,k.rad,0xe02020);
 for(const h of S.hazards)want('eh'+h.id,h.x,h.z,h.rad,0x7fd4ff,true);
 if(S.mission)for(const [i,o] of S.mission.sites.entries())if(!o.done)want('obj'+S.mission.id+'_'+i,o.x,o.z,MISSIONS[S.mission.kind].radius,0xffd26b,true);
 for(const e of S.en){if(e.arm!=null)want('k'+e.id,e.x,e.z,2.6,0xe02020);if(e.chg!=null)want('f'+e.id,e.x,e.z,3.2,0x7fd4ff)}
 for(const[k,r]of ringMap)if(!seen.has(k)){if(r.mode===1){r.mode=2;r.t=.55}ringMap.delete(k)}}
function nearestMissionSite(p){
 if(!p||!S.mission)return null;
 let site=null,bd=Infinity;for(const o of S.mission.sites)if(!o.done){const d=(o.x-p.x)**2+(o.z-p.z)**2;if(d<bd){bd=d;site=o}}
 return site;
}
function encounterUI(){
 const el=$('encounter'),m=S.mission,b=S.mini,en=LANG==='en';
 if((S.state!=='play'&&S.state!=='level')||(!m&&!b)){el.style.display='none';return}
 el.style.display='block';el.classList.toggle('mini',!!b);
 const title=$('encName'),task=$('encTask'),time=$('encTime'),bar=$('encBar');
 let frac=0;
 if(b){
  title.textContent=(en?'Miniboss · ':'Miniboss · ')+encounterName(b.type);time.textContent=Math.max(0,Math.ceil(S.miniLeft))+' s';
  frac=clamp(b.hp/Math.max(1,b.mhp),0,1);task.textContent=en?'Defeat before it retreats':'Pokonaj, zanim ucieknie';
 }else{
  const d=MISSIONS[m.kind];title.textContent=encounterName(m.kind);time.textContent=Math.ceil(m.left)+' s';frac=clamp(m.progress/d.goal,0,1);
  if(m.kind==='supply')task.textContent=(en?'Hold gold zone · ':'Utrzymaj złotą strefę · ')+Math.floor(m.progress)+' / 6 s';
  else if(m.kind==='cookies')task.textContent=(en?'Collect caches · ':'Zbierz zapasy · ')+m.progress+' / 3';
  else task.textContent=en?'Avoid blue circles':'Unikaj niebieskich kręgów';
 }
 bar.style.width=frac*100+'%';
}
function draw(dt,t){const m=me(),live=dt>0;
 // soldiers
 if(S.state==='start'&&model){model.visible=true;model.position.set(0,0,0);model.rotation.set(0,startYaw,0)}else if(model)model.visible=false;
 for(const p of S.pl){const o=models.get(p.id);if(!o)continue;const mine=p.id===ME;
  if(mine){o.rx=p.x;o.rz=p.z}else{const k=Math.min(1,dt*12);o.rx+=(p.x-o.rx)*k;o.rz+=(p.z-o.rz)*k}
  const walk=p.moving&&p.y===0&&!p.down&&!p.carried;o.wa=(o.wa||0)+((walk?1:0)-(o.wa||0))*Math.min(1,dt*10);walkLegs(o.m,t*12,o.wa);const bob=walk?Math.abs(Math.cos(t*12))*.05:0;o.m.position.set(o.rx,p.carried?1.45+Math.sin(t*14)*.08:(p.down?.15:p.y)+bob,o.rz);
  const ty=p.aimT>0?p.aim:p.yaw;let dy=ty-o.m.rotation.y;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;o.m.rotation.y+=dy*Math.min(1,dt*14);
  o.m.rotation.z=0;o.m.rotation.x=p.carried?-1.2+Math.sin(t*9)*.25:p.down?-1.45:(p.dash>0?.35:(p.moving?.08:0));
  const blink=(mine?p.inv>0||p.iv:false)&&S.state==='play'&&((t*20)|0)%2&&!(p.dash>0);o.m.visible=!blink;
  if(live&&p.fla>0&&!p.down){for(let i=0;i<3;i++){const aa=p.fyaw+(Math.random()-.5)*.6,sp=6+Math.random()*3;if(parts.length<renderQuality.particles)parts.push({x:o.rx+Math.sin(p.fyaw)*.5,y:p.y+1,z:o.rz+Math.cos(p.fyaw)*.5,vx:Math.sin(aa)*sp,vy:Math.random()*.6,vz:Math.cos(aa)*sp,l:.5,c:Math.random()<.5?FIRE[0]:FIRE[1],fire:1})}}
  o.ice.visible=p.frz>0&&!p.down;if(o.ice.visible)o.ice.position.set(o.rx,1.02,o.rz);
  o.sand.visible=p.trench>0&&!p.down;if(o.sand.visible)o.sand.position.set(o.rx,0,o.rz);
  o.bub.visible=!!p.eb&&!p.down;if(o.bub.visible){o.bub.position.set(o.rx,1,o.rz);o.bub.scale.set(.85,1.15,.85)}
  if(live&&p.buff>0&&Math.random()<dt*25)emit(o.rx,.3,o.rz,1,FXC.gold,1,.5,1.5);
  // name tag
  const lab=o.label;if(S.state==='start'||(mine&&!p.down)){lab.style.display='none'}else{PV.set(o.rx,p.down?1.1:2.15,o.rz).project(cam);
   if(PV.z>1){lab.style.display='none'}else{lab.style.display='block';lab.style.left=((PV.x+1)/2*innerWidth)+'px';lab.style.top=((1-PV.y)/2*innerHeight)+'px';
    const txt=p.down?`${p.name} · ranny`:p.name,pct=p.down?Math.min(100,p.rev/3*100):Math.max(0,p.hp/p.mhp*100),key=txt+'|'+Math.round(pct);
    if(lab.dataset.k!==key){lab.dataset.k=key;lab.className='tag'+(p.down?' down':'');lab.textContent=txt;const i=document.createElement('i'),b=document.createElement('b');b.style.width=pct+'%';i.append(b);lab.append(i)}}}}
 if(hModel){if(S.h){const h=S.h;hModel.visible=true;if(hModel.userData.k!==h.k){lookTo(hModel,HELP[h.k].look);hModel.userData.k=h.k}hModel.userData.wa=(hModel.userData.wa||0)+((h.moving?1:0)-(hModel.userData.wa||0))*Math.min(1,dt*10);walkLegs(hModel,t*12,hModel.userData.wa);hModel.position.set(h.x,h.moving?Math.abs(Math.cos(t*12))*.05:0,h.z);let dy=h.yaw-hModel.rotation.y;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;hModel.rotation.y+=dy*Math.min(1,dt*12);hModel.rotation.x=h.moving?.08:0;hModel.scale.setScalar(.96)}else hModel.visible=false}
 beam.visible=S.state!=='start'&&S.tier>=ECON.helperTier&&!S.h&&S.t>=S.hReadyAt;beam.material.opacity=.16+.08*Math.sin(t*3);
 if(typeof FIREM!=='undefined'){FIREM.scale.set(1+.12*Math.sin(t*17),1+.25*Math.sin(t*11)+.1*Math.sin(t*23),1+.12*Math.cos(t*15));FIREL.intensity=5+1.5*Math.sin(t*13)}
 if(t-mmT>.1||t<mmT){mmT=t;mmDraw(t,m)}
 hmark.visible=beam.visible;const bm=$('bmark');
 if(hmark.visible){hmark.rotation.y=t*2;hmark.position.y=2.5+Math.sin(t*3)*.2;hmark.scale.setScalar(1+.08*Math.sin(t*6));
  PV.set(BX,4.3,BZ).project(cam);const W=innerWidth,H=innerHeight;let sx=(PV.x+1)/2*W,sy=(1-PV.y)/2*H;const behind=PV.z>1;
  if(behind){sx=W-sx;sy=H-sy}
  const BV=new THREE.Vector3(BX,0,BZ).project(cam),bvx=(BV.x+1)/2*W,bvy=(1-BV.y)/2*H;const off=BV.z>1||bvx<0||bvx>W||bvy<0||bvy>H;if(!off&&(behind||sy<70)){sx=bvx}if(!off){sx=Math.max(50,Math.min(W-50,sx));sy=Math.max(70,Math.min(H-20,sy))}bm.style.display='block';bm.classList.toggle('edge',off);
  if(off){const cx=W/2,cy=H/2,a=Math.atan2(sy-cy,sx-cx),k=Math.min((W/2-40)/Math.abs(Math.cos(a)||1e-6),(H/2-70)/Math.abs(Math.sin(a)||1e-6));sx=cx+Math.cos(a)*k;sy=cy+Math.sin(a)*k;bm.querySelector('.arr').style.transform=`rotate(${a}rad)`}
  bm.style.left=sx+'px';bm.style.top=sy+'px'}else bm.style.display='none';
 {const em=$('emark'),bo=S.state==='play'||S.state==='level'?(S.en.find(e=>(e.type==='boss'||e.type==='santa'||isMiniboss(e.type))&&e.hp>0)||nearestMissionSite(m)):null;let show=false;
  if(bo){const W=innerWidth,H=innerHeight;PV.set(bo.x,1.5,bo.z).project(cam);let sx=(PV.x+1)/2*W,sy=(1-PV.y)/2*H;if(PV.z>1){sx=W-sx;sy=H-sy}
   if(PV.z>1||sx<0||sx>W||sy<0||sy>H){show=true;const cx=W/2,cy=H/2,a=Math.atan2(sy-cy,sx-cx),k=Math.min((W/2-44)/Math.abs(Math.cos(a)||1e-6),(H/2-80)/Math.abs(Math.sin(a)||1e-6));
    em.style.left=Math.max(40,Math.min(W-40,cx+Math.cos(a)*k))+'px';em.style.top=Math.max(160,Math.min(H-100,cy+Math.sin(a)*k))+'px';em.querySelector('.arr').style.transform=`rotate(${a}rad)`;const nm=bo.type==='santa'?'Mikołaj':bo.type==='boss'?'Król':isMiniboss(bo.type)?encounterName(bo.type):encounterName(S.mission?.kind);em.classList.toggle('obj',!bo.type);if(em.dataset.n!==nm){em.dataset.n=nm;em.querySelector('b').textContent=nm}
    em.style.opacity=.88+.12*Math.sin(t*8)}}
  em.style.display=show?'block':'none'}
 dnDraw(dt);comboUI();discoDraw(dt,t);
 // arrows to wounded comrades who are off screen
 {const box=$('dmarks'),dn=S.state==='play'||S.state==='level'?S.pl.filter(p=>p.down&&p.id!==ME):[];while(box.children.length<dn.length){const d=document.createElement('div');d.className='emark dm';d.innerHTML='<span class="arr">➤</span><b></b><small>Ranny</small>';box.append(d)}
  [...box.children].forEach((el,i)=>{const p=dn[i];let show=false;if(p){const W=innerWidth,H=innerHeight;PV.set(p.x,.5,p.z).project(cam);let sx=(PV.x+1)/2*W,sy=(1-PV.y)/2*H;if(PV.z>1){sx=W-sx;sy=H-sy}
   if(PV.z>1||sx<0||sx>W||sy<0||sy>H){show=true;const cx=W/2,cy=H/2,a=Math.atan2(sy-cy,sx-cx),k=Math.min((W/2-44)/Math.abs(Math.cos(a)||1e-6),(H/2-80)/Math.abs(Math.sin(a)||1e-6));
    el.style.left=Math.max(40,Math.min(W-40,cx+Math.cos(a)*k))+'px';el.style.top=Math.max(160,Math.min(H-100,cy+Math.sin(a)*k))+'px';el.querySelector('.arr').style.transform=`rotate(${a}rad)`;
    const b=el.querySelector('b');if(b.textContent!==p.name)b.textContent=p.name;el.style.opacity=.8+.2*Math.sin(t*6)}}el.style.display=show?'block':'none'})}
 const fo=m?models.get(m.id):null,cx=fo?fo.rx:0,cz=fo?fo.rz:0;
 blob.visible=!!m;if(m){blob.position.x=cx;blob.position.z=cz;blob.scale.setScalar(1/(1+m.y*.4))}
 // enemies face the nearest soldier
 for(const k in TYPES){const T=TYPES[k];let c=0;for(const e of S.en){if(e.type!==k)continue;const dz=festOn(),hop=dz?Math.abs(Math.sin(t*Math.PI*BPS+e.ph*.3))*.38*T.sc:(k==='snow'||k==='iceguard')?0:Math.abs(Math.sin(t*9+e.ph))*.12*T.sc;const tp=S.pl.length?nearestPlayer(e.x,e.z,false):{x:0,z:0};
   D.position.set(e.x,hop,e.z);D.rotation.set(0,dz?t*2.5+e.ph:Math.atan2(tp.x-e.x,tp.z-e.z),dz?Math.sin(t*Math.PI*BPS+e.ph)*.3:(k==='snow'||k==='iceguard')?0:Math.sin(t*9+e.ph)*.12);D.scale.setScalar(T.sc*(e.el?1.3:1)*(e.fl>0?1.18:1)*(e.arm!=null||e.chg!=null||e.wu!=null?1+.18*Math.abs(Math.sin(t*28)):1));D.updateMatrix();if(c<T.max)T.mesh.setMatrixAt(c++,D.matrix)}
  T.mesh.count=c;T.mesh.instanceMatrix.needsUpdate=true}
 let c=0;for(const g of S.gems){if(c>=500)break;D.position.set(g.x,.35+Math.sin(t*3+g.ph)*.08,g.z);D.rotation.set(0,t*2+g.ph,0);D.scale.setScalar(1.1);D.updateMatrix();GEMG.setMatrixAt(c++,D.matrix)}GEMG.count=c;GEMG.instanceMatrix.needsUpdate=true;
 {let count=0,gcount=0;const m=S.mission;
  if(m)for(const o of m.sites){if(o.done)continue;D.position.set(o.x,0,o.z);D.rotation.set(0,0,0);D.scale.setScalar(m.kind==='supply'?1.5:1.0);D.updateMatrix();MC.setMatrixAt(count++,D.matrix);
   if(m.kind==='cookies'){D.position.set(o.x,1.4+Math.sin(t*3)*.10,o.z);D.rotation.set(0,t*1.6,0);D.scale.setScalar(1.8);D.updateMatrix();GC.setMatrixAt(gcount++,D.matrix)}}
  MC.count=count;GC.count=gcount;MC.instanceMatrix.needsUpdate=true;GC.instanceMatrix.needsUpdate=true}
 c=0;for(const p of S.eproj){if(c>=80)break;D.position.set(p.x,p.y,p.z);D.rotation.set(p.t*7+p.sp,p.t*5,0);D.scale.setScalar(p.rad>2?2.8:1.1);D.updateMatrix();EPG.setMatrixAt(c++,D.matrix)}EPG.count=c;EPG.instanceMatrix.needsUpdate=true;D.rotation.set(0,0,0);
 c=0;for(const b of S.nb){if(c>=150)break;D.position.set(b.x,1.0,b.z);D.rotation.set(t*9,Math.atan2(b.vx,b.vz),0);D.scale.setScalar(1);D.updateMatrix();NUTB.setMatrixAt(c,D.matrix);D.position.y=.02;D.rotation.set(-Math.PI/2,0,0);D.updateMatrix();NUTS.setMatrixAt(c++,D.matrix)}NUTB.count=c;NUTS.count=c;NUTB.instanceMatrix.needsUpdate=true;NUTS.instanceMatrix.needsUpdate=true;D.rotation.set(0,0,0);
 c=0;for(const q of S.chocs){if(c>=20)break;D.position.set(q.x,.4+Math.sin(t*3)*.08,q.z);D.rotation.set(.3,t*2,0);D.scale.setScalar(1.6);D.updateMatrix();CHOG.setMatrixAt(c++,D.matrix)}CHOG.count=c;CHOG.instanceMatrix.needsUpdate=true;D.rotation.set(0,0,0);
 c=0;for(const q of S.radios){if(c>=3)break;D.position.set(q.x,Math.abs(Math.sin(t*3))*.15,q.z);D.rotation.set(0,t*1.5,0);D.scale.setScalar(1.3);D.updateMatrix();RADG.setMatrixAt(c++,D.matrix)}RADG.count=c;RADG.instanceMatrix.needsUpdate=true;
 c=0;for(const q of S.mags){if(c>=3)break;D.position.set(q.x,Math.abs(Math.sin(t*3))*.15,q.z);D.rotation.set(0,t*2,0);D.scale.setScalar(1.6);D.updateMatrix();MAGG.setMatrixAt(c++,D.matrix)}MAGG.count=c;MAGG.instanceMatrix.needsUpdate=true;
 {const cc=[0,0,0];for(const q of S.chests){const g=q.g|0;if(cc[g]>=4)continue;D.position.set(q.x,Math.abs(Math.sin(t*(g===2?BPS*Math.PI:2.5)))*(g===2?.22:.12),q.z);D.rotation.set(0,t*(g===2?2.4:.8),0);D.scale.setScalar(g===2?1.6:q.g?1.5:1.3);D.updateMatrix();CHG[g].setMatrixAt(cc[g]++,D.matrix);
  if(live&&Math.random()<dt*(q.g?14:6)&&parts.length<renderQuality.particles)parts.push({x:q.x+(Math.random()-.5)*.7,y:.5,z:q.z+(Math.random()-.5)*.7,vx:0,vy:1.5+Math.random(),vz:0,l:.7,c:q.g===2?DISCC[(Math.random()*5)|0]:FXC.gold[0],fire:1})}
  for(let g=0;g<3;g++){CHG[g].count=cc[g];CHG[g].instanceMatrix.needsUpdate=true}}D.rotation.set(0,0,0);D.scale.setScalar(1);
 c=0;for(const q of S.mugs){if(c>=30)break;D.position.set(q.x,.4+Math.sin(t*3)*.08,q.z);D.rotation.set(0,t*1.5,0);D.scale.setScalar(1.6);D.updateMatrix();MUGG.setMatrixAt(c++,D.matrix)}MUGG.count=c;MUGG.instanceMatrix.needsUpdate=true;
 c=0;let rb=0;for(const b of S.bul){D.position.set(b.x,b.y,b.z);Q.setFromUnitVectors(ZA,V(b.vx,0,b.vz).normalize());D.quaternion.copy(Q);D.scale.setScalar(1);D.updateMatrix();if(b.red){if(rb<60)RBUL.setMatrixAt(rb++,D.matrix)}else if(c<500)BUL.setMatrixAt(c++,D.matrix)}BUL.count=c;BUL.instanceMatrix.needsUpdate=true;RBUL.count=rb;RBUL.instanceMatrix.needsUpdate=true;D.rotation.set(0,0,0);
 c=0;for(const mm of S.mines){if(c>=90)break;D.position.set(mm.x,0,mm.z);D.rotation.set(0,0,0);D.scale.setScalar(1);D.updateMatrix();MINEG.setMatrixAt(c++,D.matrix)}MINEG.count=c;MINEG.instanceMatrix.needsUpdate=true;
 if(live)for(const e of S.en)if(e.burn>0&&Math.random()<dt*10&&parts.length<renderQuality.particles)parts.push({x:e.x+(Math.random()-.5)*.4,y:.5+Math.random()*.6,z:e.z+(Math.random()-.5)*.4,vx:0,vy:1.5,vz:0,l:.4,c:FIRE[(Math.random()*2)|0],fire:1});D.rotation.set(0,0,0);
 c=0;let rc=0;for(const p of S.proj){D.position.set(p.x,p.y,p.z);if(p.k==='r'){if(rc>=30)continue;D.rotation.set(0,Math.atan2(p.vx,p.vz),0);D.scale.setScalar(1.3);D.updateMatrix();ROCK.setMatrixAt(rc++,D.matrix);
   if(live&&parts.length<renderQuality.particles-2){const bx=p.x-p.vx*.025,bz=p.z-p.vz*.025;parts.push({x:bx,y:p.y,z:bz,vx:-p.vx*.08+(Math.random()-.5),vy:Math.random()*.3,vz:-p.vz*.08+(Math.random()-.5),l:.18,c:FIRE[(Math.random()*2)|0],fire:1});parts.push({x:bx,y:p.y,z:bz,vx:(Math.random()-.5)*.6,vy:.4+Math.random()*.4,vz:(Math.random()-.5)*.6,l:.7,c:SMOKE,fire:1})}}
  else{if(c>=40)continue;D.rotation.set(t*12,0,0);D.scale.setScalar(1);D.updateMatrix();PROJ.setMatrixAt(c++,D.matrix)}}PROJ.count=c;PROJ.instanceMatrix.needsUpdate=true;ROCK.count=rc;ROCK.instanceMatrix.needsUpdate=true;
 syncRings();
 for(const r of rings){if(r.mode===1){r.t+=dt;r.m.material.opacity=.45+.35*Math.sin(r.t*18);r.f.material.opacity=.08}
  else if(r.mode===2){r.t-=dt;const u=Math.max(0,r.t/.55);r.m.material.opacity=u;r.f.material.opacity=.35*u;if(r.t<=0){r.mode=0;r.m.visible=r.f.visible=false}}}
 for(const b of booms)if(b.t>0){b.t-=dt;const u=1-b.t/.35;b.m.scale.setScalar(b.r*(.3+.7*u));b.m.material.opacity=.85*(1-u);if(b.t<=0)b.m.visible=false}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.l-=dt;if(p.l<=0){parts[i]=parts[parts.length-1];parts.pop();continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(!p.fire)p.vy-=12*dt;if(p.y<.02){p.y=.02;p.vx*=.6;p.vz*=.6;p.vy=0}}
 for(let i=0;i<parts.length;i++){const p=parts[i];if(p){pp[i*3]=p.x;pp[i*3+1]=p.y;pp[i*3+2]=p.z;pc[i*3]=p.c.r;pc[i*3+1]=p.c.g;pc[i*3+2]=p.c.b}else{pp[i*3+1]=-99}}
 pg.setDrawRange(0,parts.length);pg.attributes.position.needsUpdate=true;pg.attributes.color.needsUpdate=true;
 const storm=S.mission?.kind==='storm'&&S.state!=='start'&&S.state!=='end',fogEase=Math.min(1,dt*2);
 scene.fog.near+=( (storm?12:16)-scene.fog.near)*fogEase;scene.fog.far+=((storm?32:42)-scene.fog.far)*fogEase;
 const sa=snowPts.geometry.attributes.position.array;for(let i=0;i<sa.length;i+=3){sa[i+1]-=dt*(storm?2.8:1.2);if(sa[i+1]<-2)sa[i+1]+=30}snowPts.geometry.attributes.position.needsUpdate=true;snowPts.position.set(cx,0,cz);
 // camera
 if(S.state==='start'){const setup=curPg==='solo'||curPg==='multi';if(setup&&cam.aspect>=1){cam.position.set(0,1.05,5.7);cam.lookAt(-Math.min(3.0,cam.aspect*1.35),1.0,0)}else if(setup){cam.position.set(0,1.1,7.8);cam.lookAt(0,-1.45,0)}else{cam.position.set(0,.9,cam.aspect<1?8.5:7);cam.lookAt(0,cam.aspect<1?-1.5:-1.1,0)}}else{
 const far=cam.aspect<1?1.35:1;const tx=cx,tz=cz+8.5*far,ty=9.5*far,kk=Math.min(1,Math.max(dt,.016)*8);cam.position.x+=(tx-cam.position.x)*kk;cam.position.y+=(ty-cam.position.y)*kk;cam.position.z+=(tz-cam.position.z)*kk;cam.lookAt(cam.position.x,0.8,cam.position.z-8.5*far)}
 // HUD
 if(m&&lastHp!=null&&m.hp<lastHp-.5){$('hurt').style.opacity=1;setTimeout(()=>$('hurt').style.opacity=0,160)}lastHp=m?m.hp:null;
 if(m&&S.state==='play'){if(!m.down&&m.hp>0&&m.hp<m.mhp*.25&&!lowSaid)lowSaid=voice('v_low');else if(m.down||m.hp>m.mhp*.5)lowSaid=false}
 $('downMsg').style.display=m&&m.down&&S.state!=='end'?'block':'none';
 hudT-=dt||.016;if(hudT<=0&&S.state!=='start'&&m){hudT=.1;$('xpb').style.width=(Math.min(1,S.xp/S.need)*100).toFixed(1)+'%';$('xpText').textContent=`${Math.floor(S.xp)} / ${S.need} XP`;$('hpb').style.width=(m.hp/m.mhp*100).toFixed(1)+'%';$('hpt').textContent=`${Math.ceil(m.hp)} / ${m.mhp}`;
  $('time').textContent=fmt(S.t);$('bEnter').style.display=S.state==='play'&&nearDoor()&&!bunkerOpen?'block':'none';const hh=$('hhp');if(S.h){hh.style.display='block';$('hname').textContent=`${HELP[S.h.k].n} · ${HELP[S.h.k].w}`;$('hhpb').style.width=(S.h.hp/S.h.mhp*100).toFixed(1)+'%'}else hh.style.display='none';
  const ui=$('ulti');if(m.ult){ui.style.display='block';if(ui.dataset.k!==m.ult){ui.dataset.k=m.ult;ui.querySelector('svg').innerHTML=iconMarkup(m.ult);ui.querySelector('.nm').textContent=ULT[m.ult].n}
  const cd=Math.max(0,m.ultCd),fr=Math.min(1,cd/ULT[m.ult].cd);ui.classList.toggle('cool',cd>0);ui.classList.toggle('ready',cd<=0);ui.querySelector('.key').style.display=touchDev?'none':'flex';
  ui.querySelector('.cdw').style.background=cd>0?`conic-gradient(rgba(0,0,0,.62) ${fr*360}deg,transparent 0)`:'none';ui.querySelector('.sec').textContent=cd>0?Math.ceil(cd):''}else ui.style.display='none';
  $('ultInfo').textContent='';const bu=$('bUlt');bu.style.display='none';bu.textContent=m.ultCd>0?Math.ceil(m.ultCd)+'':'ULT';
  $('hpt').textContent=`${Math.ceil(m.hp)} / ${m.mhp}`+(m.eb?' · osłona −13%':'')+(m.role&&NP()>1?` · ${ROLES[m.role].n}`:'');
  $('buff').textContent=m.frz>0?'Zamrożony!':m.trench>0?`Okop ${Math.ceil(m.trench)} s`:m.buff>0?`Panzerschokolade ${Math.ceil(m.buff)} s · szybciej biegasz i strzelasz`:'';$('score').textContent=Math.floor(S.score).toLocaleString(LOCALE());$('tier').textContent=`Trudność ${S.tier+1}`;$('lvl').textContent=`Poziom ${S.lvl}`;$('kills').textContent=`${S.kills} skrzatów`+(NP()>1?` · ${NP()} graczy`:'');
  const bw=$('bossw');if(S.bh>=0){bw.style.display='block';$('bossName').textContent=S.bn||'Król Skrzatów';$('bossb').style.width=S.bh+'%'}else bw.style.display='none';encounterUI();wepUI()}
}
// idle start scene: a few gnomes behind the soldier
function idle(){for(let i=0;i<12;i++){const a=Math.PI+.25+i/11*(Math.PI-.5),rr=3.5+(i%3)*1.2;S.en.push({id:-1-i,type:i%4?'gnome':'runner',x:Math.cos(a)*rr,z:Math.sin(a)*rr,hp:1,mhp:1,sp:0,r:.3,fl:0,ph:i,kx:0,kz:0})}}
function langUI(){for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===LANG))}
for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>{setLang(b.dataset.lang);langUI();snd('pick')};langUI();trAll();
reset();idle();
function closeSplash(){const sp=$('splash');if(!sp.classList.contains('on'))return;sp.classList.remove('on');snd('pick');startMusic();askNick()}
$('splash').addEventListener('click',closeSplash);addEventListener('keydown',e=>{if($('splash').classList.contains('on')){e.preventDefault();e.stopImmediatePropagation();closeSplash()}},true);
let lastCount=0;
function countdownUI(){
 const ov=$('ovCountdown'),on=S.state==='countdown';
 if(on){
  ov.classList.add('on');
  const n=Math.max(1,Math.ceil(S.countdown)),num=$('countNumber');
  ov.querySelector('.count-ring').style.setProperty('--progress',`${Math.max(0,Math.min(100,S.countdown/COUNTDOWN_SECONDS*100))}%`);
  if(n!==lastCount){lastCount=n;num.textContent=String(n);num.classList.remove('bump');void num.offsetWidth;num.classList.add('bump');snd('tick')}
 }else if(lastCount||ov.classList.contains('on')){
  ov.classList.remove('on');lastCount=0;
  if(S.state==='play'){clearInput();simulation.reset();snd('lvl');banner(NP()>1?'Oddział, do boju!':'Do boju!')}
 }
}
let el=0,lastFrame=null;
R.setAnimationLoop(now=>{
 const raw=lastFrame===null?0:Math.max(0,(now-lastFrame)/1000);lastFrame=now;
 const dt=Math.min(raw,MAX_FRAME_SECONDS);
 try{
  if(S.state==='countdown'){
   simulation.reset();
   if(tickCountdown(S,dt,NET.mode!=='client')){clearInput();simulation.reset()}
  }else if(S.state==='play'){
   simulation.advance(raw,step=>{if(S.state!=='play')return false;if(NET.mode==='client')clientTick(step);else update(step);return S.state==='play'});
  }else simulation.reset();
  if(NET.mode!=='client'&&S.state==='level'&&S.pl.every(p=>p.pk<=0)){S.state='play';simulation.reset();clearInput();for(const p of S.pl)p.input=null;}
  netTick(dt);
  const frozen=NET.mode==='solo'&&['pause','bunker','level'].includes(S.state);
  if(!frozen)el+=dt;
  if(S.state==='start')startYaw+=dt*.6;
  countdownUI();levelUI();musicMix(dt);draw(frozen?0:dt,el);R.render(scene,cam);
 }catch(error){console.error('Winter Soldier: frame failed',error);R.setAnimationLoop(null);fatal('Wystąpił błąd podczas gry. Odśwież stronę, aby rozpocząć ponownie.','An error occurred during the game. Reload to restart.');}
});
}
