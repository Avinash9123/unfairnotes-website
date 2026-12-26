#!/usr/bin/env python3
"""python3 _blog/cover.py <downloaded image> <slug>  ->  img/blog/<slug>.jpg at 1200x675, under 260 KB"""
import sys,pathlib
from PIL import Image,ImageOps
im=Image.open(sys.argv[1]).convert('RGB'); assert im.width>=1200,f'too small: {im.size}'
o=pathlib.Path(__file__).resolve().parent.parent/f'img/blog/{sys.argv[2]}.jpg'; o.parent.mkdir(parents=True,exist_ok=True)
im=ImageOps.fit(im,(1200,675),Image.LANCZOS)
for q in(86,80,74,68,60,52):
    im.save(o,quality=q,progressive=True)
    if o.stat().st_size<=255000: break
print(o,o.stat().st_size)
