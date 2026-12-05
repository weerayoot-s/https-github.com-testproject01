"""Shorten long pauses in the narration, apply a gentle tempo change, and remap word timings.
Inputs: audio/narration_arthur.mp3, audio/words.json. Outputs: audio/narration_final.wav, audio/words_final.json"""
import json,subprocess,numpy as np,wave
SR=44100;TEMPO=1.08;CAP_IN=0.28;CAP_LINE=0.45;CAP_BEAT=0.42;LEAD=0.35
W=json.load(open('audio/words.json'))
pcm=subprocess.run(['ffmpeg','-v','error','-i','audio/narration_arthur.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
x=np.frombuffer(pcm,np.float32).copy()
cuts=[]  # (start,end) to remove, in original seconds
for a,b in zip(W,W[1:]):
    g=b['s']-a['e']
    cap=CAP_LINE if b['line']!=a['line'] else (CAP_BEAT if a['w'].endswith('...') else CAP_IN)
    if g>cap:
        m=(a['e']+b['s'])/2;cuts.append((m-(g-cap)/2,m+(g-cap)/2))
# assemble with 8 ms crossfades
keep=[];t=0.0
for s,e in cuts: keep.append((t,s));t=e
keep.append((t,len(x)/SR))
fade=int(0.008*SR);parts=[]
for s,e in keep:
    seg=x[int(s*SR):int(e*SR)].copy()
    if len(seg)>2*fade:
        seg[:fade]*=np.linspace(0,1,fade);seg[-fade:]*=np.linspace(1,0,fade)
    parts.append(seg)
y=np.concatenate([np.zeros(int(LEAD*SR),np.float32)]+parts)
def remap(t):
    rem=sum(min(e,t)-s for s,e in cuts if s<t)
    return (t-rem+LEAD)/TEMPO
open('/tmp/claude-0/s/325383567875/scratchpad/tight.f32','wb').write(y.tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','/tmp/claude-0/s/325383567875/scratchpad/tight.f32','-af',f'atempo={TEMPO}','-ar',str(SR),'-c:a','pcm_s16le','audio/narration_final.wav'],check=True)
out=[dict(o,s=round(remap(o['s']),3),e=round(remap(o['e']),3)) for o in W]
json.dump(out,open('audio/words_final.json','w'),indent=0)
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','audio/narration_final.wav'],capture_output=True,text=True).stdout)
print('removed',round(sum(e-s for s,e in cuts),2),'s; final',round(dur,2),'s; last word ends',out[-1]['e'])
for li in range(9):
    ws=[o for o in out if o['line']==li];print(f'L{li+1} {ws[0]["s"]:6.2f}-{ws[-1]["e"]:6.2f}')
