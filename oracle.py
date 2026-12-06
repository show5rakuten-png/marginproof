"""Independent checks. Python 3.14 + NetworkX 3.7. Run from this directory."""
import itertools as it, json, random, subprocess, statistics, time
import networkx as nx
rng=random.Random(20261206)
def margins(x,n):
 return [sum(x[i:i+n]) for i in range(0,len(x),n)],[sum(x[j::n]) for j in range(n)]
def intervals(x,hidden,bounds):
 return [bounds[i] if i in hidden else (v,v) for i,v in enumerate(x)]
def worlds(x,n,limits):
 # Exhaust all legal rows separately, then Cartesian product and column checks.
 r,c=margins(x,n)
 rows=[[row for row in it.product(*(range(a,b+1) for a,b in limits[i*n:i*n+n])) if sum(row)==s] for i,s in enumerate(r)]
 return [sum(rows,()) for rows in it.product(*rows) if list(map(sum,zip(*rows)))==c]
def extrema(x,n,limits,k):
 r,c=margins(x,n);m=len(r);g=nx.DiGraph()
 for i,v in enumerate(r):g.add_node(i,demand=sum(a for a,b in limits[i*n:i*n+n])-v)
 for j,v in enumerate(c):g.add_node(m+j,demand=v-sum(a for a,b in limits[j::n]))
 for h,(a,b) in enumerate(limits):g.add_edge(h//n,m+h%n,capacity=b-a,weight=0)
 out=[]
 for cost in [1,-1]:
  g[k//n][m+k%n]['weight']=cost
  out.append(limits[k][0]+cost*nx.network_simplex(g)[0])
 return out
def csv(x,n,body):
 r,c=margins(x,n)
 return '\n'.join([','.join(['Group']+['C'+str(j) for j in range(n)]+['Total'])]+[','.join(['R'+str(i)]+list(map(str,body[i*n:i*n+n]))+[str(v)]) for i,v in enumerate(r)]+[','.join(['Total']+list(map(str,c))+[str(sum(r))])])
cases=[]
for i in range(300):
 n=2+i%2;m=2+(i//2)%2
 x=[rng.randrange(4) for _ in range(m*n)]
 h=sorted(rng.sample(range(m*n),rng.randint(1,m*n)))
 bounds=[(rng.randint(0,v),rng.randint(v,4)) for v in x]
 cases.append((x,n,h,bounds,2+i%3))
for n in [4,5,6]:
 for i in range(10):
  x=[rng.randrange(5000) for _ in range(n*n)]
  cases.append((x,n,sorted(rng.sample(range(n*n),n*3)),[(max(0,v-50),v+80) for v in x],3))
for cap in [13,14]:
 cases.append(([9,13,18,20,22,18,17,18,25],3,[0,1,3,4],[(0,9),(10,cap)]+[(0,160)]*7,3))
payload=[dict(d=csv(x,n,['?' if i in h else v for i,v in enumerate(x)]),p=csv(x,n,[f'{a}..{b}' for a,b in bounds]),goal=g,repair=n<=3) for x,n,h,bounds,g in cases]
js="""
const M=require('./engine'),data=JSON.parse(require('fs').readFileSync(0,'utf8'));
const tables=data.map(c=>M.parse(c.d,c.p)),times=[];let ranges;
for(let i=0;i<4;i++){const start=performance.now();ranges=tables.map(t=>M.hidden(t).map(k=>M.range(t,k)));times.push(performance.now()-start)}
console.log(JSON.stringify({ranges,times,extra:tables.map((t,i)=>data[i].repair?M.repair(t,data[i].goal).extra:null),
w:tables.map((t,i)=>data[i].repair?M.hidden(t).map((k,j)=>Array.from({length:ranges[i][j][1]-ranges[i][j][0]+1},(_,z)=>M.witness(t,k,ranges[i][j][0]+z))):null)}))
"""
out=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps(payload).encode()))
times=[]
for repeat in range(4):
 start=time.perf_counter()
 got=[[extrema(x,n,intervals(x,h,bounds),k) for k in h] for x,n,h,bounds,g in cases]
 times.append(1000*(time.perf_counter()-start))
 assert got==out['ranges']
witnesses=sets=0;outcomes={}
for i,(x,n,h,bounds,g) in enumerate(cases):
 if n>3:continue
 def valid(extra):
  global sets
  sets+=1
  ids=h+list(extra);limits=intervals(x,ids,bounds)
  if i>=330:
   return all((lambda pair:pair[1]-pair[0]+1>=g)(extrema(x,n,limits,k)) for k in ids)
  ws=worlds(x,n,limits)
  return all(len({w[k] for w in ws})>=g for k in ids)
 solutions=[e for size in range(4) for e in it.combinations(sorted(set(range(len(x)))-set(h)),size) if valid(e)]
 result=out['extra'][i]
 assert (result is None and not solutions) or (result is not None and tuple(result) in solutions and len(result)==len(solutions[0]))
 key='none' if result is None else str(len(result));outcomes[key]=outcomes.get(key,0)+1
 if i>=330:continue
 ws=worlds(x,n,intervals(x,h,bounds))
 for j,k in enumerate(h):
  values=sorted({w[k] for w in ws});a,b=got[i][j]
  assert list(range(a,b+1))==values
  for v,w in zip(values,out['w'][i][j],strict=True):
   assert tuple(w) in ws and w[k]==v;witnesses+=1
print(json.dumps(dict(networkx=nx.__version__,tables=len(cases),paired_ranges=sum(map(len,got)),enumerated_small_tables=300,small_witnesses=witnesses,repair_decisions=302,all_candidate_sets=sets,optimal_extra=outcomes,mismatches=0,median_ms_three_warm_runs=dict(node=round(statistics.median(out['times'][1:]),2),networkx=round(statistics.median(times[1:]),2))),indent=2))

