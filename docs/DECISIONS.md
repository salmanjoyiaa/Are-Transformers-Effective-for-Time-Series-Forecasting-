# Decisions

Each entry says what I did, why, and what it means. Written in plain English so I can explain it.

## Corrections to the proposal

**C1. ETTh1 is not where FEDformer comes closest to DLinear.**
The proposal (section 2) says it is. That is wrong. In Table 2 of the paper, on ETTh2 at horizon 720, FEDformer has MSE 0.463 and DLinear has 0.605, so FEDformer *wins* there. The correct statement is that DLinear wins in most cases, not all. `PROPOSAL.md` stays as submitted; the correction is recorded here and the claim will not be repeated in the paper or slides.

**C2. The milestone dates have passed.**
The proposal planned a checkpoint on 13 December and the final work on 18 December 2026. This work started on 29 December 2026, and the commit dates show that.

## Phase 1: reproducing DLinear on ETTh1

**D1. Use the authors' code, not my own rewrite.**
A reproduction should test the paper's claim, not my ability to rewrite its model. The code is in `third_party/LTSF-Linear`, copied from commit `0c11366`. The first git commit holds the untouched copy (only line endings were normalised), so `git diff` shows every change.

**D2. Changes made to the authors' code.** For DLinear there are four, and none changes the model, the data or the training steps. The FEDformer changes are listed under Phase 3.

| File | Change | Why |
|---|---|---|
| `utils/tools.py` | `np.Inf` became `np.inf` | The old name was removed in NumPy 2 and crashes |
| `run_longExp.py` | New `--seed` option, default 2021 | The seed was fixed in the code; I need three seeds |
| `exp/exp_main.py` | Writes `metrics.json` | Results are read from a file at full precision, never typed by hand |
| `exp/exp_main.py` | No longer saves `pred.npy` | The files are large and can be made again from the saved model |

**D3. Newer library versions.**
The authors used PyTorch 1.9.0 (2021). I use the versions pinned in `requirements.txt`. Random numbers and rounding can differ between versions, so I expect results close to the paper, not identical.

**D4. Training settings.**
These come from the authors' script `etth1.sh`: look-back 336, batch size 32, learning rate 0.005. The rest are the code's defaults: Adam, MSE loss, at most 10 epochs, early stopping after 3 epochs without improvement on validation data, and the learning rate halves after each epoch. I did not tune anything. The only flag I add is `--num_workers 0`, which affects loading speed on Windows only.

**D5. Three seeds: 2021, 2022, 2023.**
A seed controls the random starting weights and the order of training batches. The paper reports one number per case. I report the mean and the sample standard deviation (n = 3) so the reader sees how much luck matters. Three is a small number, so the standard deviation is only a rough guide.

**D6. Data split.**
ETTh1 uses the authors' fixed split of 12 / 4 / 4 months (30-day months) for training, validation and testing. The file has 17,420 hours but this split uses only the first 14,400. It is *not* 70/10/20; that split is for the Cholistan data later.

**D7. Scaling.**
Each variable has the training mean subtracted and is divided by the training standard deviation. Only training data is used for this, so nothing leaks from the test period. MSE and MAE are measured on these scaled values, as in the paper.

**D8. The test score never picks the model.**
The authors' code prints the test loss after each epoch, but the saved model is chosen by validation loss only. I checked this in `exp_main.py` (`early_stopping(vali_loss, ...)`).

**D9. The 5% rule.**
If the mean MSE at any horizon is more than 5% away from the paper, I stop and investigate. `scripts/make_phase1_table.py` checks this. I also record the worst single seed, so that averaging cannot hide a bad run.

**D10. ETTh1 is downloaded, not stored in the repo.**
Its licence is CC BY-ND 4.0. `scripts/download_etth1.py` fetches a fixed version and checks its SHA-256 hash and row count.

**D11. The 5% rule failed at three horizons, so I investigated.**
With the authors' current script (3 seeds), mean MSE was +0.3%, +5.5%, +7.3% and +6.3% against the paper at 96, 192, 336 and 720. I checked these causes one at a time (`scripts/diagnose_etth1.py`, `results/etth1/diagnosis_summary.csv`):

| Possible cause | Result |
|---|---|
| My scoring is wrong | No. `scripts/verify_etth1.py` recomputes all 12 scores with separate code and they agree |
| Older code dropped the last incomplete test batch | No. The effect is 0.22% at most |
| Different starting weights (1/L instead of random) | No. On its own it does not close the gap |
| Bad luck with 3 seeds | Partly. With 8 seeds the gap is +0.3%, +2.9%, +5.7% and +10.7% |
| The training recipe | **Yes.** See below |

The authors' git history shows that until 15 August 2022 their ETTh1 script used batch size 8, learning rate 0.0001 and starting weights of 1/L. With that original recipe my results are -0.3%, +0.5%, -0.3% and +2.0% from the paper, and the seeds agree closely.

The current script uses a learning rate 50 times larger. Training then jumps around, the validation score is noisy, and early stopping often keeps a poor early epoch. For example, seed 2023 at horizon 336 kept epoch 1 and scored 0.527. The last epoch of these runs is close to the paper, but I cannot choose epochs by their test score, because that would be cheating.

I report both recipes. The reproduction succeeds with the original recipe; the current script is less stable than the paper suggests. I do not know for certain which recipe made the published table. I only know which one matches it.
