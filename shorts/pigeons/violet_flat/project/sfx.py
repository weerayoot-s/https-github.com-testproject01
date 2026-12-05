import numpy as np, wave
SR=48000; END=63.5; N=int(SR*END)
mix=np.zeros(N)
rng=np.random.default_rng(1)
def add(sig,t,g):
    i=int(t*SR); j=min(N,i+len(sig)); mix[i:j]+=sig[:j-i]*g
def env(n,a,r):
    e=np.ones(n); A=int(a*SR); R=int(r*SR); e[:A]=np.linspace(0,1,A); e[-R:]*=np.linspace(1,0,R)**2; return e
def whoosh(d=0.35):
    n=int(d*SR); x=rng.standard_normal(n); t=np.arange(n)/SR
    # moving one-pole lowpass
    out=np.zeros(n); y=0; cs=np.linspace(0.02,0.35,n//2).tolist()+np.linspace(0.35,0.03,n-n//2).tolist()
    for k in range(n): y+=cs[k]*(x[k]-y); out[k]=y
    return out*np.sin(np.pi*t/d)**2
def plink(f=1800):
    n=int(0.12*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t)*np.exp(-t*45)
def ding(f=1318.5):
    n=int(1.4*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6))*np.exp(-t*3.2)
def pop():
    n=int(0.09*SR); t=np.arange(n)/SR; f=500+3000*t*0; return np.sin(2*np.pi*(300*t+4000*t*t))*np.exp(-t*50)
def thud():
    n=int(0.3*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(90*t-60*t*t))*np.exp(-t*14)
for t in [5.31,11.03,16.09,26.57,29.77,32.51,34.63,36.75,39.25,45.75,48.85,51.17,56.55]: add(whoosh(),t-0.15,0.35)
add(whoosh(0.5),19.1,0.45); add(whoosh(0.7),41.95,0.4)
for t in [0.35,0.8,1.3,1.75,2.2,2.6,3.0,3.4,3.9,4.4,4.8,21.15,24.75]: add(plink(1500+rng.random()*900),t,0.22)
for t in [11.86,24.8,61.9]: add(ding(),t,0.3)
for t in [5.6,7.9,9.3,12.2,14.15,14.96,18.3,20.85,22.3,23.4,25.72,30.45,33.3,35.9,38.0,43.2,44.6,49.2,51.4,51.9]: add(pop(),t,0.25)
add(thud(),10.25,0.5); add(thud(),25.72,0.4)
# soft pad bed: Am-F-C-G, 2.4 s per chord
chords=[[220,261.63,329.63],[174.61,220,261.63],[196,261.63,329.63],[196,246.94,293.66]]
t=np.arange(N)/SR; pad=np.zeros(N); cl=2.4
for k in range(int(END/cl)+1):
    i=int(k*cl*SR); n=min(N-i,int((cl+0.6)*SR))
    if n<=0: break
    tt=np.arange(n)/SR; e=np.minimum(1,tt/0.5)*np.minimum(1,(cl+0.6-tt)/0.6)
    for f in chords[k%4]:
        pad[i:i+n]+=e*(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*f*2*tt+0.3))/3
# pluck arpeggio 8ths at 100bpm
step=0.3; k=0
while k*step<END-1:
    ch=chords[int(k*step/cl)%4]; f=ch[k%3]*2; n=int(0.25*SR); tt=np.arange(n)/SR
    add(np.sin(2*np.pi*f*tt)*np.exp(-tt*12),k*step,0.08); k+=1
duck=np.ones(N)  # quieter under the reveal 39–42
mix+=pad*0.05
out=mix/np.max(np.abs(mix))*0.6
w=wave.open("sfx.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print("ok")
