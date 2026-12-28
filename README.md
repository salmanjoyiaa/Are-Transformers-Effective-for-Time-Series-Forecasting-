# Do Simple Linear Forecasters Still Win in the Desert?

Reproducing DLinear (Zeng et al., AAAI 2023) and testing it on Cholistan weather data with missing values.
Muhammad Salman Iqbal, MS Robotics & AI, NUST. See [PROPOSAL.md](PROPOSAL.md) and [docs/DECISIONS.md](docs/DECISIONS.md).

**Status:** Phase 1 (reproduction on ETTh1). The Cholistan experiments have not been run yet.

## Reproduce Phase 1

Python 3.12, CPU only.

```
python -m venv .venv
.venv\Scripts\activate          # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python scripts/download_etth1.py
python scripts/run_etth1.py
python scripts/make_phase1_table.py
python scripts/verify_etth1.py
python scripts/diagnose_etth1.py
```

Results: [results/etth1/comparison.md](results/etth1/comparison.md). Per-seed values: `results/etth1/runs.csv`.

## Credits and licences

- Model and training code: [cure-lab/LTSF-Linear](https://github.com/cure-lab/LTSF-Linear), Apache 2.0, with its `FEDformer/` folder under MIT. Details in [third_party/README.md](third_party/README.md).
- ETTh1: [zhouhaoyi/ETDataset](https://github.com/zhouhaoyi/ETDataset), CC BY-ND 4.0, downloaded and not redistributed.
