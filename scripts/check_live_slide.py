"""Use every control of the live slide with the network off, in a real browser, and report what changed."""
import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "deck" / "shots" / "live"


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        g = await (await b.new_context(viewport={"width": 1920, "height": 1080}, offline=True)).new_page()
        errors = []
        g.on("pageerror", lambda e: errors.append(str(e)))
        await g.goto((ROOT / "deck" / "presentation.html").as_uri() + "#/live")
        await g.wait_for_timeout(1500)
        state = lambda: g.evaluate("(() => { const s = Scenes.live; return { at:s.at, rate:s.rate, outage:s.outage, playing:!!s.on, fed:!!s.fed, miss:s.err.textContent, fedMiss:s.ferr.textContent, slide:Reveal.getCurrentSlide().id }; })()")  # noqa: E731
        start = await state()
        await g.keyboard.press("g"), await g.keyboard.press("g"), await g.keyboard.press("g")
        gaps = await state()
        await g.screenshot(path=OUT / "gaps.png")
        await g.keyboard.press("o")
        outage = await state()
        await g.screenshot(path=OUT / "outage.png")
        await g.keyboard.press("o"), await g.keyboard.press("g"), await g.keyboard.press("f")
        fed = await state()
        await g.screenshot(path=OUT / "fedformer.png")
        await g.click("#lv-play")
        await g.wait_for_timeout(1500)
        played = await state()
        box = await g.locator("#lv-date").bounding_box()
        await g.mouse.click(box["x"] + box["width"] * .8, box["y"] + box["height"] / 2)
        dragged = await state()
        fps = await g.evaluate("(() => { const s = Scenes.live, t = performance.now(); for (let i = 0; i < 200; i++) s.set({ at:i * 9 }); return 200000 / (performance.now() - t); })()")
        await g.keyboard.press("ArrowRight")
        await g.wait_for_timeout(300)
        left = await state()
        await b.close()
    for n, v in dict(start=start, gaps=gaps, outage=outage, fed=fed, played=played, dragged=dragged, left=left).items():
        print(n, v)
    print("model runs per second", round(fps), "errors", errors)
    ok = [start["slide"] == "live", gaps["rate"] == 30, outage["outage"], gaps["miss"] != outage["miss"], fed["fed"], played["playing"], played["at"] > fed["at"],
          dragged["at"] > played["at"], not dragged["playing"], left["slide"] == "thanks", not left["playing"], not errors]
    print("all checks passed" if all(ok) else f"FAILED {ok}")
    sys.exit(not all(ok))


if __name__ == "__main__":
    asyncio.run(main())
