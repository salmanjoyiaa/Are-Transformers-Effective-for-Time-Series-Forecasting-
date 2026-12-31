# Do Simple Linear Forecasters Still Win in the Desert?

This project reproduces DLinear (Zeng et al., AAAI 2023) and tests it on weather data from the Cholistan desert, with complete inputs and with simulated sensor failure.
Muhammad Salman Iqbal, MS Robotics & AI, NUST. Track A project.

## Results in short

Test MSE on clean Cholistan data (lower is better):

| Model | 96 h | 192 h | 336 h | 720 h |
|---|---|---|---|---|
| DLinear, 336 h input | 0.289 | 0.338 | 0.373 | 0.432 |
| DLinear, 96 h input | 0.306 | 0.362 | 0.402 | 0.461 |
| FEDformer, 96 h input | 0.300 | 0.348 | 0.411 | 0.450 |
| Same as yesterday | 0.415 | 0.496 | 0.549 | 0.636 |
| Last value | 0.974 | 1.059 | 1.117 | 1.206 |

- **Reproduction:** with the authors' original recipe, DLinear on ETTh1 is within 2.0% of the paper. Their current script gives up to 7.3% more error.
- **Clean data:** DLinear has the lowest MSE at every horizon, but the gap to FEDformer is statistically clear only at 336 hours.
- **Same 96 hours of input:** no clear winner.
- **Temperature alone:** FEDformer is best (2.08 °C against 2.15 °C at 96 hours).
- **Simulated sensor failure, 30% missing, 96 hours ahead:** random gaps cost less than 1%. Day-long outages cost +25.5% (DLinear) and +38.3% (FEDformer).
- FEDformer has three training seeds at 96 and 192 hours and two at 336 and 720, because the Colab session ended early. See [docs/DECISIONS.md](docs/DECISIONS.md), D32.

## What is where

| Path | Content |
|---|---|
| [paper/paper.pdf](paper/paper.pdf) | IEEE-format paper |
| [deck/presentation.html](deck/presentation.html) | Slides for a 7-minute talk, one offline file. Arrow keys move, S opens speaker notes, T shows a timer. PDF backup: `deck/presentation_backup.pdf` |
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
python scripts/verify_results.py        # optional: calculates the DLinear results again with separate code
```

FEDformer needs a GPU: run [notebooks/train_fedformer_colab.ipynb](notebooks/train_fedformer_colab.ipynb) on a Colab T4 (several hours). It saves after every run and can resume.

**3. Tables, figures, paper, slides and documents**

```
python scripts/make_results.py
python scripts/make_deck_data.py        # needs the trained DLinear models from step 2
python scripts/make_numbers.py
python scripts/build_paper.py           # needs tectonic
python scripts/render_desert.py         # optional: renders the desert again, needs a graphics chip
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
