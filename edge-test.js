'use strict';
const M=require('./engine'),assert=require('node:assert/strict'),fs=require('node:fs');
const f=name=>fs.readFileSync(__dirname+'/'+name+'.csv','utf8');
const d=f('draft'),p=f('prior'),q=f('narrow'),t=M.parse(d,p),u=M.parse(d,q);
assert.deepEqual(M.range(M.alone(t,false),0),[0,22]);
assert.deepEqual(M.range(M.alone(t,true),0),[0,9]);
assert.deepEqual(M.range(t,0),[9,9]);assert.deepEqual(M.range(u,0),[8,9]);
assert(M.audit(u,2).every(b=>b.ok));assert(M.audit(u,3).every(b=>!b.ok));
for(const [a,b] of [['0..9','9..0'],['0..9','1.5..9'],['0..9','-1..9'],['0..9','0..8'],['10..13','11..12'],['North','Other'],['160','161'],['?,40','19,40'],['0..9','0...9']])assert.throws(()=>M.parse(d,p.replace(a,b)));
const zero='G,A,B,Total\nX,?,?,4\nY,?,?,5\nTotal,3,6,9',z=M.parse(zero,zero.replace('?,?,4','0,?,4'));
assert.deepEqual(M.range(z,0),[0,0]);assert.deepEqual(M.range(z,3),[2,2]);assert.equal(M.repair(z,2).extra,null);
assert.throws(()=>M.witness(t,0,9.1));assert.throws(()=>M.witness(t,0,10));
const spaced='\uFEFF'+d.replace('North','"北, ""A"""').replace(/\r?\n/g,'\r');
assert.equal(M.parse(M.csv(M.parse(spaced))).R[0],'北, "A"');
for(const name of ['"=1+1"','"  @SUM"','"a;b"','"a\nb"','"a\u202eb"','"a\tb"','"a"tail','"unclosed','\u0000','East','Total'])assert.throws(()=>M.parse(d.replace('North',name)));
for(const value of ['+18','18.0','18e0','１８','-18','NaN','','1000000000','18,1'])assert.throws(()=>M.parse(d.replace('18',value)));
assert.throws(()=>M.parse(d+' '.repeat(32001)));
const fixed=M.mask(t,M.repair(t,3).extra);
assert.deepEqual(M.repair(t,3).extra,[2,5]);
assert.deepEqual(M.range(fixed,0),[0,9]);
assert.deepEqual(M.audit(M.parse(M.csv(fixed),p),3),M.audit(fixed,3));
assert.deepEqual(M.report(t,fixed,3).after,{hidden:6,exact:0,narrow:0,meetingGoal:6});
// A large marker is initially visible and must disappear when additionally masked.
// The inferred original target is a second unique marker. No private fields may serialize.
const raw='Group,One,Two,Total\nALPHA_PRIVATE_LABEL,?,734567,1358024\nBeta,345678,456789,802467\nTotal,969135,1191356,2160491';
const a=M.parse(raw),b=M.mask(a,M.repair(a,3).extra);
assert.equal(a.x[0],623457);
const csv=M.csv(b),report=JSON.stringify(M.report(a,b,3));
assert.equal(csv,'Group,One,Two,Total\r\nALPHA_PRIVATE_LABEL,?,?,1358024\r\nBeta,?,?,802467\r\nTotal,969135,1191356,2160491\r\n');
for(const marker of ['623457','734567','345678','456789'])assert(!csv.includes(marker)&&!report.includes(marker));
assert(!report.includes('ALPHA_PRIVATE_LABEL'));
assert.deepEqual(Object.keys(JSON.parse(report)),['model','scope','priorIncluded','minimumPossibilities','before','after','extraMasks','publicationSafety','review']);
assert.equal(M.report(a,b,3).publicationSafety,'INDETERMINATE');
for(const endpoint of M.range(b,0)){
 const alt={...b,x:M.witness(b,0,endpoint)};
 assert.equal(M.csv(alt),csv);assert.equal(JSON.stringify(M.report(a,alt,3)),report);
}
console.log('PASS bounds, structural zero, integer rules, inconsistent inputs, special CSV, narrow risk, repaired reimport, redaction markers and witness invariance');

