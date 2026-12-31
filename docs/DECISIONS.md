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

## Phase 2: the Cholistan data

**D12. What the data is.** Hourly weather from the Open-Meteo Historical Weather API for 2020 to 2023 at 28.77 N, 71.33 E. It is *reanalysis* data: a weather model corrected with real observations, on a grid. It is not a reading from a sensor in the desert. I therefore say "simulated sensor failure" everywhere. The grid cell used by Open-Meteo is centred a few kilometres away (see `results/cholistan/data_report.json`).

**D13. Times are in UTC.** Pakistan is UTC+5 and has no summer time, so this only shifts the clock. Figures that show the hour of day say so and use Pakistan time.

**D14. Temperature is the last column.** The FEDformer loader moves the target to the end and the DLinear loader does not. With temperature last, both models see the same column order. Models still predict all five variables.

**D15. Split.** 70/10/20 in time order, computed by the authors' own loader. The model never sees the future during training. The validation and test inputs may reach back into the previous split (as in the paper), but no target hour is shared between splits. `tests/test_data.py` checks this.

## Phase 3: comparison on clean data

**D16. Training settings come from the authors' Weather recipes.** Cholistan is weather data, so I used the settings the authors chose for their Weather dataset: for DLinear batch size 16 and learning rate 0.0001; for FEDformer batch size 32, learning rate 0.0001 and 64 random Fourier modes. I tuned nothing for either model. Tuning only one would be unfair.

**D17. Two look-back lengths for DLinear.** The paper gives DLinear 336 hours of input and FEDformer 96. That follows the paper but is not an equal test, because DLinear sees more history. I therefore also trained DLinear with 96 hours ("DLinear-L96").

**D18. An extra baseline: Seasonal-naive.** The proposal had only Repeat-last. Repeat-last is weak on hourly weather because it ignores day and night. Seasonal-naive repeats the last 24 hours. A model that cannot beat it has learned little. This is an addition to the proposal.

**D19. One scoring program for all models.** `desert/data.py` builds the test windows, the masks and the scores for every model. On clean data it must agree with the authors' own test loop, or the script stops.

**D20. Changes to the authors' FEDformer code.** All are visible with `git diff 5a46f8a -- third_party`.

| Change | Why |
|---|---|
| `np.Inf` became `np.inf`, `--seed` option, `metrics.json`, large files not saved | Same reasons as for DLinear (D2) |
| Test loader keeps the last incomplete batch | Otherwise FEDformer would be scored on fewer windows than DLinear |
| `np.concatenate` for the predictions | Needed once the last batch has a different size |
| The random Fourier modes are saved with the weights | They are drawn at random when the model is built. Without them a saved model cannot be loaded correctly |

**D21. Faster Fourier layers.** The authors loop over the Fourier modes one by one. I replaced the loop by one array operation with the same mathematics. `scripts/check_fast_fourier.py` compares both versions of the whole model: the outputs are identical.

**D22. Mixed precision for FEDformer.** Free Colab time is limited. The authors' `--use_amp` option uses 16-bit numbers where it is safe and is about 1.6 times faster on a T4. PyTorch's loss scaler does not support complex weights, so I wrote a small one (`ComplexSafeScaler`, tested). The Fourier part always stays in 32-bit. I ran one case (96 hours, seed 2021) both ways as a check; see `results/cholistan/precision_check.json`.

**D23. Confidence interval for differences.** Neighbouring test windows overlap, so they are not independent. I use a block bootstrap: I resample whole weeks (168 windows) 2,000 times and report the middle 95% of the differences. For each model the errors are first averaged over its three seeds.

## Phase 4: missing values

**D24. How values are removed.** Each reading (one hour, one variable) is lost with probability 10%, 20% or 30%, using three mask seeds. The mask is drawn once for the whole time axis. So every model, look-back length and training seed gets exactly the same lost readings, and readings lost at 10% are also lost at 20% and 30%. Only test inputs are damaged. Training data and targets stay clean.

**D25. How gaps are filled.** A straight line between the nearest known readings inside the input window. At the window edges the nearest known reading is copied. Nothing outside the window is used, because at forecast time the next reading does not exist yet.

**D26. An extra test: 24-hour outages.** Random single gaps are easy: with hourly data the neighbours almost give the answer. Real sensors often stay dead for a long time. I added a test with the same expected share of lost readings, but in failures of 24 hours or more. This was not in the proposal and is always labelled as an extra test. Because outages are long, the real share varies more: on the test period it is within about two points of the requested rate. If a variable has no reading in the whole window, I use its training mean.

