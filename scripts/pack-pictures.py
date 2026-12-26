"""pack-pictures.py: make PNG pictures smaller without changing one pixel.

The browser writes PNG files quickly and not tightly. Packed again, the reference pictures take a quarter less room, and
the repository has to stay under 50 MB (tests/data-and-size.test.js). The Screenshots workflow runs this after it saves
new pictures. By hand: pip install pyoxipng==9.1.1, then python3 scripts/pack-pictures.py browser-tests/screens/baseline
"""
import pathlib
import sys

import oxipng

folder = pathlib.Path(sys.argv[1])
files = sorted(folder.glob("**/*.png"))
if not files:
    sys.exit(f"No PNG pictures in {folder}.")
before = sum(f.stat().st_size for f in files)
for f in files:
    oxipng.optimize(f, level=4, strip=oxipng.StripChunks.safe())
after = sum(f.stat().st_size for f in files)
print(f"{len(files)} pictures: {before / 1e6:.2f} MB before, {after / 1e6:.2f} MB now.")
