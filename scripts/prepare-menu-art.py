"""Separate supplied illustration sheets without generating or recolouring art.
Usage: python3 scripts/prepare-menu-art.py /path/to/illustrations
"""
from pathlib import Path
import hashlib,json,shutil,sys
import numpy as np
from PIL import Image
from scipy import ndimage
source=Path(sys.argv[1]);site=Path(__file__).resolve().parents[1]
out=site.parent/'assets/design/illustrations';web=site/'public/assets/menu'
(out/'source-sheets').mkdir(parents=True,exist_ok=True)
records=[];cache={}
def load(file):
 if file not in cache:
  path=source/file;shutil.copy2(path,out/'source-sheets'/file)
  rgb=np.array(Image.open(path).convert('RGB'))
  white=(rgb.min(axis=2)>=250)&(np.ptp(rgb,axis=2)<=3)
  seed=np.zeros(white.shape,bool);seed[0]=white[0];seed[-1]=white[-1];seed[:,0]=white[:,0];seed[:,-1]=white[:,-1]
  bg=ndimage.binary_propagation(seed,mask=white)
  labels,n=ndimage.label(~bg)
  cache[file]=(rgb,labels,hashlib.sha256(path.read_bytes()).hexdigest())
 return cache[file]
def piece(file,folder,name,box=None,component=None,exclude=(),clear_boxes=()):
 rgb,labels,digest=load(file)
 if component is not None:
  selected=np.isin(labels,np.atleast_1d(component))
  yy,xx=np.where(selected);box=(int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1))
 x0,y0,x1,y1=box;a=rgb[y0:y1,x0:x1].copy()
 # Flood each piece from its own edges; preserve every enclosed white region.
 white=(a.min(axis=2)>=250)&(np.ptp(a,axis=2)<=3)
 seed=np.zeros(white.shape,bool);seed[0]=white[0];seed[-1]=white[-1];seed[:,0]=white[:,0];seed[:,-1]=white[:,-1]
 bg=ndimage.binary_propagation(seed,mask=white)
 keep=~bg
 if component is not None:keep &= np.isin(labels[y0:y1,x0:x1],np.atleast_1d(component))
 if exclude:keep &= ~np.isin(labels[y0:y1,x0:x1],exclude)
 for bx0,by0,bx1,by1 in clear_boxes:
  keep[max(0,by0-y0):max(0,min(y1,by1)-y0),max(0,bx0-x0):max(0,min(x1,bx1)-x0)]=False
 rgba=np.dstack((a,np.where(keep,255,0).astype('uint8')))
 image=Image.fromarray(rgba);bounds=image.getbbox();image=image.crop(bounds)
 target=out/folder;target.mkdir(parents=True,exist_ok=True)
 png=target/(name+'.png');image.save(png,optimize=True)
 wpath=target/(name+'.webp');image.save(wpath,'WEBP',lossless=True,method=6,exact=True)
 assert np.array_equal(np.array(Image.open(png)),np.array(image))
 assert np.array_equal(np.array(Image.open(wpath)),np.array(image))
 if not folder.startswith('poses/'):
  dest=web/folder;dest.mkdir(parents=True,exist_ok=True);shutil.copy2(wpath,dest/wpath.name)
 records.append({'id':name,'folder':folder,'source':file,'source_sha256':digest,'sheet_box':box,'excluded_neighbor_labels':list(exclude),'neighbor_cut_boxes':list(clear_boxes),'component_labels':component,'crop':bounds,'size':image.size,'webp_bytes':wpath.stat().st_size})
D='sipchaos-drinks-sheet.png'
for name,box in [
 ('espresso',(32,65,432,390)),('double-shot',(475,38,770,361)),('cappuccino',(790,35,1235,392)),
 ('flat-white',(65,420,400,800)),('iced-latte',(458,359,780,798)),('cold-brew',(875,393,1145,795)),
 ('takeaway',(55,800,417,1245)),('french-press',(832,795,1228,1245))]:
 # Adjacent double-shot base and iced-latte straw overlap their rectangular
 # bounds. Cut only those neighbouring marks; keep both complete drinks.
 clear={'double-shot':[(666,358,780,365)],'iced-latte':[(458,359,663,375)]}.get(name,[])
 piece(D,'drinks',name,box,clear_boxes=clear,exclude=(110,) if name=='iced-latte' else ())
