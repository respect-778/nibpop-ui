import cv2,numpy as np,hashlib,pathlib,subprocess,wave,json
out=pathlib.Path('../four-pilots')
files=sorted(out.glob('*.mp4'))
assert len(files)==4
expected=[120,120,168,180]; report=[]
for i,p in enumerate(files):
    v=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(p)]))['streams']
    assert len(v)==1+(i==3)
    assert (v[0]['width'],v[0]['height'],v[0]['codec_name'],v[0]['r_frame_rate'],v[0]['nb_frames'])==(1920,1080,'h264','30/1',str(expected[i]))
    if i==3: assert (v[1]['codec_name'],v[1]['sample_rate'],v[1]['channels'])==('aac','48000',2)
    fr=0;vid=cv2.VideoCapture(str(p));last=None;deltas=[];spots=[];red=[]
    while True:
        got,im=vid.read()
        if not got:break
        sm=im[::8,::8]
        assert 10<np.mean(sm)<240
        if last is not None:deltas.append(float(np.mean(cv2.absdiff(sm,last))))
        if i==0 and fr in [0,60,119]:
            q=im[180:505,848:1640]
            y,x=np.where((q[:,:,2]>167)&(q[:,:,1]<102)&(q[:,:,0]<78))
            spots.append((int(x.min()+848),int(x.max()+848),int(y.min()+180)))
        if i==1:
            b,g,a=cv2.split(im);y,x=np.where((g>98)&(cv2.subtract(g,b)>28)&(a>47));spots.append([int(x.min()+x.max())/2,int(y.max())])
        if i==2 and 78<=fr<=89:
            col=im[10:36,:,1].mean(0)
            w=int((col<100).sum());assert abs(w-round((fr-78)/11*1920))<=4,(fr,w)
            spots.append(w)
        if i==3 and fr in [78,89,90,103]:red.append(int((im[241:275,:,2]>195).sum()))
        fr+=1;last=sm.copy()
    vid.release()
    assert fr==expected[i] and min(deltas)>.001
    if i==0:
        ratio=(spots[2][1]-spots[2][0])/(spots[0][1]-spots[0][0])
        print('Lamp bbox x spans, y top',spots,ratio)
        assert abs(ratio-1.24)<.02
    if i==1:
        print('Ball positions',[(i,spots[i]) for i in [0,30,58,59,60,61,62,75,90,119]])
        assert spots[60][1]>900 and spots[59][1]<spots[60][1] and abs(spots[60][0]-923)<14
    if i==2:print('Wipe widths',spots)
    if i==3:
        print('Picture cut',int(np.argmax(deltas)+1),red)
        assert np.argmax(deltas)+1==90
    SHA=hashlib.sha256(p.read_bytes()).hexdigest()
    report.append(dict(name=p.name,bytes=p.stat().st_size,sha256=SHA,frames=fr,duration=fr/30,minimum_change=min(deltas)))
    print(p.name,fr,SHA[:12])
def samples(f):
    z=subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-vn','-ac','1','-ar','48000','-f','f32le','pipe:1'])
    return np.frombuffer(z,dtype='<f4')
mixed=samples(files[3]);a=samples('platform-ref.wav');b=samples('carriage-ref.wav')
def compare(a,b):return round(float(np.corrcoef(a,b)[0,1]),4)
at=124800
check=[compare(mixed[:at],a[:at]),compare(mixed[at+4800:144000],b[4800:19200]),compare(mixed[144000:144000+48000],b[19200:19200+48000])]
print('decoded audio correlation, platform / incoming / post-cut',check)
assert min(check)>.90
with open('verified.json','w') as f:json.dump({'renders':report,'audio_corr':check},f,indent=2)
