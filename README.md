# Do Simple Linear Forecasters Still Win in the Desert?

This project reproduces DLinear (Zeng et al., AAAI 2023) and tests it on weather data from the Cholistan desert, with complete inputs and with simulated sensor failure.
Muhammad Salman Iqbal, MS Robotics & AI, NUST. Track A project.

RESULTS_BLOCK

## What is where

| Path | Content |
|---|---|
| [paper/paper.pdf](paper/paper.pdf) | IEEE-format paper |
| [deck/presentation.html](deck/presentation.html) | Slides, one offline file. Arrow keys move, S opens speaker notes, T shows a timer. PDF backup: `deck/presentation_backup.pdf` |
| [docs/SCRIPT.pdf](docs/SCRIPT.pdf), [docs/QA_PREP.pdf](docs/QA_PREP.pdf) | Speaker script, and questions with answers |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Every choice and correction, with the reason |
| [PROPOSAL.md](PROPOSAL.md) | The proposal, unchanged |
| `desert/` | Shared test windows, masks, scoring and model wrappers |
| `results/` | All scores, tables and figures |
| `notebooks/` | Colab notebook for FEDformer |
| `third_party/` | The authors' code, with my small changes visible in git |

## Reproduce

Python 3.12. Everything except FEDformer training runs on a laptop CPU.

```
python -m venv .venv
.venv\Scripts\activate          # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
playwright install chromium     # only needed to take slide screenshots
```

**1. ETTh1 reproduction**

```
python scripts/download_etth1.py
python scripts/run_etth1.py
python scripts/make_phase1_table.py
python scripts/verify_etth1.py
python scripts/diagnose_etth1.py
```

**2. Cholistan.** The data is in the repository. `scripts/download_cholistan.py` downloads it again.

```
python scripts/train_dlinear_cholistan.py
python scripts/evaluate_cholistan.py
```

FEDformer needs a GPU: run [notebooks/train_fedformer_colab.ipynb](notebooks/train_fedformer_colab.ipynb) on a Colab T4 (several hours). It saves after every run and can resume.

**3. Tables, figures, paper, slides and documents**

```
python scripts/make_results.py
python scripts/make_deck_data.py        # needs the trained DLinear models from step 2
python scripts/make_numbers.py
python scripts/build_paper.py           # needs tectonic
python scripts/build_deck.py
python scripts/shoot_deck.py
python scripts/make_deck_pdf.py
python scripts/make_documents.py
python -m pytest tests
```

The scores are in the repository, so step 3 (except `make_deck_data.py`) works without any training.

## Credits and licences

- **Model and training code:** [cure-lab/LTSF-Linear](https://github.com/cure-lab/LTSF-Linear), Apache 2.0, with its `FEDformer/` folder under MIT. See [third_party/README.md](third_party/README.md).
- **Cholistan data:** [Open-Meteo](https://open-meteo.com/) Historical Weather API, CC BY 4.0. It is reanalysis data, not readings from a sensor. I changed only the column order and the file format.
- **ETTh1:** [zhouhaoyi/ETDataset](https://github.com/zhouhaoyi/ETDataset), CC BY-ND 4.0, downloaded and not redistributed.
- **Map outline:** [Natural Earth](https://www.naturalearthdata.com/), public domain.
- **Slides:** reveal.js (MIT), Apache ECharts (Apache 2.0), GSAP ([standard licence](https://gsap.com/standard-license)), Hedvig Letters Serif and Instrument Sans (SIL OFL). Licence texts are in `deck/lib/`.
- **My own work:** `desert/`, `scripts/`, `tests/`, the Cholistan data set-up, the missing-value tests, the paper and the slides.
- **AI assistance:** an AI coding assistant (Claude) helped write the code, run the experiments and draft the texts.

**Skills profile:** _link to be added by the author._
