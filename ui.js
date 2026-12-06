'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let original,t,findings,k,proposal=null,show=false,imported=null;
const goal=()=>Number($('goal').value);
const label=i=>esc(t.R[Math.floor(i/t.n)])+' / '+esc(t.C[i%t.n]);
const pass=()=>findings.every(b=>b.ok);
const selected=()=>findings.find(b=>b.k===k);
const fixed=()=>Boolean(proposal?.extra?.length);
const announce=s=>$('status').textContent=s;
for(let i=2;i<=10;i++)$('goal').add(new Option(String(i),String(i)));
$('goal').value='3';
function reset(){
  const id=Number($('sample').value);
  original=id===2?imported:id>=3?MP.parse(samples[2],samples[id]):MP.parse(samples[id]);
  t=original;proposal=null;show=false;calculate();
}
function calculate(prefer){
  findings=MP.audit(t,goal());
  k=prefer??(findings.find(b=>!b.ok)||findings[0]).k;
  render();announce($('finding').innerText);
}
function choose(i){
  k=i;show=show&&selected().hi>selected().lo;render();
}
function grid(value){
  const y=show?MP.witness(t,k,value):t.a;
  if(show){
    const sums=(a)=>a.reduce((s,v)=>s+v,0);
    if(y[k]!==value||y.some((v,i)=>!Number.isSafeInteger(v)||v<t.bounds[i][0]||v>t.bounds[i][1]||(t.a[i]!==null&&v!==t.a[i]))||
      t.rt.some((v,i)=>sums(y.slice(i*t.n,(i+1)*t.n))!==v)||t.ct.some((v,j)=>sums(y.filter((_,i)=>i%t.n===j))!==v))
      throw Error('Completion failed the independent totals check.');
  }
  const trace=!show&&selected().hi===selected().lo?MP.explain(t,k)||[]:[];
  const used=(kind,i)=>trace.some(x=>x[3]===kind&&x[4]===i)?' class="used"':'';
  const heads=[t.title,...t.C,'Total'].map(x=>'<th scope="col">'+esc(x)+'</th>').join('');
  let rows='';
  for(let i=0;i<t.m;i++){
    let cells='';
    for(let j=0;j<t.n;j++){
      const h=i*t.n+j,b=findings.find(x=>x.k===h);
      const button=b?'<button data-cell="'+h+'" aria-pressed="'+(k===h)+'" aria-label="'+label(h)+', '+(show?'example '+y[h]:'hidden')+', '+(b.ok?'meets goal':'below goal')+'" class="'+(b.ok?'good':'bad')+(k===h?' picked':'')+'">'+(y[h]??'?')+'</button>':y[h];
      cells+='<td'+used('cell',h)+'>'+button+'</td>';
    }
    rows+='<tr><th scope="row">'+esc(t.R[i])+'</th>'+cells+'<td'+used('row',i)+'>'+t.rt[i]+'</td></tr>';
  }
  $('grid').innerHTML='<thead><tr>'+heads+'</tr></thead><tbody>'+rows+'</tbody><tfoot><tr><th scope="row">Total</th>'+[...t.ct,t.rt.reduce((a,b)=>a+b,0)].map((v,j)=>'<th'+used('col',j)+'>'+v+'</th>').join('')+'</tr></tfoot>';
}
function equation(){
  const terms=MP.explain(t,k);
  if(!terms)return '<p>Every feasible allocation forces this count. Even the smallest and largest possible values coincide under the entered constraints.</p>';
  const formula=terms.map(([s,v],i)=>(s>0?(i?' + ':''):' − ')+v).join('');
  const simple=terms.filter(x=>x[0]>0).length===1;
  if(!simple){
    const lines=terms.filter(x=>x[3]!=='cell').map(([sign,total,name,kind,i])=>{
      const known=t.a.filter((v,h)=>v!==null&&(kind==='row'?Math.floor(h/t.n):h%t.n)===i);
      const rem=known.reduce((v,a)=>v-a,total);
      return {sign,rem,detail:esc(name)+' &minus; visible = '+rem};
    });
    const side=s=>'('+lines.filter(x=>x.sign===s).map(x=>x.rem).join(' + ')+')';
    return '<p>Subtract visible counts from each total. Combine the remaining sums so the other hidden cells cancel.</p><div class="math">'+side(1)+' − '+side(-1)+' = '+selected().lo+'<small>'+lines.map(x=>x.detail).join('<br>')+'</small></div><details><summary>Full subtraction</summary>'+formula+' = '+selected().lo+'</details>';
  }
  return '<p>Subtract the visible counts from the '+esc(terms[0][2])+'. Only one value fits.</p><div class="math">'+formula+' = '+selected().lo+'</div>';
}
function render(){
  const b=selected(),ok=pass(),count=b.hi-b.lo+1,failed=findings.filter(x=>!x.ok).length;
  const sample=$('sample').value,kind=sample==='2'?'Imported counts':t.prior?'Students by program':'School support grants';
  $('stage').textContent=show?'POSSIBLE COMPLETION':fixed()?'REVISED DRAFT':'RELEASE PREVIEW';
  $('tableTitle').textContent=kind;
  $('tag').textContent=sample==='2'?'Local CSV':'Synthetic data';
  $('hint').textContent=show?'Shown for inspection only. Move the slider to change the highlighted counts.':sample==='1'&&!fixed()?'Every row and column hides at least two counts. One count still leaks.':'A question mark replaces a count in the draft. Select one to inspect it.';
  $('legend').innerHTML=show?'<span class="proof">✓ All totals and visible counts match</span><span>Colored numbers are hypothetical.</span>':'<span><b class="bad">?</b> Below goal</span><span><b class="good">?</b> Meets goal</span><span>'+findings.length+' of '+t.a.length+' counts hidden</span>'+(b.lo===b.hi&&MP.explain(t,k)?'<span><b class="used">123</b> Used in calculation</span>':'');
  $('changes').innerHTML=fixed()?'<strong>Minimum change · '+proposal.extra.length+' more hidden</strong><br>'+proposal.extra.map(label).join(' &nbsp;·&nbsp; ')+'<br><span class="sub">'+proposal.tried+' candidate sets checked. All totals retained.</span>':'';
  $('forget').hidden=imported===null;
  $('finding').parentElement.classList.toggle('pass',ok);
  const flag=ok?'Range goal met · model only':failed+' of '+findings.length+' below goal';
  const fmt=([l,h])=>l===h?String(l):l+'–'+h;
  const metric=fmt([b.lo,b.hi]);
  const compare=t.prior?'<div class="compare"><div>Draft alone<b>'+fmt(MP.range(MP.alone(t,false),k))+'</b></div><div>Prior alone<b>'+fmt(MP.range(MP.alone(t,true),k))+'</b></div><div>Together<b>'+metric+'</b></div></div>':'';
  const samplePair=sample==='3'||sample==='4';
  $('evidence').innerHTML=t.prior?'<div class="prior"><strong>Earlier public evidence</strong><br>'+t.bounds.flatMap(([l,h],i)=>l===0&&h===999999999?[]:[label(i)+' &nbsp; <b>'+fmt([l,h])+'</b>']).join(' &nbsp; · &nbsp; ')+(samplePair?'<p class="small">Fictional enrollment counts. The under-ten denominator rule comes from DC OSSE policy, p. 2. The Music interval is invented. This exercise covers only selected rules.</p>':'')+'</div>':'<p class="small">Draft only. No earlier evidence supplied.</p>';
  const report=MP.report(original,t,goal());
  $('summary').innerHTML='<p>Publication safety is indeterminate. '+(t.prior?'One aligned evidence table included.':'Draft alone.')+' Minimum possibilities per cell = '+goal()+'.</p><table><thead><tr><th>Stage</th><th>Exact</th><th>Narrow</th><th>Meet goal</th></tr></thead><tbody>'+['before','after'].map(s=>'<tr><th>'+s+'</th><td>'+report[s].exact+'</td><td>'+report[s].narrow+'</td><td>'+report[s].meetingGoal+'</td></tr>').join('')+'</tbody></table><p>'+report.extraMasks+' extra masks. After reflects the current preview.</p>';
  let html='<span class="flag '+(ok?'good':'bad')+'">'+flag+'</span><h2>'+label(k)+'</h2>'+(compare||'<div class="metric">'+metric+'</div>')+'<div class="sub">'+(count===1?'Exact count recoverable':count.toLocaleString('en-US')+' possible whole counts')+'</div>';
  if(count===1)html+=samplePair&&k===0&&!fixed()?'<p>North has 40 students. Sport accounts for 18, leaving 22. Music is at most 13, so Arts must be at least 9. The earlier release caps Arts at 9.</p><div class="math">40 − 18 − 13 = 9</div>':equation();
  else if(show)html+='<div class="line"><label for="slide">Try a possible count</label><output id="val" for="slide">'+b.lo+'</output></div><input id="slide" type="range" min="'+b.lo+'" max="'+b.hi+'" value="'+b.lo+'"><div class="line"><span>'+b.lo+'</span><span>'+b.hi+'</span></div><p class="small">Each position gives a table consistent with the same public numbers.</p>';
  else html+='<p>Every integer in this range fits the visible counts and totals. Compare possible tables to see why.</p>';
  if(!b.ok&&count>1)html+='<p class="risk">Too narrow. More than one count fits, but fewer than '+goal()+' do.</p>';
  if(ok)html+='<div class="proof">'+(findings.length===1?'The hidden cell has':'All '+findings.length+' hidden cells have')+' at least '+goal()+' possibilities.</div>';
  else if(proposal?.extra===null)html+='<p>No fix with up to three extra masks ('+proposal.tried+' sets checked). Combine categories or withhold more data, then retest.</p>';
  else html+='<p class="small">Search up to three extra masks. Each hidden cell needs at least '+goal()+' possible values.</p>';
  $('finding').innerHTML=html+'<div class="unknown">Publication safety · Indeterminate</div>';
  const action=(id,title,primary=false)=>'<button id="'+id+'" class="'+(primary?'primary':'')+'">'+title+'</button>';
  $('actions').innerHTML=(!ok&&proposal===null?action('fix','Find smallest fix →',true):'')+
    (count>1?action('toggle',show?'Back to masked table':'Explore possible tables →',ok&&!show):'')+
    (ok?action('export','Review masked CSV',show):'')+(fixed()?action('undo','Undo fix'):'');
  $('list').innerHTML=findings.map(x=>'<button data-cell="'+x.k+'" class="'+(x.ok?'good':'bad')+'">'+label(x.k)+' · '+x.lo+'–'+x.hi+(x.ok?' ✓':' · below goal')+'</button>').join('');
  grid(b.lo);
  $('compact').innerHTML=show?'<label for="mini">'+label(k)+' · example <output id="mv" for="mini">'+b.lo+'</output></label><input type="range" id="mini" min="'+b.lo+'" max="'+b.hi+'" value="'+b.lo+'">':'';
  if(show)for(const id of ['slide','mini'])$(id).oninput=e=>{
    const v=Number(e.target.value);$('slide').value=$('mini').value=v;$('val').value=$('mv').value=v;grid(v)
  };
}
$('forget').onclick=()=>{imported=null;$('source').value='';$('prior').value='';$('file').value='';$('preview').textContent='';$('sample').querySelector('[value="2"]').disabled=true;$('sample').value='0';reset()};
$('sample').onchange=reset;$('goal').onchange=reset;$('reset').onclick=reset;
$('guide').onclick=()=>$('help').showModal();
$('import').onclick=()=>{$('source').value=MP.csv(original);
  $('prior').value=original===imported?imported.priorText||'':(original.prior?samples[Number($('sample').value)]:'');$('file').value='';$('error').textContent='';$('loader').showModal()};
