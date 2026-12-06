const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),cp=require('child_process');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--disable-gpu']});
try{
const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'marginproof-'));
const file=f=>path.join(__dirname,f);
const ctx=await browser.newContext({viewport:{width:1360,height:980},offline:true,acceptDownloads:true});
const p=await ctx.newPage(),errors=[],network=[];
p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
await p.goto(pathToFileURL(file('index.html')).href);
const click=id=>p.click('#'+id),txt=id=>p.innerText('#'+id);
async function snap(){
  await p.evaluate(()=>window.scrollTo(0,0));
  await p.screenshot();
}
await p.selectOption('#sample','0');assert.match(await txt('finding'),/28 − 12 − 8 − 6 = 2/);await snap('01-disclosure',true);
await click('fix');assert.match(await txt('changes'),/3 more/);await snap('02-repair',true);
await click('toggle');
for(let i=0;i<=14;i++){
  await p.locator('#slide').fill(String(i));assert.equal(await txt('val'),String(i));
  await snap('world'+i);
}
await snap('03-witness',true);
await click('export');await snap('export');
const waiting=p.waitForEvent('download');await click('save');await (await waiting).saveAs(path.join(dir,'export.csv'));
const csv=fs.readFileSync(path.join(dir,'export.csv'),'utf8');
assert.match(csv,/North,\?,\?,9,7,32/);assert.equal(csv.split('?').length,5);
let log=[];
for(const [f,code] of [[file('school.csv'),1],[path.join(dir,'export.csv'),0],[file('page.html'),2]]){
  const r=cp.spawnSync(process.execPath,[file('check.js'),f],{encoding:'utf8'});
  assert.equal(r.status,code);log.push([f,code,r.stdout.trim()]);
}
assert.equal(csv,fs.readFileSync(file('revised.csv'),'utf8').replace(/\r?\n/g,'\r\n'));
await click('undo');await p.selectOption('#sample','1');assert.match(await txt('finding'),/= 9/);await snap('04-linked',true);
await click('fix');assert.match(await txt('changes'),/1 more/);await snap('linkedfix');
await click('import');await p.fill('#source','invalid');await click('load');assert.ok(await txt('error'));
await p.setInputFiles('#file',path.join(dir,'export.csv'));await p.waitForFunction(()=>document.querySelector('#source').value.includes('North,?,?,'));
await click('load');assert.match(await txt('finding'),/Range goal met/i);await snap('loaded');
await click('import');await p.fill('#source',csv.replace('North','<img src=x>'));await click('load');assert.equal(await p.locator('img').count(),0);
await click('import');await p.fill('#source','G,A,B,Total\nX,?,?,0\nY,?,?,0\nTotal,0,0,0');await click('load');await click('fix');assert.match(await txt('finding'),/No fix/);assert.equal(await p.locator('#export').count(),0);
await click('forget');await p.selectOption('#goal','5');await click('fix');await click('toggle');await p.locator('#slide').press('End');assert.equal(await txt('val'),'14');
await click('guide');await p.keyboard.press('Escape');await p.selectOption('#goal','3');
for(const width of [320,390,768,1024,1360]){
  await p.setViewportSize({width,height:900});await click('reset');
  for(const action of ['reset','fix','toggle']){
    await click(action);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);
    if(width===390&&action==='toggle'){
      await p.locator('#mini').fill('9');
      assert.equal(await txt('val'),'9');
      assert.equal(await p.innerText('.picked'),'9');
    }
  }
}
assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
fs.unlinkSync(path.join(dir,'export.csv'));fs.rmdirSync(dir);
console.log('PASS Chrome',browser.version(),'offline, 5 widths, 15 slider positions, CSV download/reimport, invalid input, HTML escaping, no-fix state, keyboard, CLI 1/0/2, no HTTP requests or page errors');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
