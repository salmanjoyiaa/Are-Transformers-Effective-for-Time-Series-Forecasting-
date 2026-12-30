"""Backup slides as PDF: one page per slide (the live scene has four), made from the 1920x1080 screenshots."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT / "deck" / "shots" / "1920x1080"
ORDER = "title window twins popular attention problem claim dlinear weights contribution repro data year training clean holes answer live thanks inside fed order b1 b2 b3 b4 b5".split()

files = [f for s in ORDER for f in sorted(SHOTS.glob(f"{s}_*.png"))]
pages = [Image.open(f).convert("RGB") for f in files]
pages[0].save(ROOT / "deck" / "presentation_backup.pdf", save_all=True, append_images=pages[1:], resolution=144, quality=92)
print(len(pages), "pages")
