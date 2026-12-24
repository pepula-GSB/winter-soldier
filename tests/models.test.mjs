import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ENEMY_MODELS,buildEnemyMesh} from '../src/models.mjs';

test('all thirteen enemies have finite, indexed, correctly grounded meshes and a mobile LOD',()=>{
 assert.equal(ENEMY_MODELS.length,13);
 const signatures=new Set();
 for(const kind of ENEMY_MODELS){
  const high=buildEnemyMesh(kind),low=buildEnemyMesh(kind,.65);
  for(const mesh of [high,low]){
   const {positions:p,colors:c,indices:ix}=mesh,verts=p.length/3;
   assert.equal(c.length,p.length,kind);assert.ok(p.every(Number.isFinite),kind);
   assert.ok(c.every(v=>Number.isFinite(v)&&v>=0&&v<=1),kind);
   assert.ok(ix.every(i=>Number.isInteger(i)&&i>=0&&i<verts),kind);
   assert.ok(ix.length/3<3000,kind);
   const ys=p.filter((_,i)=>i%3===1);
   assert.ok(Math.min(...ys)>=-.005&&Math.min(...ys)<.03,kind);
   assert.ok(Math.max(...ys)>1&&Math.max(...ys)<2.5,kind);
   // Signed volume also catches accidental reversed faces in the aggregate.
   let volume=0;
   for(let i=0;i<ix.length;i+=3){
    const a=ix[i]*3,b=ix[i+1]*3,d=ix[i+2]*3;
    const u=[p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],
          v=[p[d]-p[a],p[d+1]-p[a+1],p[d+2]-p[a+2]],
          n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    assert.ok(Math.hypot(...n)>1e-10,kind+' non-degenerate triangles');
    volume+=p[a]*n[0]+p[a+1]*n[1]+p[a+2]*n[2];
   }
   assert.ok(volume>0,kind+' outward winding');
  }
  assert.ok(low.indices.length<high.indices.length*.8,kind+' LOD budget');
  signatures.add(JSON.stringify(high.colors)+JSON.stringify(high.positions));
 }
 assert.equal(signatures.size,13);
});
test('soldier GLB contains the eight independent uniforms, hats, three guns and leg pivots',()=>{
 const b=readFileSync(new URL('../assets/soldier.glb',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);
 assert.equal(b.readUInt32LE(8),b.length);
 const size=b.readUInt32LE(12);const g=JSON.parse(b.toString('utf8',20,20+size));
 assert.ok(b.length<2132964,'smaller than the previous GLB');
 const names=g.nodes.map(n=>n.name);
 for(const [prefix,list] of Object.entries({
  uni:['mantel','feldbluse','winter','tropen','panzer','tarn','parka','sumpf'],
  hat:['stahlhelm','feldmuetze','m43','schirm','pelz','winterhelm','wool','schiff'],
  gun:['kar','mp40','stg']
 }))for(const k of list)assert.ok(names.includes(prefix+'_'+k),k);
 assert.ok(g.nodes.filter(n=>/^leg[LR]$/.test(n.name)).length>=18);
 assert.ok(names.includes('shin'));assert.equal(g.images.length,2);
 for(const material of ['pea','sumpf'])assert.ok(g.materials.find(m=>m.name===material).pbrMetallicRoughness.baseColorTexture);
 for(const mesh of g.meshes)for(const prim of mesh.primitives){
  assert.ok(Number.isInteger(prim.indices));
  const indices=g.accessors[prim.indices],positions=g.accessors[prim.attributes.POSITION],normals=g.accessors[prim.attributes.NORMAL];
  assert.ok(indices.max[0]<positions.count);assert.equal(positions.count,normals.count);
 }
});

test('both Stahlhelm shells have a high front visor and low rear neck skirt',()=>{
 const b=readFileSync(new URL('../assets/soldier.glb',import.meta.url));
 const size=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+size)),bin=28+size;
 const bounds=[];
 for(const [hat,mat] of [['stahlhelm','helmet'],['winterhelm','whelm']]){
  const node=g.nodes.find(n=>n.name==='hat_'+hat);
  const prim=g.meshes[node.mesh].primitives.find(p=>g.materials[p.material].name===mat);
  const a=g.accessors[prim.attributes.POSITION],v=g.bufferViews[a.bufferView];
  const xyz=Array.from({length:a.count},(_,i)=>[0,4,8].map(j=>b.readFloatLE(bin+v.byteOffset+(a.byteOffset||0)+i*12+j)));
  assert.ok(xyz.every(p=>p.every(Number.isFinite)));
  const front=xyz.filter(p=>p[2]>.16),rear=xyz.filter(p=>p[2]<-.15);
  assert.ok(front.length>12&&rear.length>12);
  assert.ok(Math.min(...front.map(p=>p[1]))-Math.min(...rear.map(p=>p[1]))>.055,'rear skirt visibly deeper than visor');
  assert.ok(Math.max(...xyz.map(p=>p[1]))>1.82,'raised crown');
  bounds.push(xyz);
 }
 assert.deepEqual(bounds[0],bounds[1],'whitewashed version shares the steel shell geometry');
});
