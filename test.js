'use strict';
const M=require('./engine'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/'+f+'.csv','utf8');
const s=M.parse(read('school')),l=M.parse(read('linked'));
assert.deepEqual(M.range(s,0),[2,2]);
assert.deepEqual(M.repair(s,3).extra,[1,4,5]);
const fixed=M.mask(s,[1,4,5]);
assert.deepEqual(M.range(fixed,0),[0,14]);
assert.equal(M.csv(fixed).split('?').length,5);
assert.deepEqual(M.parse(M.csv(fixed)).a,fixed.a);
assert.deepEqual(M.audit(l,3).filter(x=>!x.ok).map(x=>x.k),[2]);
assert.deepEqual(M.range(l,2),[9,9]);assert.deepEqual(M.repair(l,3).extra,[3]);
assert.throws(()=>M.witness(fixed,0,15));
const z=M.parse('G,A,B,Total\nX,?,?,0\nY,?,?,0\nTotal,0,0,0');
assert.equal(M.repair(z,2).extra,null);
assert.equal(M.explain(z,0),null);
const quoted=M.parse('\uFEFF'+read('school').replace('North','"北, ""A"""'));
assert.deepEqual(M.parse(M.csv(quoted)).R,quoted.R);
for(const [a,b] of [['141','140'],['North','=NOW()'],['West','North'],['North','＠SUM'],['?','2'],['?',''],['12','-1'],['12','1.2'],['Travel','"Travel'],['Total','Sum'],['North','<\u0000>'],['32','1000000000'],['14,9','14'],['12','13']])assert.throws(()=>M.parse(read('school').replace(a,b)));
assert.throws(()=>M.audit(s,1));
// Equal residual sums, no local overshoot, but no routing between disconnected components.
assert.throws(()=>M.parse('G,A,B,Total\nX,?,0,1\nY,0,?,2\nTotal,2,1,3'));
const large=M.parse('G,A,B,Total\nX,?,?,400000000\nY,?,?,400000000\nTotal,400000000,400000000,800000000');
assert.deepEqual(M.range(large,0),[0,400000000]);
// Independent oracle: recursively enumerate integer allocations subject to remaining margins.
// No flow calls, no singleton pruning and no assumption that attainable values form an interval.
function enumerate(t){
  const r=t.rt.slice(),c=t.ct.slice(),a=[],out=[];
  function rec(k){
    if(k===t.a.length){if([...r,...c].every(x=>!x))out.push(a.slice());return}
    const i=Math.floor(k/t.n),j=k%t.n,max=Math.min(r[i],c[j]);
    for(let v=t.a[k]??0;v<=Math.min(max,t.a[k]??max);v++){
      r[i]-=v;c[j]-=v;a[k]=v;
      if((j<t.n-1||!r[i])&&(i<t.m-1||!c[j]))rec(k+1);
      r[i]+=v;c[j]+=v;
    }
  }
  rec(0);return out;
}
let cases=0,bounds=0,witnesses=0,repairs=0;
function verify(input,plan){
  const t=M.parse(input),worlds=enumerate(t);cases++;
  for(const h of M.hidden(t)){
    const possible=[...new Set(worlds.map(w=>w[h]))].sort((a,b)=>a-b);
    const [lo,hi]=M.range(t,h);bounds++;
    assert.deepEqual([lo,hi],[possible[0],possible.at(-1)]);
    assert.equal(hi-lo+1,possible.length);
    for(const v of possible){
      const w=M.witness(t,h,v);assert.equal(w[h],v);
      assert(worlds.some(u=>u.every((x,i)=>x===w[i])));witnesses++;
    }
    if(lo===hi){const terms=M.explain(t,h);if(terms)assert.equal(terms.reduce((s,[a,b])=>s+a*b,0),lo)}
  }
  if(!plan)return;
  const goal=cases%2+2,visible=t.a.flatMap((v,i)=>v===null?[]:[i]);
  let min=Infinity;
  for(let mask=0;mask<2**visible.length;mask++){
    const extra=visible.filter((_,i)=>mask>>i&1);if(extra.length>3)continue;
    const u=M.mask(t,extra),ws=enumerate(u);
    if(M.hidden(u).every(h=>new Set(ws.map(w=>w[h])).size>=goal))min=Math.min(min,extra.length);
  }
  const result=M.repair(t,goal).extra;assert.equal(result?.length??Infinity,min);
  if(result)assert(M.audit(M.parse(M.csv(M.mask(t,result))),goal).every(b=>b.ok));
  repairs++;
}
function fixture(m,n,x,mask){
  const sum=a=>a.reduce((s,v)=>s+v,0);
  return M.csv({m,n,title:'G',R:Array.from({length:m},(_,i)=>'R'+i),C:Array.from({length:n},(_,i)=>'C'+i),
    a:x.map((v,i)=>mask>>i&1?null:v),rt:Array.from({length:m},(_,i)=>sum(x.slice(i*n,(i+1)*n))),
    ct:Array.from({length:n},(_,j)=>sum(x.filter((_,i)=>i%n===j)))});
}
for(let v=0;v<81;v++)for(let mask=1;mask<16;mask++)
  verify(fixture(2,2,[0,1,2,3].map(i=>Math.floor(v/3**i)%3),mask),true);
let seed=721;
function rand(n){seed=(1664525*seed+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
for(let i=0;i<420;i++){
  const m=2+rand(2),n=2+rand(2);
  verify(fixture(m,n,Array.from({length:m*n},()=>rand(4)),1+rand(2**(m*n)-1)),i<150);
}
console.log('PASS independent enumeration', {cases,bounds,witnesses,repairs});
