"""Present the deck like the speaker does: only the Next key, network off, real animations.

Checks: one press opens the whole slide and all its text stands within 2.5 s, the pictures keep moving
after that, Next during the opening finishes it without leaving the slide, the next press moves on,
Previous shows a finished slide, and the live scene lasts 15 to 20 s. Saves film strips of the animations in deck/shots/motion.
"""
import asyncio
import sys
import time
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "deck" / "shots" / "motion"
URL = (ROOT / "deck" / "presentation.html").as_uri()
SLIDES = "title window twins popular attention problem claim dlinear weights contribution repro data year training clean holes answer live thanks inside fed order".split()
STEP = 250  # ms between two pictures
READY = """() => { const s = Reveal.getCurrentSlide(); return [...s.querySelectorAll('h1,h2,.cap,.authors,.me,.keep,text,td,th')].every(e => { if (!e.textContent.trim()) return true;
 for (let n = e; n && n !== s; n = n.parentElement) if (+getComputedStyle(n).opacity < .85 && !n.closest('[data-free]')) return false; return true; }); }"""
DONE = "document.body.dataset.done === '{}'"


async def page_at(ctx, where, errors):
    g = await ctx.new_page()
    g.on("pageerror", lambda e: errors.append(str(e)))
    g.on("request", lambda r: errors.append("network " + r.url) if r.url.startswith("http") else None)
    await g.goto(f"{URL}#/{where}")
    await g.wait_for_function("document.body.dataset.ready")
    return g


async def play(ctx, name, errors):
    g = await page_at(ctx, name, errors)
    t0, n, sizes, ready = time.time(), 0, set(), None
    while not await g.evaluate(DONE.format(name)):
        if n % (4 if name == "live" else 1) == 0:
            sizes.add(await g.screenshot(path=OUT / f"{name}_{n:02d}.png"))
        if ready is None and await g.evaluate(READY):
            ready = await g.evaluate("clock - began")
        n += 1
        await g.wait_for_timeout(STEP)
        if time.time() - t0 > 60:
            errors.append(f"{name} never finished")
            break
    if ready is None and await g.evaluate(READY):
        ready = await g.evaluate("clock - began")
    still_moving = set()
    for _ in range(3):
        still_moving.add(await g.screenshot())
        await g.wait_for_timeout(400)
    seconds = await g.evaluate(f"holdOf('{name}')")
    stayed = await g.evaluate("Reveal.getCurrentSlide().id")
    await g.close()
    return name, round(seconds, 1), round(ready, 1) if ready else 99, len(sizes), stayed == name, len(still_moving) > 1


async def walk(ctx, errors):
    g = await page_at(ctx, "title", errors)
    for i, name in enumerate(SLIDES):
        await g.wait_for_timeout(500)
        if await g.evaluate("Reveal.getCurrentSlide().id") != name:
            errors.append(f"expected {name}")
        await g.keyboard.press("ArrowRight" if i % 2 else "PageDown")  # finish early
        try:
            await g.wait_for_function(DONE.format(name), timeout=8000)
        except Exception:
            errors.append(f"{name}: Next did not finish the animation")
        if await g.evaluate("Reveal.getCurrentSlide().id") != name:
            errors.append(f"{name}: Next skipped the animation")
        if name != SLIDES[-1]:
            await g.keyboard.press("ArrowRight")
    await g.keyboard.press("ArrowLeft")
    await g.wait_for_timeout(400)
    if not await g.evaluate(DONE.format(SLIDES[-2])):
        errors.append("Previous did not show a finished slide")
    await g.close()


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    walk_only = sys.argv[1:] == ["walk"]  # only press the keys; the slides can be checked in parallel runs
    names = [] if walk_only else sys.argv[1:] or SLIDES
    for n in names:
        for old in OUT.glob(f"{n}_*.png"):
            old.unlink()
    errors = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 960, "height": 540}, offline=True)
        gate = asyncio.Semaphore(4)

        async def one(n):
            async with gate:
                return await play(ctx, n, errors)
        tasks = [one(n) for n in names] + ([walk(ctx, errors)] if walk_only or not sys.argv[1:] else [])
        rows = [r for r in await asyncio.gather(*tasks) if r]
        await b.close()
    for r in rows:
        print(f"{r[0]:13} planned {r[1]:5} s, all text after {r[2]:4} s, {r[3]} different pictures, {'keeps moving' if r[5] else 'STANDS STILL'}")
        if r[2] > 2.5 or not r[5]:
            errors.append(f"{r[0]}: text late or no movement afterwards")
        if r[3] < 3 or not r[4]:
            errors.append(f"{r[0]}: did not animate or left the slide")
        if r[0] == "live" and not 15 <= r[1] <= 20:
            errors.append("live scene is not 15 to 20 s")
    print("problems:", errors or "none")
    sys.exit(bool(errors))


if __name__ == "__main__":
    asyncio.run(main())
