"""Build docs/SCRIPT.md, docs/SCRIPT.pdf and docs/QA_PREP.pdf.

The words come from deck/src/script.json and docs/src/qa.json. Numbers like {{mse.DLinear.96}}
are filled from results/numbers.json. Slide pictures come from scripts/shoot_deck.py.
"""
import json
import re
import sys
from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image as PILImage
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Image, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from make_numbers import fill  # noqa: E402

DOCS = ROOT / "docs"
SHOTS = ROOT / "deck" / "shots" / "1920x1080"
FONTS = Path(__import__("matplotlib").get_data_path()) / "fonts" / "ttf"
BLUE, INK, GREY, PALE = (HexColor(c) for c in ("#0B2A6F", "#0C0C0E", "#5A5E68", "#DFE4EC"))


def style(name, size, lead, **k):
    return ParagraphStyle(name, fontName=k.pop("font", "Body"), fontSize=size, leading=lead, textColor=k.pop("color", INK), alignment=TA_LEFT, **k)


def setup():
    pdfmetrics.registerFont(TTFont("Body", FONTS / "DejaVuSans.ttf"))
    pdfmetrics.registerFont(TTFont("Bold", FONTS / "DejaVuSans-Bold.ttf"))
    pdfmetrics.registerFontFamily("Body", normal="Body", bold="Bold", italic="Body", boldItalic="Bold")
    return {"h1": style("h1", 17, 22, font="Bold", color=BLUE, spaceAfter=6), "h2": style("h2", 11, 15, font="Bold", color=BLUE, spaceBefore=8, spaceAfter=3),
            "p": style("p", 9.6, 14.2, spaceAfter=5), "small": style("small", 8.2, 11.6, color=GREY), "q": style("q", 8.7, 11.6, font="Bold", spaceBefore=5),
            "a": style("a", 8.5, 11.8, spaceAfter=2), "cell": style("cell", 8.2, 11)}


def footer(title):
    def draw(c, d):
        c.setFont("Body", 7.5), c.setFillColor(GREY)
        c.drawString(18 * mm, 10 * mm, title), c.drawRightString(A4[0] - 18 * mm, 10 * mm, str(d.page))
    return draw


def build(path, title, story, margin=18):
    d = SimpleDocTemplate(str(path), pagesize=A4, leftMargin=margin * mm, rightMargin=margin * mm, topMargin=15 * mm, bottomMargin=17 * mm,
                          title=title, author="Muhammad Salman Iqbal")
    d.build(story, onFirstPage=footer(title), onLaterPages=footer(title))
    print(path.name, d.page, "pages")


def thumb(slide_id, step):
    """The finished slide, made smaller."""
    src = SHOTS / f"{slide_id}_{step}.png"
    small = SHOTS / "small" / f"{slide_id}.jpg"
    small.parent.mkdir(exist_ok=True)
    PILImage.open(src).convert("RGB").resize((960, 540), PILImage.LANCZOS).save(small, quality=88)
    return Image(str(small), width=88 * mm, height=49.5 * mm)


def spoken(s):
    """Words said aloud on one slide, without the [actions]."""
    return len(re.sub(r"\[[^\]]*\]", "", " ".join(s["say"] + [s["transition"]])).split())


