#!/usr/bin/env python3
"""
Create favicon PNGs and ICO from images/logo-icon.jpeg
Requires Pillow (we have a venv already)
"""
from PIL import Image
import os

src = 'images/logo-icon.jpeg'
out_dir = 'images'
if not os.path.exists(src):
    print('Source image not found:', src)
    raise SystemExit(1)

img = Image.open(src).convert('RGBA')
# Ensure square: crop longest side center
w, h = img.size
if w != h:
    side = min(w, h)
    left = (w - side)//2
    top = (h - side)//2
    img = img.crop((left, top, left+side, top+side))

# sizes to create
sizes = {
    'apple-touch-icon.png': (180,180),
    'favicon-32x32.png': (32,32),
    'favicon-16x16.png': (16,16),
    'favicon-192.png': (192,192),
}

for name, size in sizes.items():
    out_path = os.path.join(out_dir, name)
    resized = img.resize(size, Image.Resampling.LANCZOS)
    resized.save(out_path, format='PNG')
    print('Saved', out_path)

# create favicon.ico containing 16x16 and 32x32
ico_path = os.path.join(out_dir, 'favicon.ico')
ico_sizes = [(16,16),(32,32)]
icons = [img.resize(s, Image.Resampling.LANCZOS) for s in ico_sizes]
icons[0].save(ico_path, format='ICO', sizes=ico_sizes)
print('Saved', ico_path)

print('All favicons created in', out_dir)

