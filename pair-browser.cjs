'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),M=require('./engine');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--disable-gpu']});
 try{
 const ctx=await browser.newContext({viewport:{width:1360,height:1050},offline:true,acceptDownloads:true});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('network')});
 await p.goto(require('node:url').pathToFileURL(path.join(__dirname,'index.html')).href);
 const txt=id=>p.innerText('#'+id),click=id=>p.click('#'+id);
 const read=f=>fs.readFileSync(path.join(__dirname,f+'.csv'),'utf8');
 const snap=async name=>{if(process.env.MP_CAPTURE){await p.mouse.move(0,0);await p.screenshot({path:path.join(process.env.MP_CAPTURE,name+'.png')})}};
 const download=async id=>{const wait=p.waitForEvent('download');await click(id);return fs.readFileSync(await (await wait).path(),'utf8')};
 assert.match(await txt('finding'),/Indeterminate/);await snap('pair');
 await p.selectOption('#sample','4');assert.match(await txt('finding'),/Too narrow/);await snap('narrow');
 await p.selectOption('#sample','3');await click('fix');await snap('repair');
 assert.match(await txt('changes'),/2 more/);await click('toggle');
 for(let i=0;i<=9;i++){await p.locator('#slide').fill(String(i));await snap('world'+i)}
 await click('export');await snap('export');const csv=await download('save');
 const t=M.parse(read('draft'),read('prior')),u=M.mask(t,[2,5]);
 assert.equal(csv,M.csv(u));assert.deepEqual(M.audit(M.parse(csv,read('prior')),3),M.audit(u,3));
 await p.locator('#report summary').click();await p.locator('#report').scrollIntoViewIfNeeded();await snap('report');
 const report=JSON.parse(await download('json'));assert.deepEqual(report,M.report(t,u,3));
 await click('import');await p.fill('#prior',read('prior').replace('0..9','0..8'));await click('load');assert.match(await txt('error'),/Indeterminate/);
 await p.fill('#prior',read('narrow'));await click('load');assert.match(await txt('finding'),/Too narrow/);
 await click('forget');await p.selectOption('#sample','3');
 for(const width of [320,390,768,1024,1360]){
  await p.setViewportSize({width,height:960});await click('reset');
  for(const id of ['reset','fix','toggle']){await click(id);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)}
 }
 assert.deepEqual(errors,[]);console.log('PASS paired examples, narrow risk, CSV and JSON downloads, prior rejection/import, 10 witnesses, 5 widths, offline Chrome '+browser.version());
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
