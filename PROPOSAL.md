# Project Proposal — Track A (Research)

**Title:** Do Simple Linear Forecasters Still Win in the Desert? Reproducing DLinear and Testing It on Cholistan Weather Data with Missing Sensor Values

**Student:** Muhammad Salman Iqbal · MS Robotics & AI, NUST
**Repository:** https://github.com/salmanjoyiaa/Are-Transformers-Effective-for-Time-Series-Forecasting-

---

## 1. Benchmark paper

A. Zeng, M. Chen, L. Zhang, and Q. Xu, "Are Transformers Effective for Time Series Forecasting?," in *Proceedings of the AAAI Conference on Artificial Intelligence*, vol. 37, no. 9, pp. 11121–11128, 2023. doi: 10.1609/aaai.v37i9.26317

- **Paper:** https://doi.org/10.1609/aaai.v37i9.26317 (preprint: https://arxiv.org/abs/2205.13504)
- **Venue rank:** AAAI Conference on Artificial Intelligence — CORE rank A*
- **Citations:** 7,933 on Google Scholar (checked 10 December 2026)
- **Code:** https://github.com/cure-lab/LTSF-Linear
- **Dataset (ETTh1):** https://github.com/zhouhaoyi/ETDataset

The paper argues that self-attention, which is largely permutation-invariant, is a poor fit for long-term time series forecasting. It proposes LTSF-Linear, a family of one-layer linear models, and shows that DLinear — a moving-average (kernel 25) trend/remainder decomposition followed by one linear layer per component — matches or beats Transformer models (FEDformer, Autoformer, Informer, Pyraformer, LogTrans) on nine benchmarks.

## 2. Result to reproduce

- **Table:** Table 2, multivariate long-term forecasting errors
- **Setting:** DLinear on ETTh1, multivariate, look-back L = 336 (the paper's default for LTSF-Linear), horizons T ∈ {96, 192, 336, 720}
- **Metrics:** MSE and MAE (lower is better)

| Horizon | Paper MSE | Paper MAE | My MSE | My MAE |
|---|---|---|---|---|
| 96 | 0.375 | 0.399 | — | — |
| 192 | 0.405 | 0.416 | — | — |
| 336 | 0.439 | 0.443 | — | — |
| 720 | 0.472 | 0.490 | — | — |

For reference, the paper's FEDformer numbers on ETTh1 (MSE) are 0.376, 0.420, 0.459 and 0.506. ETTh1 is the benchmark where FEDformer comes closest to DLinear, which motivates testing whether the gap widens or closes on new data.

## 3. Research question

> Does DLinear's MSE advantage over FEDformer on ETTh1 also hold on hourly weather data from the Cholistan desert, and how much does each model's MSE rise when 10%, 20% and 30% of input values are missing?

**Extension:**
- **(a) New data:** a desert weather/solar series that was not used in the paper.
- **(b) Robustness:** randomly masking 10%, 20% and 30% of test-input values to simulate faulty field sensors, filling the gaps with linear interpolation, and comparing the MSE increase of DLinear vs. FEDformer at each rate, against the 0% (clean) result.

## 4. Data and compute

- **Benchmark data:** ETTh1 (public; hourly; 7 variables; 17,420 time steps).
- **New data:** hourly records from the Open-Meteo Historical Weather API (free, no key) for the Cholistan Desert near Derawar Fort (28.77° N, 71.33° E), 1 January 2020 to 31 December 2023 (about 35,000 hourly steps). Variables: `temperature_2m`, `relative_humidity_2m`, `wind_speed_10m`, `surface_pressure`, `shortwave_radiation`. Multivariate setting (all variables in, all variables out), with `temperature_2m` as the target column. Chronological 70/10/20 train/validation/test split, as in the official code's custom-dataset loader.
- **Models:** DLinear (main), FEDformer (Transformer baseline, look-back 96 as in the paper), and the naive *Repeat* baseline (repeat the last value).
- **Compute:** DLinear trains in minutes on a laptop CPU; FEDformer runs on a Google Colab GPU. Every result is the mean over 3 random seeds.

## 5. Plan

| Milestone | Deliverable |
|---|---|
| Checkpoint (by Sun 13 Dec) | DLinear reproduced on ETTh1 at all four horizons with a results table in the repo; Cholistan data downloaded, cleaned and committed |
| Final (Fri 18 Dec) | DLinear vs. FEDformer vs. Repeat on Cholistan data; missing-data study at 0/10/20/30%; plots; 4–6 page IEEE paper; README with skills-profile link |

**Fallback:** if FEDformer is too slow or unstable on Colab, compare DLinear with Linear and NLinear (from the same paper) and the Repeat baseline, keeping the Cholistan data and the missing-data study unchanged. If my ETTh1 numbers do not match the paper, I will report the gap and investigate likely causes (seeds, preprocessing, hyperparameters).
