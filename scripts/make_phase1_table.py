"""Phase 1: compare my DLinear results with the paper. Reads and writes results/ only."""
from pathlib import Path

import pandas as pd

RES = Path(__file__).resolve().parents[1] / "results"
LIMIT = 5.0  # percent; a larger MSE gap means stop and investigate


def main():
    runs = pd.read_csv(RES / "etth1" / "runs.csv")
    paper = pd.read_csv(RES / "paper_table2_etth1.csv").query("model == 'DLinear'").set_index("pred_len")
    g = runs.groupby("pred_len")
    if not (g["seed"].nunique() == 3).all() or len(g) != 4:
        raise SystemExit("expected 3 seeds at 4 horizons")
    t = pd.DataFrame({
        "paper_mse": paper["mse"], "my_mse_mean": g["mse"].mean(), "my_mse_std": g["mse"].std(ddof=1),
        "paper_mae": paper["mae"], "my_mae_mean": g["mae"].mean(), "my_mae_std": g["mae"].std(ddof=1)})
    t["mse_diff_pct"] = 100 * (t["my_mse_mean"] / t["paper_mse"] - 1)
    t["mae_diff_pct"] = 100 * (t["my_mae_mean"] / t["paper_mae"] - 1)
    t["worst_seed_mse_diff_pct"] = (100 * (runs.set_index("pred_len")["mse"] / paper["mse"].reindex(runs["pred_len"]) - 1)
                                    .abs()).groupby(level=0).max()
    t.index.name = "pred_len"
    t.to_csv(RES / "etth1" / "comparison.csv", float_format="%.6f", lineterminator="\n")

    lines = ["| Horizon | Paper MSE | My MSE (mean ± std) | Diff | Paper MAE | My MAE (mean ± std) | Diff |",
             "|---|---|---|---|---|---|---|"]
    for h, r in t.iterrows():
        lines.append(f"| {h} | {r.paper_mse:.3f} | {r.my_mse_mean:.3f} ± {r.my_mse_std:.3f} | {r.mse_diff_pct:+.1f}% "
                     f"| {r.paper_mae:.3f} | {r.my_mae_mean:.3f} ± {r.my_mae_std:.3f} | {r.mae_diff_pct:+.1f}% |")
    (RES / "etth1" / "comparison.md").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print("\n".join(lines))
    print(t[["mse_diff_pct", "worst_seed_mse_diff_pct"]].round(2))
    bad = t[t["mse_diff_pct"].abs() > LIMIT]
    print("5% rule:", "PASS" if bad.empty else f"INVESTIGATE horizons {list(bad.index)}")


if __name__ == "__main__":
    main()
