import json,subprocess as sp
from pathlib import Path
import numpy as np, cv2
site=Path('../../..')
items=json.loads((site/'src/library/release.json').read_text('utf8'))
for item in items:
    p=site/'public/library'/item['file']
    if p.suffix=='.png':
        im=cv2.imread(str(p),cv2.IMREAD_UNCHANGED)
        alpha=im[:,:,3]
        assert im.shape==(1600,1600,4) and alpha.max()==(143 if item['id']=='marker-swipe' else 255) and alpha.min()==0
        y,x=np.where(alpha>0)
        pad=min(x.min(),y.min(),1599-x.max(),1599-y.max())
        print(item['id'],'pad',pad);assert pad>4
    if p.suffix=='.mp4':
        v=cv2.VideoCapture(str(p))
        assert int(v.get(3))==item['width'] and int(v.get(4))==item['height']
        assert v.get(5)==30
        images=[]
        while True:
            ok,im=v.read()
            if not ok:break
            images.append(im[::15,::15].astype(np.float32))
        v.release()
        assert len(images)==round(30*item['duration'])
        diffs=[np.abs(a-b).mean() for a,b in zip(images,images[1:])]
        assert max(diffs)>.08, (item['id'],max(diffs))
        if item['id'] in ('amber-glint','halftone-snap','cobalt-cut','chapter-fold'):
            assert max(a.std() for a in images)>6
        else: assert min(a.std() for a in images)>1, (item['id'],min(a.std() for a in images))
        if item.get('loop'):
            assert np.abs(images[0]-images[-1]).mean()<1.25*max(diffs)+.35,(item['id'],'check seam')
        print(item['id'],len(images),'loop gap / max',round(float(np.abs(images[0]-images[-1]).mean()),3) if item.get('loop') else '-',round(float(max(diffs)),3))
    if p.suffix=='.wav':
        a=json.loads(sp.check_output(['ffprobe','-v','error','-of','json','-show_streams',str(p)]))['streams'][0]
        assert (a['sample_rate'],a['bits_per_sample'],a['channels'])==('48000',24,2)
        assert abs(float(a['duration'])-item['duration'])<.0001
        sp.run(['ffmpeg','-v','error','-xerror','-i',str(p),'-f','null','-'],check=True)
print('PASS',len(items))