**D27. Two kinds of spread.** I report the spread between training seeds and the spread between mask seeds separately, because they answer different questions.

## Phases 6 to 8: paper, slides and documents

**D28. Numbers are never typed by hand.** `scripts/make_numbers.py` reads the result files and writes `results/numbers.json`. The paper, slides, script and Q&A contain names such as `mse.DLinear.96`, which the build scripts replace by the value. `tests/test_numbers.py` checks this.

**D29. The slide deck was rebuilt.** The first version had 12 mostly off-white slides, as in the brief. I then asked for a dark version that explains more: the paper, forecasting, Transformers, my contribution, the data, the training and a live model. The deck now has 17 slides and a closing slide, in black, dark blue and off-white. Dark blue lines are hard to see on black, so DLinear is drawn in a lighter tint of the same blue. The slides carry few words; the explanation is in the script.

**D29a. The live model.** The last slide runs the trained DLinear (336 hours in, 96 hours out, seed 2021) in JavaScript. `tests/test_live_model.py` checks that it matches PyTorch within 0.001 degrees. Its random gaps are drawn in the browser, so they are not the same masks as in the results tables. The error shown is for temperature in one test window, not the average over all windows. FEDformer is too large for a slide, so its forecasts for seven dates are saved.

**D29b. The attention picture.** The link strengths on that slide come from how close two temperatures are. They show the idea of attention. They are not taken from the trained FEDformer.

**D30. The map.** The outline is from Natural Earth (public domain), in its Pakistan point-of-view version. It only shows where Cholistan is and makes no statement about borders.

