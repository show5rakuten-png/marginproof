'use strict';
// Local release regression. Synthetic counts only. No browser tracing or saved user data.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--disable-gpu']});
 try{
  const ctx=await b.newContext({acceptDownloads:true});
  const p=await ctx.newPage(),events=[],net=[];
  p.on('console',m=>events.push(m.text()));p.on('pageerror',e=>events.push(e.message));
  await ctx.route(/^https?:/,route=>{net.push(route.request().url());return route.abort()});
  const url=pathToFileURL(path.join(__dirname,'index.html')).href;
  await p.goto(url);
  const click=id=>p.click('#'+id);
  const download=async id=>{const w=p.waitForEvent('download');await click(id);const d=await w;return fs.readFileSync(await d.path(),'utf8')};
  const evidence=await p.innerText('#finding');
  assert.match(evidence,/at least 9/);assert.match(evidence,/caps Arts at 9/);
  const raw='Group,One,Two,Total\nMarkerRow,?,734567,1358024\nBeta,345678,456789,802467\nTotal,969135,1191356,2160491';
  await click('import');await p.fill('#prior','');await p.fill('#source',raw.replace('734567','=734567'));await click('load');
  assert.match(await p.innerText('#error'),/Indeterminate/);
  await p.fill('#source',raw);await click('load');
  assert.match(await p.innerText('#finding'),/623457/);
  await click('fix');await click('toggle');await p.locator('#slide').fill('623457');
  assert.equal(await p.innerText('.picked'),'623457');
  await click('export');const csv=await download('save');
  assert.equal(csv,'Group,One,Two,Total\r\nMarkerRow,?,?,1358024\r\nBeta,?,?,802467\r\nTotal,969135,1191356,2160491\r\n');
  await p.locator('#report summary').click();const json=await download('json');
  assert(!json.includes('MarkerRow'));assert.equal(JSON.parse(json).publicationSafety,'INDETERMINATE');
  for(const marker of ['623457','734567','345678','456789'])assert(![csv,json,...events,...net].some(v=>v.includes(marker)));
  await click('forget');assert(!await p.locator('body').innerText().then(s=>s.includes('MarkerRow')));
  assert.equal(p.url(),url);
  assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
  assert.equal(events.length,0);assert.equal(net.length,0);
  console.log('PASS synthetic export markers, invalid input, zero console/page events, zero HTTP(S) attempts, unchanged URL, empty web storage');
 }finally{await b.close()}
})().catch(()=>{console.error('Privacy regression failed. Inspect locally without publishing data.');process.exitCode=1});

