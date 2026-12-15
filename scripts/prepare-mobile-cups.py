from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]/'public/assets/cup-turn'
out=root/'frames-mobile';out.mkdir(exist_ok=True)
for key in 'ABMS':
 for f in range(0,60,2):
  im=Image.open(root/'frames'/f'{key}-{f:03}.webp').convert('RGBA')
  im.resize((400,500),Image.Resampling.LANCZOS).save(out/f'{key}-{f:03}.webp',quality=88,method=6)
print('120 mobile frames',sum(p.stat().st_size for p in out.glob('*.webp')))
