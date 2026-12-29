"""Write the number macros and tables from results/, then compile paper/paper.pdf with tectonic.

python scripts/build_paper.py [path to tectonic]
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAPER = ROOT / "paper"
H = (96, 192, 336, 720)
N = json.loads((ROOT / "results" / "numbers.json").read_text(encoding="utf-8"))
MODELS = [("DLinear", "DLinear ($L{=}336$)"), ("DLinear-L96", "DLinear-L96"), ("FEDformer", "FEDformer"),
          ("Seasonal-naive", "Seasonal-naive"), ("Repeat-last", "Repeat-last")]


def write(name, text):
    (PAPER / name).write_text("% made by scripts/build_paper.py, do not edit\n" + text + "\n", encoding="utf-8", newline="\n")


def tex(v):
    return v.replace("-", "$-$").replace(",", "{,}")


def main():
    lines = [r"\makeatletter", r"\newcommand{\N}[1]{\@ifundefined{n@#1}{\errmessage{Unknown number #1}}{\@nameuse{n@#1}}}"]
    lines += [rf"\@namedef{{n@{k}}}{{{tex(v)}}}" for k, v in N.items()]
    lines += [r"\newcommand{\Nabs}[1]{\@ifundefined{a@#1}{\errmessage{Unknown number #1}}{\@nameuse{a@#1}}}"]  # without the sign
    lines += [rf"\expandafter\def\csname a@{k}\endcsname{{{tex(v.lstrip('+-'))}}}" for k, v in N.items()]
    write("numbers.tex", "\n".join(lines + [r"\makeatother"]))

    rows = [rf"{h} & {N[f'etth1.paper.{h}']} & {N[f'etth1.mse.{h}']} $\pm$ {N[f'etth1.sd.{h}']} & {tex(N[f'etth1.diff.{h}'])}\% & "
            rf"{N[f'etth1.original.mse.{h}']} $\pm$ {N[f'etth1.original.sd.{h}']} & {tex(N[f'etth1.original.diff.{h}'])}\% \\" for h in H]
    write("table_etth1.tex", "\n".join([r"\begin{tabular}{@{}rccrcr@{}}", r"\toprule", r"$T$ & Paper & Current & Diff. & Original & Diff. \\",
                                        r"\midrule", *rows, r"\bottomrule", r"\end{tabular}"]))

    out = [r"\begin{tabular}{@{}l" + "ccc" * 4 + "@{}}", r"\toprule",
           " & " + " & ".join(rf"\multicolumn{{3}}{{c}}{{$T={h}$}}" for h in H) + r" \\",
           "Model" + " & MSE & MAE & \\textdegree C" * 4 + r" \\", r"\midrule"]
    best = {(k, h): min(float(N[f"{k}.{m}.{h}"]) for m, _ in MODELS) for k in ("mse", "mae", "temp") for h in H}
    for m, label in MODELS:
        cells = []
        for h in H:
            for k in ("mse", "mae", "temp"):
                v = N[f"{k}.{m}.{h}"]
                cells.append(rf"\textbf{{{v}}}" if float(v) == best[k, h] else v)
        out.append(label + " & " + " & ".join(cells) + r" \\")
    write("table_clean.tex", "\n".join(out + [r"\bottomrule", r"\end{tabular}"]))

    out = [r"\begin{tabular}{@{}l" + "rrr" * 4 + "@{}}", r"\toprule",
           " & " + " & ".join(rf"\multicolumn{{3}}{{c}}{{$T={h}$}}" for h in H) + r" \\", "Model" + r" & 10\% & 20\% & 30\%" * 4 + r" \\"]
    for p, title in (("random", "Random gaps"), ("outage", "24-hour outages (additional test)")):
        out += [r"\midrule", rf"\multicolumn{{13}}{{@{{}}l}}{{\emph{{{title}}}}} \\"]
        out += [label + " & " + " & ".join(tex(N[f"rise.{p}.{m}.{h}.{r}"]) for h in H for r in (10, 20, 30)) + r" \\" for m, label in MODELS]
    write("table_missing.tex", "\n".join(out + [r"\bottomrule", r"\end{tabular}"]))

    r = subprocess.run([sys.argv[1] if len(sys.argv) > 1 else "tectonic", "-X", "compile", "--keep-logs", "paper.tex"], cwd=PAPER,
                       capture_output=True, text=True, encoding="utf-8")
    print("\n".join(x for x in r.stderr.splitlines() if "rror" in x or "undefined" in x or "Overfull" in x or "Citation" in x) or "no LaTeX errors")
    sys.exit(r.returncode)


if __name__ == "__main__":
    main()
