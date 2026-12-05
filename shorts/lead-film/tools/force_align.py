"""Forced alignment of the known script against the narration (pocketsphinx 5, bundled en-us model)."""
import json,re,sys
from pocketsphinx import Decoder
lines=json.load(open(sys.argv[1]))
NUM={'1950s.':'nineteen fifties.','1940s,':'nineteen forties,'}
toks=[]  # (display word, line index, spoken words)
for li,l in enumerate(lines):
    for w in l.split():
        sp=NUM.get(w,w)
        sp=re.sub(r"[^a-z' -]","",sp.lower().replace('-',' ')).split()
        toks.append((w,li,sp))
text=' '.join(' '.join(t[2]) for t in toks)
d=Decoder(samprate=16000,bestpath=False)
d.set_align_text(text)
raw=open(sys.argv[2],'rb').read()
d.start_utt(); d.process_raw(raw,full_utt=True); d.end_utt()
segs=[(s.word,s.start_frame/100,(s.end_frame+1)/100) for s in d.seg() if s.word not in ('<s>','</s>','<sil>','(NULL)')]
spoken=[re.sub(r'\(\d+\)$','',w) for w,_,_ in segs]
flat=[x for t in toks for x in t[2]]
assert spoken==flat,(len(spoken),len(flat),[ (a,b) for a,b in zip(spoken,flat) if a!=b][:5])
out=[];k=0
for w,li,sp in toks:
    n=len(sp);s=segs[k][1];e=segs[k+n-1][2];k+=n
    out.append({'w':w,'line':li,'s':round(s,3),'e':round(e,3)})
json.dump(out,open(sys.argv[3],'w'),indent=0)
for li in range(len(lines)):
    ws=[o for o in out if o['line']==li]
    print(f"L{li+1} {ws[0]['s']:6.2f}-{ws[-1]['e']:6.2f}  {' '.join(o['w'] for o in ws)[:70]}")