$('file').onchange=async()=>{
  const f=$('file').files[0];if(!f)return;$('prior').value='';$('error').textContent='Prior evidence cleared for the new file. Paste matching evidence below if needed.';
  $('source').value='';$('load').disabled=true;
  try{if(f.size>128000)throw Error();const s=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());if(s.length>32000)throw Error();$('source').value=s}
  catch{$('error').textContent='Choose a UTF-8 file up to 32,000 characters.'}
  finally{$('load').disabled=false}
};
$('load').onclick=()=>{
  try{imported=MP.parse($('source').value,$('prior').value);imported.priorText=$('prior').value;$('sample').querySelector('[value="2"]').disabled=false;$('sample').value='2';$('loader').close();reset()}
  catch(e){$('error').textContent='Indeterminate. '+e.message+' The previous table remains unchanged.'}
};
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.cell!==undefined){choose(Number(btn.dataset.cell));document.querySelector('.picked').focus();return}
  switch(btn.id){
    case 'json':{
      const body=JSON.stringify(MP.report(original,t,goal()),null,2);
      const url=URL.createObjectURL(new Blob([body],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='internal-summary.json';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);break;
    }
    case 'fix':{
      proposal=MP.repair(t,goal());show=false;
      if(fixed())t=MP.mask(t,proposal.extra);
      calculate(k);($('toggle')||$('reset')).focus({preventScroll:true});break;
    }
    case 'toggle':show=!show;render();if(show&&$('mini').offsetWidth)$('mini').focus();else ($('slide')||$('toggle')).focus({preventScroll:true});break;
    case 'undo':reset();$('fix')?.focus({preventScroll:true});break;
    case 'export':$('preview').textContent=MP.csv(t);$('review').showModal();break;
    case 'save':{
      if(!pass())return;
      const url=URL.createObjectURL(new Blob([MP.csv(t)],{type:'text/csv;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download='masked-draft.csv';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);$('review').close();break;
    }
  }
});
reset();
