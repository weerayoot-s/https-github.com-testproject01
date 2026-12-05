import subprocess,re,json,sys
src=sys.argv[1]
out=subprocess.run(['ffmpeg','-hide_banner','-i',src,'-af','silencedetect=noise=-35dB:d=0.25','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([0-9.]+)',out)]
en=[float(x) for x in re.findall(r'silence_end: ([0-9.]+)',out)]
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],capture_output=True,text=True).stdout)
segs=[];t=0.0
for s,e in zip(st,en):
    if s>t: segs.append([round(t,3),round(s,3)])
    t=e
if t<dur: segs.append([round(t,3),round(dur,3)])
json.dump(segs,open(sys.argv[2],'w'))
print(len(segs),'speech segments; speech total',round(sum(b-a for a,b in segs),2),'of',round(dur,2))
