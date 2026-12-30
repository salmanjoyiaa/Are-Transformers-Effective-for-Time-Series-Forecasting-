"""Screenshot every finished slide (and four moments of the live scene) with the network blocked, and check the text.

python scripts/shoot_deck.py [--size 1920x1080] [--animated] [--slides title why]
--animated lets each slide play by itself and takes the last picture when it is done;
the default shows the finished slide at once.
"""
import argparse
import asyncio
import json
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
CHECK = """() => { const s = Reveal.getCurrentSlide(), k = Reveal.getScale(), out = [], boxes = [];
 const seen = e => { for (let n = e; n && n !== s; n = n.parentElement) { const c = getComputedStyle(n); if (+c.opacity < .3 || c.visibility === 'hidden') return false; } return true; };
 s.querySelectorAll('h1,h2,.cap,.authors,.me b,.me small,.foot,.pageno,text,td,th').forEach(e => { if (!e.textContent.trim() || !seen(e)) return; const r = e.getBoundingClientRect(), o = document.querySelector('.slides').getBoundingClientRect();
  const b = { t:e.textContent.slice(0, 40), x:(r.left - o.left) / k, y:(r.top - o.top) / k, w:r.width / k, h:r.height / k }, f = parseFloat(getComputedStyle(e).fontSize); boxes.push(b);
  if (f < 24) out.push('small ' + f + ': ' + b.t); if (b.x < 0 || b.y < 0 || b.x + b.w > 1921 || b.y + b.h > 1081) out.push('outside: ' + b.t + ' ' + [b.x, b.y, b.w, b.h].map(Math.round)); });
 for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j], w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (w > 4 && h > 9) out.push('overlap: ' + a.t + ' | ' + b.t); }
 const words = [...s.querySelectorAll('.cap,.authors,.me,.foot,text')].filter(seen).map(e => e.textContent).join(' ').split(/\\s+/).filter(w => /[a-zA-Z]{2}/.test(w)).length; return { out, words }; }"""


async def shoot(browser, size, ids, animated, out):
    w, h = map(int, size.split("x"))
    ctx = await browser.new_context(viewport={"width": w, "height": h}, offline=True)
    page = await ctx.new_page()
    errors, calls = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("request", lambda r: calls.append(r.url) if r.url.startswith("http") else None)
    report = {}
    url = (ROOT / "deck" / "presentation.html").as_uri()
    for i in ids:
        n = 1
        step = 0
        while step < n:
            await page.goto("about:blank")
            await page.goto(f"{url}{'' if animated else f'?still&step={step}'}#/{i}")
            await page.wait_for_function("document.body.dataset.ready")
            if animated:
                await page.wait_for_function("document.body.dataset.done === Reveal.getCurrentSlide().id", timeout=60000)
            else:
                n = await page.evaluate("Scenes[Reveal.getCurrentSlide().id].moments || 1")
            await page.wait_for_timeout(150)
            await page.screenshot(path=out / f"{i}_{step}.png")
            report[f"{i}_{step}"] = await page.evaluate(CHECK)
            step += 1
    await ctx.close()
    return report, errors, calls


async def main():
    p = argparse.ArgumentParser()
    p.add_argument("--size", default="1920x1080")
    p.add_argument("--animated", action="store_true")
    p.add_argument("--slides", nargs="+", default="title window twins popular attention problem claim dlinear weights contribution repro data year training clean holes answer live thanks inside fed order b1 b2 b3 b4 b5".split())
    a = p.parse_args()
    out = ROOT / "deck" / "shots" / (a.size + ("_animated" if a.animated else ""))
    out.mkdir(parents=True, exist_ok=True)
    for i in a.slides:  # old pictures must not end up in the PDFs
        for old in out.glob(f"{i}_*.png"):
            old.unlink()
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        parts = [a.slides[i::4] for i in range(4) if a.slides[i::4]]
        done = await asyncio.gather(*(shoot(browser, a.size, ids, a.animated, out) for ids in parts))
        await browser.close()
    for report, errors, calls in done:
        for k, v in report.items():
            print(k, f"{v['words']} words", json.dumps(v["out"], ensure_ascii=False) if v["out"] else "ok")
        for e in errors:
            print("JS ERROR", e)
        for c in calls:
            print("NETWORK", c)


if __name__ == "__main__":
    asyncio.run(main())
