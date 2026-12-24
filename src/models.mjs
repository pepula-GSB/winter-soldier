// Original stylised winter enemies. All meshes are indexed, Y-up, +Z forward.
// Pure mesh construction: no renderer or DOM needed (also used by the tests).
const TAU=Math.PI*2;
const linear=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
const rgb=h=>[1,3,5].map(i=>linear(parseInt(h.slice(i,i+2),16)/255));
const sub=(a,b)=>a.map((v,i)=>v-b[i]), add=(a,b)=>a.map((v,i)=>v+b[i]), mul=(a,s)=>a.map(v=>v*s);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/(Math.hypot(...a)||1));
class Mesh {
 constructor(detail=1){this.detail=detail;this.positions=[];this.colors=[];this.indices=[]}
 vertex(p,c,shade=1){const i=this.positions.length/3;this.positions.push(...p);this.colors.push(...c.map(v=>Math.min(1,v*shade)));return i}
 tri(a,b,c){this.indices.push(a,b,c)}
 // Rings around a smoothly bending axis, with individual elliptical sections.
 // Each row: [x,y,z, radiusX, radiusZ, optional shading].
 tube(rows,color,n=10){
  n=Math.max(5,Math.round(n*this.detail));
  const c=rgb(color),rings=[];
  for(let k=0;k<rows.length;k++){
   const p=rows[k].slice(0,3),t=unit(sub(rows[Math.min(k+1,rows.length-1)].slice(0,3),rows[Math.max(k-1,0)].slice(0,3)));
   const x=unit(cross(t,Math.abs(t[2])>.94?[1,0,0]:[0,0,1])),z=cross(x,t);
   const r=rows[k],ring=[];
   for(let j=0;j<n;j++){const a=j*TAU/n;ring.push(this.vertex(add(p,add(mul(x,r[3]*Math.cos(a)),mul(z,r[4]*Math.sin(a)))),c,r[5]??1))}
   rings.push(ring);
  }
  for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){const a=rings[k],b=rings[k+1],q=(j+1)%n;this.tri(a[j],b[j],b[q]);this.tri(a[j],b[q],a[q])}
  for(const [k,end] of [[0,false],[rows.length-1,true]]){
   const r=rings[k],o=this.vertex(rows[k].slice(0,3),c,rows[k][5]??1);
   for(let j=0;j<n;j++){const q=(j+1)%n;if(end)this.tri(o,r[q],r[j]);else this.tri(o,r[j],r[q])}
  }
 }
 // Ellipsoid with true shared poles (no zero-area triangles).
 ball(p,r,c,n=10,m=5){
  n=Math.max(5,Math.round(n*this.detail));m=Math.max(3,Math.round(m*this.detail));
  const color=rgb(c),bot=this.vertex([p[0],p[1]-r[1],p[2]],color,.83),rings=[];
  for(let k=1;k<m;k++){
   const a=-Math.PI/2+Math.PI*k/m,ring=[];
   for(let j=0;j<n;j++){const b=j*TAU/n;ring.push(this.vertex([p[0]+r[0]*Math.cos(a)*Math.cos(b),p[1]+r[1]*Math.sin(a),p[2]+r[2]*Math.cos(a)*Math.sin(b)],color,.92+.08*Math.sin(a)))}
   rings.push(ring);
  }
  const top=this.vertex([p[0],p[1]+r[1],p[2]],color);
  for(let j=0;j<n;j++){let q=(j+1)%n;this.tri(bot,rings[0][j],rings[0][q]);
   for(let k=1;k<rings.length;k++){let a=rings[k-1],b=rings[k];this.tri(a[j],b[j],b[q]);this.tri(a[j],b[q],a[q])}
   this.tri(rings.at(-1)[j],top,rings.at(-1)[q]);
  }

 }
 body(rows,c,n=12){this.tube(rows.map(([y,rx,rz,x=0,z=0,s=1])=>[x,y,z,rx,rz,s]),c,n)}
 line(a,b,r,c,n=6){this.tube([[...a,r,r],[...b,r*.85,r*.85]],c,n)}
 tip(a,b,r,c,n=6){this.tube([[...a,r,r],[...b,.002,.002]],c,n)}
 box(p,r,c){ // deliberately rigid accessories, flat normals via separated faces
  const C=rgb(c),[x,y,z]=p,[a,b,d]=r;
  const v=[[-a,-b,-d],[a,-b,-d],[a,b,-d],[-a,b,-d],[-a,-b,d],[a,-b,d],[a,b,d],[-a,b,d]].map(q=>add(p,q));
  for(const f of [[4,5,6,7],[1,0,3,2],[0,4,7,3],[5,1,2,6],[7,6,2,3],[0,1,5,4]]){const g=f.map(i=>this.vertex(v[i],C));this.tri(g[0],g[1],g[2]);this.tri(g[0],g[2],g[3])}
 }
 data(){return {positions:this.positions,colors:this.colors,indices:this.indices}}
}
const WHITE='#eae7df',BEARD='#d9d6cb',SKIN='#e8ad94',DARK='#29242a',GOLD='#d7ad52';
const palettes={
 gnome:['#a52c3b','#555d58','#bbb8a9','#542e36'],
 runner:['#48744a','#42585a','#a8aba0','#364f35'],
 thrower:['#326595','#65503a','#bcb7a5','#244668'],
 kami:['#c62e3d','#30323a','#84878e','#69232b'],
 frost:['#79c9ed','#9abcc9','#dce9ea','#396682'],
 healer:['#45925b','#64533a','#d2c2a4','#354f34'],
 boss:['#684295','#393044','#aaa2a0','#39224e']
};
function gnome(m,type){
 const [hat,vest,shirt,boot]=palettes[type],runner=type==='runner',tall=type==='boss',w=runner?.88:1,trim=tall?GOLD:type==='frost'?'#d9f5ff':'#ddd5bf';
 for(const s of [-1,1]){
  m.ball([s*.115,.075,.075],[.111,.075,.145],boot,8,4);
  m.body([[.12,.071,.074,s*.115],[.25,.085,.084,s*.105]],shirt,8);
 }
 m.body([[.19,.176*w,.137],[.25,.237*w,.192],[.40,.282*w,.224],[.52,.244*w,.197],[.61,.156*w,.14]],vest,12);
 m.body([[.275,.241*w,.194],[.295,.255*w,.205],[.317,.251*w,.203]],trim,12);
 m.body([[.33,.249*w,.202],[.35,.258*w,.211],[.37,.257*w,.211]],boot,12);
 m.box([0,.35,.216],[.055,.031,.015],GOLD);m.box([0,.35,.234],[.031,.016,.005],boot);
 for(const s of [-1,1]){
  m.tube([[s*.19*w,.54,0,.074,.071],[s*.263*w,.48,.012,.075,.067],[s*.315*w,.36,.065,.063,.061]],hat,8);
  m.tube([[s*.31*w,.37,.06,.073,.07],[s*.34*w,.32,.073,.071,.068]],trim,8);
  m.ball([s*.353*w,.30,.086],[.067,.073,.061],boot,8,4);
 }
 m.ball([0,.63,.039],[.174,.18,.154],SKIN,12,6);
 for(const s of [-1,1]){
  m.ball([s*.164,.64,.035],[.041,.055,.045],SKIN,7,4);
  m.ball([s*.061,.691,.172],[.033,.026,.015],WHITE,8,4);
  m.ball([s*.061,.691,.186],[.015,.018,.009],DARK,7,3);
  m.line([s*.027,.717,.184],[s*.093,.748,.159],.017,BEARD);
 }
 m.ball([0,.645,.182],[.059,.041,.046],SKIN,10,5);
 // Layered rounded beard with directional locks rather than a single cone.
 m.body([[.38,.025,.038,0,.16,.8],[.45,.105,.068,0,.15],[.55,.165,.102,0,.10],[.635,.159,.079,0,.11]],BEARD,12);
 for(const s of [-1,1]){
  m.tube([[0,.608,.192,.041,.031],[s*.064,.594,.205,.048,.036],[s*.122,.568,.16,.012,.014]],WHITE,8);
  m.tube([[s*.10,.54,.159,.051,.035],[s*.069,.43,.174,.039,.034],[s*.04,.385,.16,.008,.01]],WHITE,7);
 }
 m.tube([[0,.53,.213,.044,.026],[0,.44,.205,.032,.024],[0,.355,.17,.004,.006]],'#f1eee5',8);
 // Soft folded hat: silhouette and palette distinguish each gnome.
 m.body([[.727,.19,.175],[.759,.212,.191],[.795,.199,.186]],hat,14);
 m.tube([[0,.78,0,.194,.176],[0,.91,-.018,.16,.149],[.023,1.07,-.04,.12,.115],[.065,1.25,-.085,.075,.076],[.115,1.38,-.16,.038,.044],[.155,1.45,-.26,.008,.012]],hat,12);
 if(type==='thrower'||type==='santa') {
  m.ball([0,.55,-.25],[.205,.265,.17],'#9c7951',12,6);
  m.body([[.74,.073,.07,0,-.24],[.79,.042,.044,0,-.24],[.82,.076,.065,0,-.24]],'#806041',8);
  m.box([.35,.35,.17],[.078,.078,.073],'#a52c3b');
  m.box([.35,.35,.245],[.013,.079,.006],GOLD);
  m.box([.35,.35,.245],[.079,.012,.007],GOLD);
 }
 if(type==='kami'){
  m.ball([0,.47,.29],[.15,.135,.12],'#25262b',12,6);
  m.body([[.59,.04,.034,0,.29],[.63,.036,.03,0,.29]],'#68594a',8);
  m.line([0,.63,.29],[.052,.70,.30],.012,GOLD);m.ball([.052,.70,.30],[.026,.028,.025],'#ffcf68',7,4);
 }
 if(type==='frost'){
  m.line([.36,.06,.11],[.36,.76,.11],.026,'#587c93',8);
  m.body([[.72,.005,.005,.36,.11],[.84,.077,.062,.36,.11],[.99,.004,.004,.36,.11]],'#a7eaff',6);
  for(const s of [-1,1])m.tip([s*.15,.78,.12],[s*.2,.63,.16],.037,'#d7f6ff');
 }
 if(type==='healer'){
  m.line([.35,.31,.12],[.36,.22,.15],.012,DARK);
  m.body([[.07,.062,.055,.36,.15],[.10,.078,.066,.36,.15],[.20,.078,.066,.36,.15],[.23,.045,.04,.36,.15]],'#514236',8);
  m.body([[.105,.08,.068,.36,.15],[.195,.08,.068,.36,.15]],'#ffc766',6);
  for(const s of [-1,1])m.line([.36+s*.063,.10,.197],[.36+s*.063,.20,.197],.009,DARK,5);
 }
 if(tall){
  m.body([[.79,.21,.19],[.835,.21,.19]],GOLD,12);
  for(let i=0;i<6;i++){const a=i*TAU/6,x=.175*Math.cos(a),z=.165*Math.sin(a);m.tip([x,.83,z],[x*1.1,.96,z*1.1],.044,GOLD)}
  m.ball([0,.815,.202],[.035,.035,.01],'#ce4667',8,4);
 }
}
function snow(m,guard=false){
 m.ball([0,.48,0],[.55,.48,.52],'#e8eff5',16,8);
 m.ball([0,1.16,0],[.42,.43,.40],'#f0f3f5',14,7);
 m.ball([0,1.72,0],[.31,.31,.29],'#f5f5f3',14,6);
 m.tip([0,1.73,.255],[0,1.68,.56],.061,'#d88347',8);
 for(const s of [-1,1]){
  m.ball([s*.115,1.83,.24],[.042,.042,.031],DARK,8,4);
  m.line([s*.31,1.23,.015],[s*.74,1.47,.05],.047,'#77513a');
  m.line([s*.69,1.44,.05],[s*.83,1.65,.03],.031,'#77513a');
  m.line([s*.68,1.44,.06],[s*.88,1.43,.17],.026,'#77513a');
 }
 for(const y of [1.01,1.19,1.37])m.ball([0,y,.387],[.036,.039,.026],DARK,7,4);
 for(let i=-2;i<=2;i++)m.ball([i*.059,1.60+Math.abs(i)*.015,.243],[.021,.021,.018],DARK,6,3);
 m.body([[1.43,.315,.305],[1.49,.353,.34],[1.55,.337,.33]],guard?'#315889':'#b63142',14);
 m.tube([[.12,1.46,.32,.085,.032],[.23,1.31,.37,.085,.027],[.24,1.11,.41,.068,.018]],guard?'#315889':'#b63142',8);
 m.body([[1.99,.36,.34],[2.035,.36,.34]],'#33343a',14);
 m.body([[2.03,.22,.21],[2.28,.235,.22],[2.32,.22,.21]],'#292a30',12);
 m.body([[2.043,.223,.213],[2.10,.228,.218]],guard?'#69bdeb':'#a52c3b',12);
 if(guard){
  m.body([[.94,.39,.39],[1.04,.45,.43],[1.21,.43,.42],[1.31,.37,.38]],'#386180',14);
  for(const a of [-1,1]){m.ball([a*.39,1.32,.08],[.23,.15,.22],'#729db7',10,5);m.tip([a*.45,1.35,.04],[a*.62,1.82,.03],.095,'#b3eaff',8)}
  for(let i=0;i<5;i++){const a=i*TAU/5;m.tip([Math.cos(a)*.23,2.29,Math.sin(a)*.22],[Math.cos(a)*.28,2.45,Math.sin(a)*.28],.053,'#83d8ff',7)}
  m.ball([0,1.16,.445],[.09,.105,.04],'#c3eeff',8,5);
 }
}
function santa(m){
 for(const s of [-1,1]){
  m.ball([s*.145,.085,.065],[.13,.085,.155],DARK,10,4);
  m.body([[.13,.098,.09,s*.145],[.34,.10,.105,s*.135]],'#a93642',8);
  m.tube([[s*.27,.90,.015,.11,.11],[s*.39,.82,.035,.105,.1],[s*.49,.65,.085,.083,.086]],'#bc3443',9);
  m.tube([[s*.47,.69,.08,.103,.1],[s*.51,.62,.095,.102,.1]],WHITE,9);
  m.ball([s*.53,.57,.105],[.085,.085,.074],DARK,8,4);
 }
 m.body([[.31,.25,.23],[.41,.34,.30],[.62,.39,.33],[.82,.36,.3],[1.01,.22,.20]],'#bb3442',16);
 m.body([[.32,.29,.26],[.39,.347,.308]],WHITE,14);
 m.body([[.54,.386,.333],[.62,.394,.337]],DARK,14);
 m.box([0,.58,.35],[.081,.049,.016],GOLD);m.box([0,.58,.369],[.05,.026,.008],DARK);
 m.ball([0,1.09,.035],[.188,.205,.173],SKIN,12,6);
 for(const s of [-1,1]){
  m.ball([s*.067,1.154,.18],[.038,.029,.02],WHITE,8,4);
  m.ball([s*.067,1.154,.20],[.017,.02,.01],DARK,7,3);
  m.line([s*.025,1.20,.179],[s*.103,1.208,.16],.017,WHITE);
  m.tube([[0,1.062,.21,.045,.034],[s*.083,1.045,.22,.052,.03],[s*.145,1.013,.15,.008,.01]],WHITE,8);
 }
 m.ball([0,1.103,.208],[.063,.043,.045],SKIN,10,4);
 m.body([[.77,.018,.04,0,.18],[.87,.14,.10,0,.18],[1.01,.19,.12,0,.10],[1.07,.176,.09,0,.11]],WHITE,14);
 m.body([[1.225,.213,.19],[1.286,.22,.20]],WHITE,14);
 m.tube([[0,1.28,0,.192,.18],[0,1.40,-.03,.13,.13],[.065,1.49,-.12,.065,.065],[.14,1.48,-.205,.01,.012]],'#bb3442',12);
 m.ball([.14,1.48,-.205],[.06,.06,.06],WHITE,8,4);
 m.ball([0,.77,-.32],[.321,.42,.267],'#957046',14,6);
 m.body([[1.04,.105,.1,0,-.35],[1.10,.058,.06,0,-.35],[1.15,.096,.083,0,-.35]],'#755338',10);
}
function krampus(m){
 const fur='#42342e',dark='#302723',light='#665047',horn='#c8b693';
 for(const s of [-1,1]){
  m.body([[0.01,.107,.115,s*.13,.05],[.095,.119,.133,s*.13,.05],[.16,.08,.09,s*.13]],DARK,9);
  m.tube([[s*.13,.13,0,.083,.084],[s*.16,.33,-.04,.098,.09],[s*.13,.56,.01,.12,.106]],fur,10);
  m.tube([[s*.22,1.03,0,.14,.126],[s*.34,.91,.032,.119,.108],[s*.42,.69,.10,.081,.083],[s*.47,.50,.17,.071,.066]],fur,10);
  m.ball([s*.47,.48,.18],[.085,.085,.07],dark,8,4);
  for(let j=0;j<3;j++)m.tip([s*.47+(j-1)*.043,.45,.21],[s*.47+(j-1)*.043,.34,.27],.022,horn);
  m.tip([s*.15,1.32,.007],[s*.28,1.40,-.046],.068,dark,8);
  m.tube([[s*.10,1.40,0,.07,.07],[s*.19,1.55,-.04,.061,.061],[s*.235,1.69,-.12,.043,.045],[s*.225,1.79,-.245,.024,.024],[s*.19,1.83,-.34,.003,.003]],horn,10);
 }
 m.body([[.44,.14,.14],[.63,.23,.19],[.86,.31,.24],[1.04,.32,.226],[1.17,.16,.14]],fur,14);
 // Fur tufts follow the chest, shoulder and cheek contours.
 for(let i=0;i<8;i++){const a=i*TAU/8;for(const [y,r] of [[.72,.22],[.96,.28],[1.075,.23]]){
  const p=[Math.cos(a)*r,y,Math.sin(a)*r*.78];m.tube([[...p,.044,.032],[p[0]*1.012,y-.08,p[2]*1.05,.048,.036],[p[0]*.94,y-.17,p[2]*.94,.008,.008]],i%2?light:fur,6);
 }}
 m.ball([0,1.305,.03],[.172,.202,.16],dark,12,6);
 m.ball([0,1.23,.169],[.114,.078,.10],light,10,5);
 m.ball([0,1.26,.255],[.056,.032,.031],DARK,8,4);
 for(const s of [-1,1]){
  m.ball([s*.07,1.36,.169],[.037,.028,.018],'#e2af55',8,4);
  m.ball([s*.07,1.36,.187],[.015,.02,.007],DARK,6,3);
  m.line([s*.029,1.386,.18],[s*.105,1.413,.155],.025,fur);
  m.tip([s*.067,1.21,.233],[s*.052,1.13,.236],.022,horn,6);
 }
 m.tube([[0,1.18,.215,.041,.018],[.02,1.10,.252,.035,.017],[.038,1.046,.273,.009,.009]],'#a4434e',8);
 m.body([[.74,.17,.17,0,-.31],[.82,.22,.205,0,-.34],[1.14,.26,.23,0,-.34]],'#95734e',12);
 for(const y of [.82,.96,1.12])m.body([[y,.263,.236,0,-.34],[y+.028,.263,.236,0,-.34]],'#624b37',12);
 for(let i=0;i<6;i++){const x=-.22+i*.087;m.ball([x,.60-Math.abs(x)*.25,.22],[.031,.024,.014],'#8a8e90',7,4)}
}
function nut(m,captain=false){
 const red=captain?'#4c455e':'#aa3543',gold=GOLD;
 for(const s of [-1,1]){
  m.box([s*.12,.10,.04],[.088,.10,.13],DARK);
  m.body([[.2,.081,.082,s*.12],[.62,.09,.09,s*.12]],WHITE,8);
  m.body([[.65,.069,.069,s*.33],[1.09,.072,.072,s*.28]],red,8);
  m.ball([s*.28,1.1,0],[.10,.053,.085],gold,9,4);
  m.ball([s*.33,.64,.025],[.064,.07,.059],WHITE,8,4);
 }
 m.body([[.60,.235,.166],[.68,.236,.166],[1.10,.215,.158],[1.15,.23,.16]],red,8);
 m.body([[.62,.24,.17],[.70,.242,.171]],gold,8);
 for(const y of [.77,.91,1.04])m.ball([0,y,.16],[.029,.029,.019],gold,8,4);
 m.body([[1.15,.15,.145],[1.4,.155,.145],[1.51,.147,.142]],SKIN,8);
 for(const s of [-1,1]){
  m.ball([s*.065,1.40,.139],[.034,.026,.017],WHITE,8,4);
  m.ball([s*.065,1.40,.155],[.016,.016,.006],DARK,6,3);
  m.line([s*.02,1.452,.148],[s*.101,1.459,.137],.014,DARK);
  m.tube([[0,1.30,.169,.034,.022],[s*.075,1.31,.166,.037,.025],[s*.132,1.34,.14,.009,.01]],WHITE,8);
 }
 m.ball([0,1.34,.157],[.035,.032,.04],SKIN,8,4);
 m.box([0,1.223,.155],[.109,.064,.033],DARK);
 m.box([0,1.255,.193],[.10,.018,.009],WHITE);
 m.box([0,1.178,.188],[.10,.013,.008],WHITE);
 m.body([[.99,.02,.03,0,.075],[1.085,.099,.075,0,.055],[1.17,.16,.145,0,-.016]],WHITE,10);
 m.body([[1.48,.174,.168],[1.51,.188,.18],[1.85,.18,.17],[1.94,.165,.16]],DARK,12);
 m.body([[1.49,.187,.18],[1.54,.189,.181]],gold,12);
 m.box([0,1.73,.172],[.048,.079,.009],gold);
 m.ball([0,1.966,0],[.06,.06,.06],red,8,4);
 if(captain){
  for(const a of [-1,1]){
   m.ball([a*.31,1.12,-.015],[.16,.084,.13],gold,10,5);
   for(let j=0;j<3;j++)m.tip([a*(.23+j*.045),1.08,-.095],[a*(.26+j*.045),.93,-.105],.025,gold,6);
  }
  m.tube([[0,1.9,-.08,.07,.07],[0,2.12,-.12,.08,.08],[.07,2.24,-.23,.008,.008]],'#a93d49',10);
  m.line([-.18,.72,-.15],[.18,1.12,-.15],.055,'#a93d49',8);
 }
}
export const ENEMY_MODELS=Object.freeze([...Object.keys(palettes),'snow','santa','krampus','nut','iceguard','nutcaptain']);
export function buildEnemyMesh(type,detail=1){
 const m=new Mesh(detail===.65?.65:1);
 if(Object.hasOwn(palettes,type))gnome(m,type);
 else if(type==='snow')snow(m);else if(type==='santa')santa(m);else if(type==='krampus')krampus(m);else if(type==='nut')nut(m);else if(type==='iceguard')snow(m,true);else if(type==='nutcaptain')nut(m,true);else throw new Error('Unknown enemy: '+type);
 return m.data();
}
