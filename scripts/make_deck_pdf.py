"""Backup slides as PDF: one page per slide (the live scene has four), made from the 1920x1080 screenshots."""
from pathlib import Path

from build_deck import ORDER
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT / "deck" / "shots" / "1920x1080"

files = [f for s in ORDER for f in sorted(SHOTS.glob(f"{s}_*.png"))]
pages = [Image.open(f).convert("RGB") for f in files]
pages[0].save(ROOT / "deck" / "presentation_backup.pdf", save_all=True, append_images=pages[1:], resolution=144, quality=92)
print(len(pages), "pages")