def script(numbers, st):
    data = json.loads((ROOT / "deck" / "src" / "script.json").read_text(encoding="utf-8"))
    main = [s for s in data["slides"] if not s.get("backup")]
    extra = [s for s in data["slides"] if s.get("backup")]
    total = sum(s["seconds"] for s in main)
    count = sum(spoken(s) for s in main)
    head = f"{total // 60} min {total % 60:02d} s, {count} spoken words, about {data['wpm']} words per minute."
    how = ("Press <b>Next</b> (right arrow, space or clicker) once per slide. The whole slide opens in about two seconds, and its pictures keep moving while you speak, so take your time. "
           "Words in [square brackets] are actions, not speech. Keys: R plays the slide again, S opens these notes on your screen, T shows a timer.")
    md = ["# Speaker script", "", head, "", re.sub("</?b>", "**", how), "", "Made by `scripts/make_documents.py`; edit `deck/src/script.json` instead.", ""]
    story = [Paragraph("Speaker script", st["h1"]), Paragraph(head + " " + how, st["p"]),
             Paragraph("<b>How to memorise it:</b> (1) Learn the first words and the key idea of each slide, on the last page. (2) Read each slide aloud three times, then say it without looking. (3) Learn the \"Next\" sentence, because it carries you to the next slide. (4) Practise the whole talk twice with the timer (key T). You do not need to say every word exactly.", st["p"])]
    clock, sheet = 0, []
    order = re.findall(r'<section id="(\w+)"', (ROOT / "deck" / "src" / "slides.html").read_text(encoding="utf-8"))
    for s in main + extra:
        if extra and s is extra[0]:
            md += ["# Backup slides", "", "Open one only if somebody asks.", ""]
            story += [PageBreak(), Paragraph("Backup slides: open one only if somebody asks", st["h1"])]
        i = order.index(s["id"]) + 1
        say = [escape(fill(b, numbers)) for b in s["say"]]
        nxt, key = escape(fill(s["transition"], numbers)), escape(fill(s["key"], numbers))
        end = clock + s["seconds"]
        when = f"{s['seconds']} seconds, from {clock // 60}:{clock % 60:02d} to {end // 60}:{end % 60:02d}"
        if s.get("backup"):
            when = f"about {s['seconds']} seconds"
        else:
            clock = end
            sheet.append((i, s["title"], re.split(r"(?<=[.:?])\s", re.sub(r"^\[[^\]]*\]\s*", "", say[0]))[0], key))
        md += [f"## {i}. {s['title']}", "", f"*{when}*", "", f"**Remember:** {key}", "", f"**Point at:** {s['point']}", ""]
        for k, b in enumerate(say):
            md += [b.replace("&amp;", "&"), ""]
        body = [Paragraph(re.sub(r"(\[[^\]]+\])", r"<font color='#5A5E68'>\1</font>", b), st["p"]) for k, b in enumerate(say)]
        if s.get("words"):
            md += ["**Words to know:** " + "; ".join(f"{a} = {b}" for a, b in s["words"]) + ".", ""]
            body.append(Paragraph("<b>Words to know:</b> " + "; ".join(f"<b>{escape(a)}</b>: {escape(b)}" for a, b in s["words"]) + ".", st["small"]))
        if s.get("demo"):
            md += ["**Demo steps**", ""] + [f"{k}. {x}" for k, x in enumerate(s["demo"], 1)] + [""]
            body += [Paragraph("<b>Demo steps</b>", st["p"])] + [Paragraph(f"{k}. {escape(x)}", st["a"]) for k, x in enumerate(s["demo"], 1)]
        if nxt:
            md += [f"**Next:** {nxt}", ""]
            body.append(Paragraph(f"<b>Next:</b> {nxt}", st["p"]))
        last = max(int(f.stem.split("_")[1]) for f in SHOTS.glob(s["id"] + "_*.png"))
        side = [Paragraph(f"<b>Remember:</b> {key}", st["p"]), Paragraph(f"<b>Point at:</b> {escape(s['point'])}", st["p"])]
        top = Table([[thumb(s["id"], last), side]], colWidths=[93 * mm, 81 * mm])
        top.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0)]))
        story.append(KeepTogether([Paragraph(f"{i}. {s['title']}", st["h2"]), Paragraph(when, st["small"]), Spacer(1, 4), top, Spacer(1, 4), *body, Spacer(1, 8)]))
    md += ["## Memory sheet", "", "| Slide | First words | Key idea |", "|---|---|---|"] + [f"| {i}. {t} | {f} | {k} |" for i, t, f, k in sheet]
    rows = Table([[Paragraph(f"<b>{i}. {escape(t)}</b>", st["cell"]), Paragraph(f, st["cell"]), Paragraph(k, st["cell"])] for i, t, f, k in sheet], colWidths=[46 * mm, 66 * mm, 62 * mm])
    rows.setStyle(TableStyle([("LINEBELOW", (0, 0), (-1, -1), .4, PALE), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("VALIGN", (0, 0), (-1, -1), "TOP"), ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
    story += [PageBreak(), Paragraph("Memory sheet: slide, first words, key idea", st["h1"]), rows]
    (DOCS / "SCRIPT.md").write_text("\n".join(md) + "\n", encoding="utf-8", newline="\n")
    build(DOCS / "SCRIPT.pdf", "Speaker script", story)
    return total, count


def qa(numbers, st):
    d = json.loads(fill((DOCS / "src" / "qa.json").read_text(encoding="utf-8"), numbers))
    P = lambda t, s="a": Paragraph(t, st[s])  # noqa: E731
    story = [P("Questions and answers", "h1"), P("The project on one page", "h2")] + [P(t) for t in d["summary"]]
    rows = [[P(f"<b>{c}</b>", "cell") for c in d["table"][0]]] + [[P(c, "cell") for c in r] for r in d["table"][1:]]
    t = Table(rows, colWidths=[64 * mm] + [(178 - 64) / (len(rows[0]) - 1) * mm] * (len(rows[0]) - 1))
    t.setStyle(TableStyle([("LINEBELOW", (0, 0), (-1, 0), 1, INK), ("LINEBELOW", (0, 1), (-1, -1), .4, PALE), ("LEFTPADDING", (0, 0), (-1, -1), 0),
                           ("TOPPADDING", (0, 0), (-1, -1), 2.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 2.5)]))
    story += [Spacer(1, 4), t, Spacer(1, 4)] + [P(x) for x in d["after_table"]] + [PageBreak()]
    n = 0
    for part in ("likely", "hard", "paper"):
        story.append(P({"likely": "Likely questions", "hard": "Hard questions", "paper": "Only if somebody asks about FEDformer in the written paper"}[part], "h2"))
        for q, a in d[part]:
            n += 1
            story.append(KeepTogether([P(f"{n}. {q}", "q"), P(a)]))
    story.append(P("Small glossary", "h2"))
    story += [P(f"<b>{w}:</b> {m}") for w, m in d["glossary"]]
    story += [P("Quiz: test yourself", "h2")] + [P(f"<b>{i}.</b> {q}") for i, (q, _) in enumerate(d["quiz"], 1)]
    story += [P("Quiz answers", "h2")] + [P(f"<b>{i}.</b> {a}") for i, (_, a) in enumerate(d["quiz"], 1)]
    build(DOCS / "QA_PREP.pdf", "Questions and answers", story, margin=16)


if __name__ == "__main__":
    numbers = json.loads((ROOT / "results" / "numbers.json").read_text(encoding="utf-8"))
    styles = setup()
    print("seconds %d, words %d" % script(numbers, styles))
    if (DOCS / "src" / "qa.json").exists():
        qa(numbers, styles)
