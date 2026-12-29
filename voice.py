"""The voice of words.json (Kokoro em_alex) and small noises, on a machine of GitHub (film.yml): work/sound.wav and work/times.json {T:[[start,end] of each sentence], hit:[the two words with which a tomato lands]}"""
import os,json
import numpy as np
SAY=[b["say"] for b in json.load(open("words.json",encoding="utf-8"))["beats"]]; GAP=[.15,.5,.55,.6,.75]; TAIL=2.1; LAND=("omatina","luis")
M=os.environ.get("MODELS",os.path.expanduser("~/.calma-video/models"))
def lufs(x): import pyloudnorm; return pyloudnorm.Meter(48000).integrated_loudness(x)
def limit(x,top):
    from scipy.ndimage import maximum_filter1d,gaussian_filter1d
    p=maximum_filter1d(np.abs(x).max(1),481); g=np.minimum(1,top/np.maximum(p,1e-9)); g=-maximum_filter1d(-g,481); return x*gaussian_filter1d(g,120)[:,None]
def voice():
    import soundfile as sf,scipy.signal as sg; from kokoro_onnx import Kokoro; from faster_whisper import WhisperModel
    R=48000; K=Kokoro(M+"/kokoro-v1.0.onnx",M+"/voices-v1.0.bin"); X=[]
    for s in SAY:
        p=K.tokenizer.phonemize(s,"es"); x,sr=K.create(p,voice="em_alex",speed=.98,lang="es",is_phonemes=True); x=sg.resample_poly(np.asarray(x,np.float32),R//sr,1); e=np.convolve(np.abs(x),np.ones(480)/480,"same"); i=np.where(e>.006)[0]; x=x[max(0,i[0]-960):i[-1]+2400].copy(); x[:240]*=np.linspace(0,1,240); x[-960:]*=np.linspace(1,0,960); X.append((x,p))
    del K; m=WhisperModel("small",device="cpu",compute_type="int8"); t=0; T=[]; hit=[]
    for n,((x,p),g) in enumerate(zip(X,GAP)):
        t+=g; q=list(m.transcribe(sg.resample_poly(x,1,3).astype(np.float32),language="es",beam_size=5,word_timestamps=True)[0]); W=[w for z in q for w in z.words]; print(SAY[n],"|",p,"| heard:"," ".join(z.text.strip() for z in q),[(w.word,round(float(w.start),2)) for w in W],flush=True)
        if n==1:
            for k,fr in zip(LAND,(.62,.88)): c=[w for w in W if k in w.word.lower()]; hit.append(round(t+(float(c[0].start)+.12 if c else fr*len(x)/R),3))
        T.append([round(t,3),round(t+len(x)/R,3)]); t=T[-1][1]
    json.dump(dict(T=T,hit=hit),open("work/times.json","w")); end=T[-1][1]+TAIL; n=int(end*R); v=np.zeros(n); y=np.zeros(n); r=np.random.default_rng(3)
    for (x,_),(a,b) in zip(X,T): i=int(a*R); v[i:i+len(x)]+=x[:n-i]
    def add(t,s,k): i=int(t*R); s=s[:max(0,n-i)]; y[i:i+len(s)]+=s*k
    u=lambda d:np.arange(int(d*R))/R
    def plop(f=150,d=.22): z=u(d); return np.sin(2*np.pi*(f*z+f*.9*.03*(1-np.exp(-z/.03))))*np.exp(-z/.05)+.35*sg.sosfilt(sg.butter(2,900,"low",fs=R,output="sos"),r.normal(size=len(z)))*np.exp(-z/.018)
    def tick(): z=u(.03); return sg.sosfilt(sg.butter(2,(1500,4200),"band",fs=R,output="sos"),r.normal(size=len(z)))*np.exp(-z/.005)
    def slide(d): z=u(d); return sg.sosfilt(sg.butter(2,(500,2200),"band",fs=R,output="sos"),r.normal(size=len(z)))*np.sin(np.pi*z/d)**2
    for h in hit: add(h,plop(),.8)
    for n in (0,1):
        for k in range(4):
            h=.25+n*.43+.86*(k+.72)
            if h<T[1][0]-.6: add(h,plop(210,.12),.22)   # the tomatoes that look for their day
    a=T[1][0]+.12; [add(a+.12*k,tick(),.5) for k in range(5)]; a=T[2][0]+.05; L=T[2][1]-.1-a; [add(a+L*k/27,tick(),.35) for k in range(27)]
    back=T[3][0]+.55; add(back-.2,tick(),1.2); add(back,slide(1.8),.16); add(back+1.85,plop(260,.12),.5); add(back+2.03,plop(260,.12),.5)
    w=np.stack([v,v],1); w*=10**((-15-lufs(w))/20); w=w+np.stack([y,y],1)*.16
    for _ in range(4): w*=10**((-15-lufs(w))/20); w=limit(w,10**(-2.2/20))
    k=int(.35*R); w[-k:]*=np.linspace(1,0,k)[:,None]; sf.write("work/sound.wav",w,R,subtype="PCM_24"); print("times",T,"hit",hit,"end",round(end,2),"words",sum(len(s.split()) for s in SAY),"LUFS",round(lufs(w),1))
voice()