**D31. Libraries inside the slide file.** reveal.js (MIT), Apache ECharts (Apache 2.0), GSAP (its own "Standard no charge" licence, https://gsap.com/standard-license), fonts Hedvig Letters Serif and Instrument Sans (SIL Open Font Licence). Copies of the licences are in `deck/lib/`.

## Slides, second redesign

- **One press per slide.** Each slide plays its animation alone. An early press finishes the animation, so nothing is cut. I drive the animation clock myself because the library's speed control moves its clock backwards.
- **One headline and one changing caption.** A viewer who does not listen can still follow. Studies of "assertion-evidence" slides (a full-sentence headline plus a picture) report better understanding than topic slides with bullet lists.
- **Desert scene.** Dunes, fort and camels are drawn by code (`deck/src/desert.js`), so there is no image licence to worry about. The hour moves the sun. The temperature changes the haze and the thermometer. The fort is a drawing inspired by Derawar Fort, not a measured copy.
- **No outage in the live scene.** I tried it. In this one example the miss hardly changed, or even became smaller, but the average over the test period clearly rises. One example would mislead, so the outage result is shown only as an average on its own slide.
- **The live example** is the test case with the median DLinear error that starts at midnight. It was not chosen because it looks good. The slide also shows the average over the whole test period.

## Slides, third version

- **More concepts.** New slides explain the inside of a Transformer, query/key/value, FEDformer's waves, the authors' shuffle test and DLinear's learned weights. The facts were checked in the papers: attention, 6 encoder layers and 8 heads in arXiv 1706.03762; 64 modes in arXiv 2201.12740; shuffle results in Table 5 of arXiv 2205.13504.
- **The shuffle result is mixed, so I show both datasets.** On exchange rates the Transformers did not notice shuffling. On ETTh1, FEDformer lost 73%. Showing only the first would be unfair.
- **"64 waves at most".** FEDformer asks for 64 modes, but a 96-hour input has fewer than that, so the code keeps all it can.
- **Illustrations are named as illustrations.** The attention lines use a simple similarity rule, not weights from a trained Transformer. The weight map and the wave sums use my real model and data.
- **The load-shedding joke is gone.** The slide now compares the electrical transformer with the AI Transformer.
- **10-minute slot.** The slides "Inside a Transformer", "FEDformer" and "Does order matter?" are now backup slides after "Thank you". The script is planned at 125 words per minute, and a test checks that the main part stays within 10 minutes.

## Final results

**D32. Ten of twelve FEDformer runs.** The Colab session stopped answering on 29 December 2026 before seed 2023 at 336 and 720 hours was finished. I use the runs that exist: three seeds at 96 and 192 hours, two at 336 and 720. The paper, slides and Q&A say so. Two tests are marked as expected failures until the files exist. If the runs are added later, step 3 of the README updates every table; `tests/test_claims.py` then checks that the sentences are still true.

**D33. Training curves.** Only the log of one FEDformer run (96 hours, seed 2021) was copied from Colab, so the training slide shows one FEDformer curve and says so.

**D34. How I word the result.** DLinear has the lowest MSE everywhere, but against FEDformer the 95% interval excludes zero only at 336 hours. With equal input there is no clear winner. FEDformer is best on temperature. Saying only "the simple model wins" would hide this, so the paper, slides and script give all three facts.

**D35. What the intervals leave out.** The bootstrap resamples test weeks. It does not include the spread between training seeds, which for FEDformer rests on two or three runs.

## Slides, fourth version

- **The desert is now a 3D render.** `scripts/render_desert.py` renders dunes and a fort inspired by Derawar for eleven light conditions (nine sun positions, twilight and moonlight). It is my own small ray-marching program, so no picture comes from the internet. The slide blends these pictures by the hour of the data and adds the moving sky, camels and sand. This replaces the flat drawing described above.
- **The live weather follows the data.** The temperature, the wind speed (blowing sand) and the sunlight (clouds) come from the same hours as the chart. Cloud is an estimate: how much weaker the sunlight is than at the same hour on the brightest of the 18 days shown. The moon and the stars are decoration.
- **The wind gust is real data.** The slide finds the sharpest one-hour fall in the four days by itself and names the strongest wind within one hour of it. I say that they happen together, not that the wind caused the fall. DLinear forecasts each variable alone, so it does not use the wind.
- **The curves in the live scene** connect each forecast hour to the 14 past hours with the largest weight times value in the remainder layer. The trend layer is not shown.
- **No "copy yesterday" bar in the live scene.** In this one example DLinear beats it clearly, but over the whole test period copying yesterday is slightly better for temperature 4 days ahead. The panel therefore compares this example with the whole test period. The computing time is measured on the computer that shows the slide.
- **"Lead over FEDformer"** on the results slide is blue only where the 95% range of the difference excludes zero.

## Slides, fifth version

- **One press opens the whole slide.** Before, the captions and pictures came one after another. Now all text stands within about two seconds and only the pictures keep moving. The speaker can explain in any order and does not have to follow the slide. Only the live scene still plays a 20-second story.
- **Only laptop results in the talk.** FEDformer was trained on a graphics card (Google Colab), so its Cholistan results are not in the slides or the script. They stay in the paper, because leaving them out there would hide results. `scripts/build_deck.py` removes them from the data of the slides, and a test checks this. The FEDformer errors on the slide "The paper's answer" are printed in the paper by Zeng et al.; I did not run them.
- **The story changed with it.** The talk no longer says who wins against a Transformer in Cholistan. It says what the laptop runs show: DLinear has about 30% less MSE than copying yesterday, 14 days of input beat 4 days, and day-long outages hurt. The answer slide says that no desert result for a Transformer is shown. The Q&A has a short, honest section in case somebody asks about FEDformer in the paper.
- **The weak point is on the slide.** For temperature alone, copying yesterday is just as good as DLinear. The gain comes mostly from wind and humidity.
- **"Five minutes or less"** is the training time in the logs of the 24 Cholistan runs, all on the laptop's processor.
- **The data slide became two slides:** where the data comes from, and one year with the split.

## Slides, sixth version: seven minutes

- **14 slides instead of 19, 6 min 30 s of speech.** The slot is now 7 minutes, so 30 seconds stay free. The order is: the paper, how it works, my contribution, the results, the answer.
- **A new slide 2 shows the paper in one picture:** one past, two models, one exam. It replaces the slides about popularity and the two problems.
- **Nothing was thrown away.** Popularity, attention, the learned weights, the full year and training are now backup slides after "Thank you".
- **More numbers on the slides.** The exact errors now stand next to the pictures, so a viewer can read the result without listening.
- **The script is one story:** a giant model, a tiny model and a desert. "Giant" means FEDformer, "tiny" means DLinear.
- **Results calculated a second time.** `scripts/verify_results.py` does not use the project's own code. It reads the weather file and the trained weights and calculates every DLinear and same-as-yesterday error again, clean and with 30% lost. I also compared the paper's ETTh1 errors with the published table again.
