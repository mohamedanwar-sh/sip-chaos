from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
import json,shutil,hashlib
source=Path('/Users/shaibob/Downloads/sip-chaos-from-claude/illustrations/sipchaos-brew-poses.png')
site=Path(__file__).resolve().parents[1];out=site.parent/'assets/design/illustrations/poses/brew';web=site/'public/assets/characters/brew-poses'
out.mkdir(parents=True,exist_ok=True);web.mkdir(parents=True,exist_ok=True)
shutil.copy2(source,out/'source-sheet.png');rgb=np.array(Image.open(source).convert('RGB'));records=[]
for i,name in enumerate(['brew-skating','brew-pouring','brew-pointing','brew-ollie']):
 x=(i%2)*627;y=(i//2)*627;a=rgb[y:y+627,x:x+627].copy()
 white=(a.min(axis=2)>=250)&(np.ptp(a,axis=2)<=3)
 seed=np.zeros(white.shape,bool);seed[0]=white[0];seed[-1]=white[-1];seed[:,0]=white[:,0];seed[:,-1]=white[:,-1]
 bg=ndimage.binary_propagation(seed,mask=white)
 im=Image.fromarray(np.dstack([a,np.where(bg,0,255).astype('uint8')]))
 bounds=im.getbbox();im=im.crop(bounds);im.save(out/(name+'.png'),optimize=True);im.save(out/(name+'.webp'),lossless=True,method=4,exact=True)
 for width in [240,480]:
  resized=im.resize((width,round(im.height*width/im.width)),Image.Resampling.LANCZOS)
  resized.save(web/f'{name}-{width}.webp',lossless=True,method=4,exact=True)
 records.append({'id':name,'sheet_box':[x,y,x+627,y+627],'crop':bounds,'size':im.size})
 if name=='brew-pointing':
  head=im.crop((78,0,im.width-30,265));head.save(out/'brew-narrator-head.png',optimize=True);head.thumbnail((240,240));head.save(web/'brew-narrator-head.webp',lossless=True,method=4,exact=True)
(out/'extraction.json').write_text(json.dumps({'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'method':'4-connected edge white flood fill: min RGB 250, channel spread <=3; preserved enclosed whites and retained RGB unchanged','poses':records},indent=2))
print(records)