# The iced-latte base overlaps the bounding box of the mocha's detached steam;
# exclude that neighbouring drink, keeping the complete mocha and its steam.
piece(D,'drinks','mocha',(440,780,830,1245),exclude=(2,))
S='sipchaos-signature-drinks.png'
for name,box in [('signature-brew-daily-grind',(0,50,478,980)),('signature-bean-chaos-blend',(478,50,927,980)),('signature-mr-boys-slow-mornings',(927,130,1536,980))]:piece(S,'signatures',name,box,exclude=(253,) if name=='signature-bean-chaos-blend' else ())
A='sipchaos-animation-pieces.png'
for name,box in [
 ('steam-01',(65,20,240,265)),('steam-02-double-curl',(255,20,435,267)),('steam-03-spiral',(455,28,630,263)),
 ('steam-04-puff',(640,23,825,270)),('steam-05-heart',(835,25,1025,270)),('steam-06-twist',(1035,18,1200,270)),
 ('ink-splash-01',(40,275,330,465)),('ink-splash-02',(338,275,600,465)),('ink-splash-03',(610,270,890,470)),('ink-splash-04',(915,280,1210,465)),
 ('ink-drop-large',(50,470,187,667)),('ink-drop-medium',(223,507,321,648)),('ink-drop-small',(350,540,435,652)),('ink-drop-round',(460,498,566,645)),
 ('ice-cube-01',(606,475,806,670)),('ice-cube-02',(807,475,1005,676)),('ice-cube-03',(1008,480,1200,670)),
 ('crown-foam',(40,663,398,905)),('cup-lid',(416,693,791,895)),('cup-sleeve',(830,687,1198,909)),
 ('cup-empty',(60,907,377,1250)),('lightning-large',(800,930,1018,1237)),('lightning-small',(1015,979,1180,1214)),
]:piece(A,'animation',name,box)
for name,c in [('sparkle-large',438),('sparkle-small',440),('sparkle-medium',483)]:piece(A,'animation',name,component=c)
for name,c in [('zz-large',54),('zz-medium',107),('zz-small',166)]:piece(S,'animation',name,component=c)
for file,folder,names in [
 ('sipchaos-bean-poses.png','poses/bean',['bean-running','bean-celebrating','bean-laptop','bean-thumbs-up']),
 ('sipchaos-mrboys-poses.png','poses/mr-boys',['mr-boys-sleeping','mr-boys-listening','mr-boys-waving','mr-boys-yawning'])]:
 for i,name in enumerate(names):
  x=(i%2)*627;y=(i//2)*627;piece(file,folder,name,(x,y,x+627,y+627))
for file,(_,_,digest) in cache.items():assert hashlib.sha256((source/file).read_bytes()).hexdigest()==digest
(out/'extraction.json').write_text(json.dumps({'method':'per-piece 4-connected white-edge flood fill; RGB min >=250 and channel spread <=3; retained RGB unchanged; lossless PNG/WebP','assets':records},indent=2)+'\n')
print(f'Exported {len(records)} transparent PNG/WebP pairs; all 5 source sheets preserved. Eight poses remain design-only.')
# A review contact sheet, not an alternative source asset.
thumb=Image.new('RGB',(1000,((len(records)+5)//6)*165),'#f5f1e8')
from PIL import ImageDraw
pen=ImageDraw.Draw(thumb)
for i,r in enumerate(records):
 im=Image.open(out/r['folder']/(r['id']+'.png'));im.thumbnail((145,130))
 x=(i%6)*166+(166-im.width)//2;y=(i//6)*165
 thumb.paste(im,(x,y),im);pen.text(((i%6)*166+4,y+135),r['id'][:24],fill='#111111')
thumb.save(out/'extraction-review.jpg',quality=90)
