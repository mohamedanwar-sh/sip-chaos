"""Extract only the edge-connected white background; never redraw the master.
Usage: python3 scripts/prepare-mr-boys.py /path/to/approved-master.png
Requires Pillow, NumPy and SciPy.
"""
from pathlib import Path
import hashlib
import json
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

source = Path(sys.argv[1])
site = Path(__file__).resolve().parents[1]
production = site.parent / 'assets/production/characters/mr-boys'
web = site / 'public/assets/characters'
production.mkdir(parents=True, exist_ok=True)
web.mkdir(parents=True, exist_ok=True)
original_bytes = source.read_bytes()
rgb = np.array(Image.open(source).convert('RGB'))
# The supplied white matte contains near-white compression noise. A narrow
# five-level tolerance removes that matte without changing any retained RGB.
white = (rgb.min(axis=2) >= 250) & (np.ptp(rgb, axis=2) <= 3)
seeds = np.zeros(white.shape, dtype=bool)
seeds[0, :] = white[0, :]
seeds[-1, :] = white[-1, :]
seeds[:, 0] = white[:, 0]
seeds[:, -1] = white[:, -1]
background = ndimage.binary_propagation(seeds, mask=white)
alpha = np.where(background, 0, 255).astype(np.uint8)
rgba = np.dstack((rgb, alpha))
image = Image.fromarray(rgba)
bounds = image.getbbox()
cropped = image.crop(bounds)
png = production / 'mr-boys-master-transparent.png'
cropped.save(png, optimize=True)
# Verify the saved master against the source, including every enclosed white.
x0, y0, x1, y1 = bounds
saved = np.array(Image.open(png))
assert np.array_equal(saved[:, :, :3], rgb[y0:y1, x0:x1])
assert np.array_equal(saved[:, :, 3], alpha[y0:y1, x0:x1])
enclosed = white & ~background
assert np.all(alpha[enclosed] == 255)
exports = []
for width in (320, 640, 960):
    height = round(cropped.height * width / cropped.width)
    resized = cropped.resize((width, height), Image.Resampling.LANCZOS)
    path = web / f'mr-boys-master-{width}.webp'
    resized.save(path, 'WEBP', lossless=True, method=6, exact=True)
    with Image.open(path) as check:
        assert np.array_equal(np.array(check), np.array(resized))
    exports.append({'file': str(path.relative_to(site)), 'size': [width, height], 'bytes': path.stat().st_size})
assert source.read_bytes() == original_bytes
manifest = {'source': str(source), 'source_sha256': hashlib.sha256(original_bytes).hexdigest(),
            'method': '4-connected edge flood-fill; RGB min >=250, channel spread <=3; no RGB edits',
            'crop': bounds, 'png_size': cropped.size, 'background_pixels_removed': int(background.sum()),
            'enclosed_white_pixels_preserved': int(enclosed.sum()), 'web_exports': exports}
(production / 'extraction.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(json.dumps(manifest, indent=2))
