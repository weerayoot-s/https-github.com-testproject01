"""Align the known script to the measured speech segments.
Breaks may fall only after punctuation; every script line end must be a break.
DP picks the breaks whose text lengths best match the measured segment durations."""
import json,math,sys
lines=json.load(open(sys.argv[1])); segs=json.load(open(sys.argv[2]))
spoken={'1977.':'nineteen seventy-seven.'}
words=[];lineend=[]
for li,l in enumerate(lines):
    ws=l.split()
    for i,w in enumerate(ws):
        words.append((w,li)); lineend.append(i==len(ws)-1)
def wlen(w): return len(spoken.get(w,w))+1
N=len(words);S=len(segs)
canbreak=[lineend[i] or words[i][0][-1] in '.,?!' or words[i][0].endswith('...') for i in range(N)]
chars=[0]
for w,_ in words: chars.append(chars[-1]+wlen(w))
rate=chars[-1]/sum(b-a for a,b in segs)
INF=1e18
best=[[INF]*(N+1) for _ in range(S+1)];prev=[[None]*(N+1) for _ in range(S+1)]
best[0][0]=0
for k in range(1,S+1):
    d=segs[k-1][1]-segs[k-1][0]
    for j in range(1,N+1):
        if not canbreak[j-1]: continue
        for i in range(j):
            if best[k-1][i]>=INF: continue
            # cannot skip a mandatory line-end break between i and j
            if any(lineend[x] for x in range(i,j-1)): continue
            c=(math.log((chars[j]-chars[i])/rate)-math.log(d))**2
            v=best[k-1][i]+c
            if v<best[k][j]: best[k][j]=v;prev[k][j]=i
assert best[S][N]<INF, 'no alignment'
cuts=[];j=N
for k in range(S,0,-1):
    i=prev[k][j];cuts.append((i,j));j=i
cuts.reverse()
out=[]
for k,(i,j) in enumerate(cuts):
    a,b=segs[k];ws=words[i:j]
    tot=chars[j]-chars[i];t=a;wt=[]
    for w,li in ws:
        d=(b-a)*wlen(w)/tot;wt.append({'w':w,'s':round(t,3),'e':round(t+d,3)});t+=d
    out.append({'seg':k,'line':ws[0][1],'start':a,'end':b,'text':' '.join(w for w,_ in ws),'words':wt,'line_end':lineend[j-1]})
json.dump(out,open(sys.argv[3],'w'),indent=1)
for o in out: print(f"{o['start']:6.2f}-{o['end']:6.2f} L{o['line']+1} {'|' if o['line_end'] else ' '} {o['text']}")
print('cost',round(best[S][N],3))
