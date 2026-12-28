# Speaker script

5 min 35 s, 659 words, about 118 words per minute.

**[CLICK]** means press the right arrow key. Made by `scripts/make_documents.py`; edit `deck/src/script.json` instead.

## 1. Title

*30 seconds, from 0:00 to 0:30*

Good morning. My name is Salman. My question today is simple. Do simple forecasters still win in the desert? A forecaster is a computer model that guesses future values. I took a famous result, checked it myself, and then tested it on weather from the Cholistan desert in Pakistan. The white line you see is real temperature from that desert. It will stay with us for the whole talk.

**Next:** First, why does this matter?

## 2. Why it matters

*46 seconds, from 0:30 to 1:16*

This is Cholistan, in the south of Punjab. On the right is the air temperature near Derawar Fort. Each wave is one day. Farmers, solar plants and health workers need to know what comes next. So we would like a forecast. But the desert is hard on equipment.

**[CLICK]** Heat, dust and power cuts can stop a sensor. Then the signal has holes. A forecasting model depends on that signal. So a good model must be accurate, and it must also survive missing data. I test both.

**Next:** So what exactly does a forecasting model do?

## 3. What forecasting means

*45 seconds, from 1:16 to 2:01*

Here is the same line.

**[CLICK]** The model looks at the known past, the shaded box. Then it draws the near future, the dashed box. Blue is the forecast. The thin line is what really happened.

**[CLICK]** Then we slide the box forward and do it again.

**[CLICK]** And again, thousands of times. The average mistake over all these boxes is the score. I use mean squared error, or MSE. It squares each mistake, so big mistakes cost more. Lower is better.

**Next:** Which kind of model should do this job?

## 4. The big question

*45 seconds, from 2:01 to 2:46*

One popular choice is a Transformer. It is the family of models behind ChatGPT. It compares the points of the input with each other to find patterns. This one is called FEDformer. It has about 16.3 million weights. A weight is a number that the model learns.

**[CLICK]** On the right is DLinear. It has about sixty-five thousand weights. That is roughly 252 times fewer. In 2023, a paper by Zeng and others said that this small model usually wins. That surprised many people.

**Next:** How can something so small work? Let me open it.

## 5. How DLinear works

*58 seconds, from 2:46 to 3:44*

We start with fourteen days of real temperature.

**[CLICK]** DLinear splits it into two parts. The first is the trend, the slow change. It is a moving average over 25 hours, about one day. The second is the remainder, which is mostly the daily swing.

**[CLICK]** Each part goes through one linear layer. A linear layer is only a weighted sum: every future hour is a mix of the past hours. Nothing more. Here are the two forecasts from my trained model.

**[CLICK]** Then we add them back together. Blue is the forecast and black is the real weather. That is the whole model.

**Next:** But is the paper's claim true? I ran it again.

## 6. Reproducing the paper

*66 seconds, from 3:44 to 4:50*

The paper tests DLinear on ETTh1, a public dataset from an electricity transformer. That is a machine in a power grid, not the AI model. The empty circles are the paper's errors, from 4 days to 30 days ahead.

**[CLICK]** First I ran the authors' script as it is today, with three random starts. My errors were up to +7.3 percent higher. That was over my 5 percent limit, so I looked for the reason.

**[CLICK]** I found it in their code history. The script had been changed. The new one learns in steps 50 times larger, so training is unstable. With their original recipe, I am within +2.0 percent everywhere. So the result holds, but the recipe matters.

**Next:** So the paper is right on its own data. What is missing?

## 7. The gap

*45 seconds, from 4:50 to 5:35*

On this side is what the paper tested: nine benchmark datasets, all with complete inputs.

**[CLICK]** On the other side is what I add. New data from the Cholistan desert. Inputs with missing values. And a very simple rival that says tomorrow will be the same as yesterday.

**[CLICK]** The bridge is the same models and the same training code, so any difference comes from the data.

**Next:** Let us look at that data.
