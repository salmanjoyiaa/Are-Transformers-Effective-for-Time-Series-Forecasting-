"""Every number in the paper, slides, script and Q&A must come from results/.

Texts hold {{key}} or \\N{key} instead of results. These tests check that (1) numbers.json is up to
date, (2) all keys exist, and (3) no decimal number was typed by hand, except the settings listed here.
"""
import json
import re
import sys

import pytest

from desert.data import ROOT

sys.path.insert(0, str(ROOT / "scripts"))
from build_deck import ORDER, laptop_only  # noqa: E402
from make_numbers import collect, fill  # noqa: E402

NUMBERS = json.loads((ROOT / "results" / "numbers.json").read_text(encoding="utf-8"))
TEXTS = ["deck/src/script.json", "docs/src/qa.json", "deck/src/slides.html"]
TEX = ["paper.tex", "abstract.tex", "results_text.tex", "conclusion.tex"]
# Settings and coordinates, not results: learning rates, Apache licence version, place, the 0.5% bound (tested below)
ALLOWED = {"0.0001", "0.005", "2.0", "4.0", "28.77", "71.33"}


def test_numbers_file_is_up_to_date():
    assert collect() == NUMBERS


@pytest.mark.parametrize("name", TEXTS)
def test_plain_texts(name):
    text = (ROOT / name).read_text(encoding="utf-8")
    fill(text, NUMBERS)  # raises KeyError for an unknown key
    typed = set(re.findall(r"(?<![\w.])\d+\.\d+(?![\w.])", re.sub(r"\{\{[^}]+\}\}", "", text)))
    assert typed <= ALLOWED, typed - ALLOWED


def test_slide_code_reads_results_from_data():
    text = (ROOT / "deck" / "src" / "scenes.js").read_text(encoding="utf-8")
    copy = text[text.index("const COPY"):text.index("};", text.index("const COPY"))]
    fill(copy, NUMBERS)
    assert not re.findall(r"\d+\.\d+", re.sub(r"\{\{[^}]+\}\}", "", copy))


@pytest.mark.parametrize("name", TEX)
def test_paper(name):
    text = (ROOT / "paper" / name).read_text(encoding="utf-8")
    keys = [k for k in re.findall(r"\\N(?:abs)?\{([^}]+)\}", text) if k != "..."]
    assert not [k for k in keys if k not in NUMBERS]
    text = re.sub(r"\\(N|Nabs|includegraphics(\[[^]]*\])?|setlength\{[^}]*\})\{[^}]*\}|^%.*$", "", text, flags=re.M)
    typed = set(re.findall(r"(?<![\w.])\d+\.\d+(?!\w)", text))
    assert typed <= ALLOWED | {"0.5"}, typed


def test_built_files_hold_the_same_numbers():
    deck = (ROOT / "deck" / "presentation.html").read_text(encoding="utf-8")
    assert "{{" not in re.sub(r"<script>.*?</script>", "", deck, flags=re.S)
    data = json.loads(deck[deck.index("window.DATA=") + 12:deck.index(";</script>", deck.index("window.DATA="))])
    fresh = json.loads((ROOT / "results" / "deck_data.json").read_text(encoding="utf-8"))
    assert {k: v for k, v in data.items() if k != "map"} == laptop_only(fresh)
    macros = (ROOT / "paper" / "numbers.tex").read_text(encoding="utf-8")
    assert macros.count("@namedef") == len(NUMBERS)


def test_deck_data_equals_summary():
    import pandas as pd
    s = pd.read_csv(ROOT / "results" / "cholistan" / "summary.csv")
    rows = json.loads((ROOT / "results" / "deck_data.json").read_text())["summary"]
    key = lambda r: (r["pattern"], r["model"], r["pred_len"], round(r["rate"], 1))  # noqa: E731
    table = {key(r): r for r in s.to_dict("records")}
    assert len(rows) == len(table)
    for r in rows:
        assert abs(r["mse_mean"] - table[key(r)]["mse_mean"]) < 1e-3
        assert abs(r["rise_pct_mean"] - table[key(r)]["rise_pct_mean"]) < .06


def test_text_claims_about_ranges():
    assert abs(float(NUMBERS["etth1.diff.96"])) <= .5
    assert max(abs(float(NUMBERS[f"etth1.original.diff.{h}"])) for h in (96, 192, 336, 720)) == float(NUMBERS["etth1.original.diff.720"])
    assert max(float(NUMBERS[f"etth1.diff.{h}"]) for h in (96, 192, 336, 720)) == float(NUMBERS["etth1.diff.336"])


def test_talk_fits_the_seven_minute_slot():
    talk = json.loads((ROOT / "deck" / "src" / "script.json").read_text(encoding="utf-8"))
    assert talk["limit"] == 420 and sum(s["seconds"] for s in talk["slides"] if not s.get("backup")) <= talk["limit"] - 20
    main = [s["id"] for s in talk["slides"] if not s.get("backup")]
    assert main == ORDER[:len(main)]  # the script follows the slides


def test_talk_shows_only_laptop_results():
    data = laptop_only(json.loads((ROOT / "results" / "deck_data.json").read_text(encoding="utf-8")))
    assert "fedformer" not in data
    assert not [r for k in ("summary", "per_variable", "curves") for r in data[k] if r["model"] == "FEDformer"]
    assert not [r for r in data["differences"] if "FEDformer" in r["other"]]
    keys = " ".join(re.findall(r"\{\{[^}]+\}\}", "".join((ROOT / f"deck/src/{n}").read_text(encoding="utf-8") for n in ("scenes.js", "script.json", "slides.html"))))
    assert set(re.findall(r"[\w.:]*FEDformer[\w.]*", keys)) <= {"params.FEDformer.m"}  # its size, not a result
    logs = list((ROOT / "runs" / "cholistan").glob("DLinear_*/log.txt"))
    assert all("Use CPU" in f.read_text(encoding="utf-8") for f in logs)
