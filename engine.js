'use strict';
// Pure functions shared by the offline UI and the CI checker.
// Cells are row-major. null is a suppressed nonnegative integer.
const MP = (() => {
  const sum=a=>a.reduce((x,y)=>x+y,0);
  function check(ok,message){if(!ok)throw Error(message)}
  function csvRows(s){
    s=s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\n+$/,'');
    let out=[],row=[],v='',quoted=false,end=false;
    for(let i=0;i<=s.length;i++){
      let c=i===s.length?'\n':s[i];
      if(quoted){
        if(c==='"'){if(s[i+1]==='"'){v+='"';i++}else{quoted=false;end=true}}
        else v+=c;
      }else if(c===','||c==='\n'){
        row.push(v.trim());v='';end=false;
        if(c==='\n'){out.push(row);row=[]}
      }else if(c==='"'&&!v&&!end)quoted=true;
      else{check(!end&&c!=='"','Check CSV quotation marks.');v+=c}
    }
    check(!quoted,'Unclosed CSV quote.');return out;
  }
  function read(s,evidence=false){
    check(s.length<=32000,'Use a CSV under 32,000 characters.');
    const rows=csvRows(s),m=rows.length-2,n=rows[0].length-2;
    check(m>=2&&m<=6&&n>=2&&n<=6,'Use 2–6 rows and 2–6 columns of counts, plus headers and totals.');
    check(rows.every(r=>r.length===n+2),'Each line needs the same number of fields.');
    check(/^total$/i.test(rows[0][n+1])&&/^total$/i.test(rows[m+1][0]),'Label the last row and column Total.');
    const body=rows.slice(1,-1),R=body.map(r=>r[0]),C=rows[0].slice(1,-1),title=rows[0][0]||'Group';
    for(const a of [R,C])check(new Set(a.map(x=>x.toLowerCase())).size===a.length&&!a.some(x=>/^total$/i.test(x)),'Use distinct labels other than Total.');
    check([title,...R,...C].every(x=>x&&x.length<=36&&!/^[=+\-@＝＋－＠]/u.test(x)&&!/[;\p{Cc}\p{Cf}\uFFFD]/u.test(x)),'Use short, nonempty labels without formulas or control characters.');
    function num(x){check(/^\d{1,9}$/.test(x),'Use whole counts up to 999999999. Mark hidden cells with ? and include exact totals.');return Number(x)}
    const intervals=[];
    const a=body.flatMap(r=>r.slice(1,-1).map(x=>{
      if(evidence){
        const pair=x==='?'?[0,999999999]:x.includes('..')?x.split('..').map(num):[num(x),num(x)];
        check(pair.length===2&&pair[0]<=pair[1],'Invalid prior interval. Use L..U, an integer or ?.');
        intervals.push(pair);return null;
      }
      return x==='?'?null:num(x);
    }));
    check(a.includes(null),'Replace at least one body count with ? before checking.');
    const t={m,n,title,R,C,a,rt:body.map(r=>num(r[n+1])),ct:rows[m+1].slice(1,-1).map(num)};
    check(sum(t.rt)===sum(t.ct)&&sum(t.rt)===num(rows[m+1][n+1]),'Row, column and grand totals must agree.');
    t.bounds=evidence?intervals:a.map(()=>[0,999999999]);
    t.x=complete(t);return t;
  }
  function parse(s,prior=''){
    const t=read(s);if(!prior.trim())return t;
    const q=read(prior,true);
    for(const key of ['title','R','C','rt','ct'])check(JSON.stringify(q[key])===JSON.stringify(t[key]),'Prior labels, order and exact totals must match the draft.');
    t.bounds=q.bounds;t.prior=true;t.x=complete(t);return t;
  }
  function alone(t,prior){
    const u={...t};
    if(prior)u.a=t.a.map(()=>null);
    else u.bounds=t.a.map(()=>[0,999999999]);
    u.x=complete(u);return u;
  }
  function report(before,after,goal){
    function summary(t){
      const a=audit(t,goal);
      return {hidden:a.length,exact:a.filter(b=>b.lo===b.hi).length,narrow:a.filter(b=>!b.ok&&b.lo!==b.hi).length,meetingGoal:a.filter(b=>b.ok).length};
    }
    return {model:'integer-margins-v2',scope:'Current draft masks only',priorIncluded:!!before.prior,minimumPossibilities:goal,
      before:summary(before),after:summary(after),extraMasks:hidden(after).length-hidden(before).length,
      publicationSafety:'INDETERMINATE',review:'Internal summary. Check other releases, selection rules and labels. Summary counts can themselves be informative.'};
  }
  function csv(t){
    return [[t.title,...t.C,'Total'],...t.R.map((r,i)=>[r,...t.a.slice(i*t.n,(i+1)*t.n).map(v=>v??'?'),t.rt[i]]),['Total',...t.ct,sum(t.rt)]]
      .map(r=>r.map(x=>/[",]/.test(String(x))?'"'+String(x).replaceAll('"','""')+'"':x).join(',')).join('\r\n')+'\r\n';
  }
  // Edmonds–Karp with explicit reverse arcs. Opposing original arcs remain distinct.
  function graph(N){
    const g=Array.from({length:N},()=>[]);
    function edge(i,j,cap){
      const f={to:j,cap},b={to:i,cap:0};f.rev=b;b.rev=f;g[i].push(f);g[j].push(b);return f;
    }
    function flow(s,d,limit){
      let sent=0;
      while(sent<limit){
        const path=Array(N).fill(null),q=[s];path[s]=true;
        for(let i=0;i<q.length&&!path[d];i++)for(const e of g[q[i]])if(e.cap>0&&!path[e.to]){path[e.to]=e;q.push(e.to)}
        if(!path[d])break;
        let v=limit-sent;
        for(let i=d;i!==s;i=path[i].rev.to)v=Math.min(v,path[i].cap);
        for(let i=d;i!==s;i=path[i].rev.to){const e=path[i];e.cap-=v;e.rev.cap+=v}
        sent+=v;
      }
      return sent;
    }
    return {edge,flow};
  }
  function complete({m,n,a,rt,ct,bounds}){
    const r=rt.slice(),c=ct.slice(),S=m+n,D=S+1,G=graph(D+1);
    a.forEach((v,k)=>{
      const [l,h]=bounds[k],base=v??l;
      check(base>=l&&base<=h,'A visible count contradicts prior evidence.');
      r[Math.floor(k/n)]-=base;c[k%n]-=base;
    });
    const err='No table fits these counts and totals. Check every row and column.';
    check([...r,...c].every(x=>x>=0),err);
    r.forEach((v,i)=>G.edge(S,i,v));c.forEach((v,j)=>G.edge(m+j,D,v));
    const edges=a.map((v,k)=>v===null?G.edge(Math.floor(k/n),m+k%n,bounds[k][1]-bounds[k][0]):null);
    check(G.flow(S,D,sum(r))===sum(r),err);
    return a.map((v,k)=>v??(bounds[k][0]+edges[k].rev.cap));
  }
  // Vary a target by sending compensating flow through all OTHER masked cells.
  // Any alternative completion differs by such a circulation, so these bounds are tight.
  function move(t,k,sign,limit=Infinity){
    const {m,n,x,a}=t;check(a[k]===null,'Choose a hidden cell.');
    const G=graph(m+n),i=Math.floor(k/n),j=m+k%n;
    const edges=a.map((v,h)=>{
      if(v!==null||h===k)return null;
      const p=Math.floor(h/n),q=m+h%n;
      return [G.edge(p,q,t.bounds[h][1]-x[h]),G.edge(q,p,x[h]-t.bounds[h][0])];
    });
    const amount=G.flow(sign>0?j:i,sign>0?i: j,Math.min(limit,sign>0?t.bounds[k][1]-x[k]:x[k]-t.bounds[k][0]));
    const y=x.map((v,h)=>edges[h]?v+edges[h][0].rev.cap-edges[h][1].rev.cap:v);
    y[k]+=sign*amount;return y;
  }
  function range(t,k){return [move(t,k,-1)[k],move(t,k,1)[k]]}
  function witness(t,k,value){
    check(Number.isSafeInteger(value),'Choose an integer.');
    const d=value-t.x[k],y=move(t,k,Math.sign(d),Math.abs(d));
    check(y[k]===value,'Outside the feasible range.');return y;
  }
  const hidden=t=>t.a.flatMap((v,k)=>v===null?[k]:[]);
  const mask=(t,extra)=>({...t,a:t.a.map((v,k)=>extra.includes(k)?null:v)});
  function audit(t,goal){
    check(Number.isInteger(goal)&&goal>=2&&goal<=10,'Choose 2–10 possible values.');
    return hidden(t).map(k=>{const [lo,hi]=range(t,k);return {k,lo,hi,ok:hi-lo+1>=goal}});
  }
  function repair(t,goal){
    const bad=audit(t,goal).filter(b=>!b.ok);
    if(!bad.length)return {extra:[],tried:0};
    const visible=t.a.flatMap((v,k)=>v===null?[]:[k]);
    let tried=0;
    function search(start,left,extra){
      if(left){
        for(let i=start;i<=visible.length-left;i++){
          const result=search(i+1,left-1,[...extra,visible[i]]);
          if(result)return result;
        }
        return null;
      }
      tried++;
      const u=mask(t,extra),ids=hidden(u);
      // A singleton in either margin is necessarily exact.
      const r=Array(t.m).fill(0),c=Array(t.n).fill(0);
      for(const k of ids){r[Math.floor(k/t.n)]++;c[k%t.n]++}
      if(r.includes(1)||c.includes(1))return null;
      // Old passing ranges can only grow. Check failed and newly hidden cells.
      for(const k of [...bad.map(b=>b.k),...extra]){
        const [l,h]=range(u,k);if(h-l+1<goal)return null;
      }
      return extra;
    }
    for(let size=1;size<=3;size++){const extra=search(0,size,[]);if(extra)return {extra,tried}}
    return {extra:null,tried};
  }
  // Find a readable subtraction certificate. A row set minus a column set
  // cancels all interior cells. Only one unknown may cross this cut.
  function explain(t,k){
    const {m,n,a,rt,ct}=t;
    let best=null;
    for(let r=0;r<1<<m;r++)for(let c=0;c<1<<n;c++){
      const sign=h=>((r>>Math.floor(h/n))&1)-((c>>(h%n))&1),s=sign(k);
      if(!s||a.some((v,h)=>h!==k&&v===null&&sign(h)))continue;
      const terms=[];
      rt.forEach((v,i)=>{if((r>>i)&1)terms.push([s,v,t.R[i]+' total','row',i])});
      ct.forEach((v,j)=>{if((c>>j)&1)terms.push([-s,v,t.C[j]+' total','col',j])});
      a.forEach((v,h)=>{if(v!==null&&sign(h))terms.push([-s*sign(h),v,t.R[Math.floor(h/n)]+' / '+t.C[h%n],'cell',h])});
      if(!best||terms.length<best.length)best=terms.sort((a,b)=>b[0]-a[0]);
    }
    return best;
  }
  return {parse,alone,report,csv,range,witness,hidden,mask,audit,repair,explain};
})();
if(typeof module!=='undefined')module.exports=MP;
