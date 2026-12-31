"""Build deck/presentation.html: one file with all libraries, fonts, data and notes inside."""
import base64
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from make_numbers import fill  # noqa: E402

SRC = ROOT / "deck" / "src"
LIB = ROOT / "deck" / "lib"
ORDER = re.findall(r'<section id="(\w+)"', (SRC / "slides.html").read_text(encoding="utf-8"))  # every slide, in the order of the talk


def font(name, file, weight):
    data = base64.b64encode((LIB / file).read_bytes()).decode()
    return f'@font-face{{font-family:"{name}";font-weight:{weight};src:url(data:font/woff2;base64,{data}) format("woff2");}}'


def js(p):
    return "<script>" + p.read_text(encoding="utf-8").replace("</script", "<\\/script") + "</script>"


def notes(item):
    """Speaker notes for one slide, taken from the same file as docs/SCRIPT.md."""
    parts = []
    for block in item["say"]:
        parts.append("<p>" + html.escape(block) + "</p>")
    return f'<aside class="notes"><p><b>{item["seconds"]} s</b></p>{"".join(parts)}<p><i>Next: {html.escape(item["transition"])}</i></p></aside>'


def laptop_only(data):
    """The talk shows only what I ran on my laptop. FEDformer was trained on a graphics card, so its results stay in the paper."""
    data = {k: v for k, v in data.items() if k != "fedformer"}
    for k in ("summary", "per_variable", "curves"):
        data[k] = [r for r in data[k] if r["model"] != "FEDformer"]
    data["differences"] = [r for r in data["differences"] if "FEDformer" not in r["other"]]
    return data


def main():
    numbers = json.loads((ROOT / "results" / "numbers.json").read_text(encoding="utf-8"))
    data = laptop_only(json.loads((ROOT / "results" / "deck_data.json").read_text()))
    data["map"] = json.loads((SRC / "map.json").read_text())
    live = json.dumps({k: v for k, v in json.loads((ROOT / "results" / "live_model.json").read_text()).items() if k != "fedformer"})
    land = {f.stem: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode() for f in sorted((SRC / "land").glob("*.webp"))}
    script = {s["id"]: s for s in json.loads(fill((SRC / "script.json").read_text(encoding="utf-8"), numbers))["slides"]} if (SRC / "script.json").exists() else {}
    page = (SRC / "slides.html").read_text(encoding="utf-8")
    page = re.sub(r"<!-- notes:(\w+) -->", lambda m: notes(script[m[1]]) if m[1] in script else "", page)
    css = "\n".join([font("Hedvig Letters Serif", "hedvig-letters-serif-latin-400-normal.woff2", 400),
                     font("Instrument Sans Variable", "instrument-sans-latin-wght-normal.woff2", "400 700"),
                     (LIB / "reveal.css").read_text(encoding="utf-8"), (SRC / "deck.css").read_text(encoding="utf-8")])
    out = page.replace("/*CSS*/", css)
    libs = "".join(js(LIB / f) for f in ("reveal.js", "notes.js", "gsap.min.js", "echarts.min.js"))
    code = libs + f"<script>window.DATA={json.dumps(data, separators=(',', ':'))};</script>" + f"<script>window.LIVE={live};window.LAND={json.dumps(land)};</script>" + js(SRC / "live.js") + js(SRC / "desert.js") + js(SRC / "engine.js") + "<script>" + fill((SRC / "scenes.js").read_text(encoding="utf-8"), numbers) + "</script>"
    out = out.replace("<!--JS-->", code)
    if re.search(r'(?:src|href)="https?://', out.split("<!--deck-end-->")[0]):
        print("warning: external reference in slides", file=sys.stderr)
    target = ROOT / "deck" / "presentation.html"
    target.write_text(out, encoding="utf-8", newline="\n")
    print(target, round(target.stat().st_size / 1e6, 2), "MB")



if __name__ == "__main__":
    main()
