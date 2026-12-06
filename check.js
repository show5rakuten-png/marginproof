'use strict';
const fs=require('node:fs'),M=require('./engine.js');
try{
  const [file,g='3',prior,...rest]=process.argv.slice(2);
  if(!file||rest.length)throw Error('usage');
  const read=f=>{const data=fs.readFileSync(f);if(data.length>128000)throw Error('size');return new TextDecoder('utf-8',{fatal:true}).decode(data)};
  const evidence=prior===undefined?'':read(prior);
  if(prior!==undefined&&!evidence.trim())throw Error('empty prior');
  const t=M.parse(read(file),evidence),goal=Number(g);
  const r=M.report(t,t,goal);
  console.log(JSON.stringify(r));
  process.exitCode=r.before.exact+r.before.narrow?1:0;
}catch{console.error('INDETERMINATE. Check inputs. Usage: node check.js draft.csv [goal] [same-population-prior.csv]');process.exitCode=2}
