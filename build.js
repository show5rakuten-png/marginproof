const fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8').replaceAll('\r\n','\n');
const samples=['school','linked','draft','prior','narrow'].map(f=>read(f+'.csv'));
const page=read('page.html').replace('/*STYLE*/',()=>read('style.css')).replace('/*CODE*/',()=>read('engine.js')+'\nconst samples='+JSON.stringify(samples)+';\n'+read('ui.js'));
const script=page.split('<script>')[1].split('</script>')[0];
const hash=require('node:crypto').createHash('sha256').update(script).digest('base64');
fs.writeFileSync(__dirname+'/index.html',page.replace('SCRIPT_HASH',hash));

