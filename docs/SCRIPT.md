# Speaker script

11 min 20 s, 1349 spoken words, about 125 words per minute.

**[CLICK]** means press the right arrow key. Words in [square brackets] are actions, not speech. In the slides, S opens these notes on your screen and T shows a timer.

Made by `scripts/make_documents.py`; edit `deck/src/script.json` instead.

## 1. Title

*25 seconds, from 0:00 to 0:25*

**Remember:** Do simple forecasters still win in the desert?

**Point at:** the white line

Assalam-o-alaikum. My name is Salman. My question today is simple. Do simple forecasters still win in the desert? A forecaster is a computer model that guesses future values. This white line is real temperature from the Cholistan desert. It will travel with us through the whole talk.

**Next:** Let me start with the paper behind this work.

## 2. The paper

*40 seconds, from 0:25 to 1:05*

**Remember:** The paper asks: are Transformers effective for forecasting?

**Point at:** the word "Effective"

This is the paper. Its title is a question: Are Transformers Effective for Time Series Forecasting? It was written by Zeng and three co-authors. It was published in 2023 at AAAI, a top conference in artificial intelligence. Look at the underlined word: effective. That is the word they doubt.

**[CLICK]** I did two things. First I repeated their result. Then I tested it in the desert.

**Next:** To understand the title, we need two ideas. The first is time series forecasting.

## 3. What is time series forecasting?

*50 seconds, from 1:05 to 1:55*

**Remember:** Use the past to draw the future, then measure the mistake.

**Point at:** the shaded box, then the dashed box

A time series is a list of values in time order. Your electricity bill for every month is a time series. Temperature for every hour is another one.

**[CLICK]** Forecasting means this. We look at the known past, the shaded box. Then we draw the future, the dashed box. Blue is a real forecast. White is what really happened.

**[CLICK]** Then we slide the box forward and try again.

**[CLICK]** We do this thousands of times and take the average mistake. The score is called mean squared error, or MSE. Big mistakes cost more. A lower number is better.

**Next:** The second idea is the Transformer. And here I must be careful.

## 4. "Transformer"? Not this one

*40 seconds, from 1:55 to 2:35*

**Remember:** Not the bijli wala transformer. Ours lives in a computer.

**Point at:** the transformer on the poles

In Pakistan, when I say "transformer", everyone thinks of this one. It hangs on two poles in the street. We all know its sound. And when it fails, the whole street knows.

**[CLICK]** [Wait two seconds in the dark.] Yes. Load-shedding. Even in my presentation.

**[CLICK]** The light is back. My Transformer is different. It lives inside a computer. It does not change voltage. It changes data. And nobody has to call the lineman.

**Next:** So what does this other Transformer do?

## 5. What is a Transformer?

*50 seconds, from 2:35 to 3:25*

**Remember:** Attention: every hour looks at every other hour.

**Point at:** the blue point called "now"

Here are four days of temperature. The dots are some of the hours.

**[CLICK]** The Transformer uses an idea called attention. The newest hour asks: which past hours are important for me? A thick line means more attention. It is like a student in class who listens more to some people than to others.

**[CLICK]** Now every hour asks the same question, again and again, in many layers. This is powerful, but it needs a very big model. The picture shows the idea. A real Transformer learns these links by itself.

**Next:** If it is so heavy, why does everybody use it?

## 6. Why are Transformers popular?

*40 seconds, from 3:25 to 4:05*

**Remember:** They won at language, so people tried them on time.

**Point at:** each year, from left to right

The Transformer came in 2017, in a paper called Attention Is All You Need. It was made for translating languages. Today the same idea is inside ChatGPT. The T in GPT means Transformer.

**[CLICK]** So researchers thought: if it works for words, it should work for time. They made Informer, Autoformer and FEDformer. FEDformer is the one that I test.

**[CLICK]** Then in 2023 our paper asked the uncomfortable question. Are they really effective?

**Next:** That gives me my problem statement. It has two parts.

## 7. Problem statement

*35 seconds, from 4:05 to 4:40*

**Remember:** Do we need a model this big, and what if the sensor fails?

**Point at:** the big square, then the tiny one

Part one is size. A weight is a number that the model learns. FEDformer has 16.3 million weights. The simple model, DLinear, has about sixty-five thousand. The squares are drawn to scale. The big one is about 252 times larger. Do we need it?

**[CLICK]** Part two is real life. In a desert, heat, dust and power cuts can stop a sensor. Then the signal has holes. Which model survives better?

**Next:** First, what did the paper find?

## 8. What the paper says

*45 seconds, from 4:40 to 5:25*

**Remember:** In the paper, the simple model wins in most cases.

**Point at:** the blue dots, always on the left here

The paper's answer is: the simple model usually wins. These are the paper's own numbers on a dataset called ETTh1. Blue is DLinear. The empty circle is FEDformer. Left is better. The two are almost equal at 4 days, and the gap grows at longer times. It does not win everywhere, but it wins in most cases.

**[CLICK]** And now a small surprise. What is ETTh1? It is data from a real electricity transformer! So here, an AI Transformer is forecasting a bijli wala transformer.

**Next:** How can such a small model win? Let us open it.

## 9. How DLinear works

*55 seconds, from 5:25 to 6:20*

**Remember:** Split, forecast each part, add back.

**Point at:** trend first, then remainder, then the plus sign

We start with fourteen days of real temperature.

**[CLICK]** DLinear splits it into two parts. The trend is the slow change. It is a moving average over 25 hours, about one day. The remainder is what is left, mostly the daily up and down.

**[CLICK]** Each part goes into one linear layer. That is only a weighted sum: every future hour is a mix of the past hours. It is like a recipe, so much from yesterday, so much from last week.

**[CLICK]** Then we add the two forecasts back together. Blue is the forecast. White is the real weather. That is the whole model.

**Next:** Now you know the paper. So what is my own part?

## 10. My contribution

*50 seconds, from 6:20 to 7:10*

**Remember:** Repeat it, move it, break it, be fair.

**Point at:** each pillar as it comes up

The paper stops on this side. I want to reach the desert, so I build a bridge. It needs four pillars.

**[CLICK]** One, repeat it. I trained the model again, three times, and checked the paper's result.

**[CLICK]** Two, move it. I used four years of weather from Cholistan, which the paper did not test.

**[CLICK]** Three, break it. I removed up to 30 percent of the input, like a failing sensor.

**[CLICK]** Four, be fair. DLinear normally sees 14 days of past and FEDformer only 4. So I also tested both with the same 4 days.

**Next:** Let us check the first pillar.

## 11. Reproducing the paper

*45 seconds, from 7:10 to 7:55*

**Remember:** The result holds, but the training recipe matters.

**Point at:** the empty circles, then the blue dots

The empty circles are the paper's errors.

**[CLICK]** First I ran the authors' script as it is today. My errors were up to 7.3 percent higher. My limit was 5 percent, so I had to find the reason.

**[CLICK]** I found it in the history of their code. The script had been changed, and the new one learns in steps that are 50 times larger. That makes training unstable. With the original recipe, I am within 2.0 percent at every distance. So the paper's result is real.

**Next:** The second pillar is new data.

## 12. How the data was collected

*65 seconds, from 7:55 to 9:00*

**Remember:** Four years of hourly weather, split in time order.

**Point at:** Cholistan on the map, then the bright summer afternoons

I took the weather of Cholistan, near Derawar Fort, from a free service called Open-Meteo. It gives five values for every hour: temperature, humidity, wind, pressure and sunlight. This is not a sensor in the sand. It is reanalysis: a weather model corrected with real observations. I checked it, and no hour is missing.

**[CLICK]** This is one full year. Left to right are the days. Bottom to top are the hours. Bright means hot. You can see the summer afternoons. The range is from 3 to 47 degrees.

**[CLICK]** I split the four years in time order. The first 70 percent is for learning, 10 percent for tuning, and the last 20 percent for the exam. The model never sees the exam paper before the exam.

**Next:** With the data ready, we can train.

## 13. How the models were trained

*55 seconds, from 9:00 to 9:55*

**Remember:** Guess, compare, correct. Keep the best version.

**Point at:** the circle, then the falling lines

Training is like practising for an exam. The model makes a guess. It compares the guess with the real answer. Then it corrects its weights a little. One full round through the data is called an epoch.

**[CLICK]** This is DLinear. The error falls quickly and then stays flat. I trained it on my laptop. The circle marks the version I keep, the one with the lowest error on the tuning data.

**[CLICK]** This is FEDformer. It needed a graphics card, which I used on Google Colab. I used the authors' own settings for both and tuned nothing. Each model was trained three times, to be sure it was not luck.

**Next:** And now, the results.

## 14. Live model

*70 seconds, from 9:55 to 11:05*

**Remember:** This is not a video. DLinear is running now.

**Point at:** the big number, "Average miss"

This is not a video. The model is running inside this slide, now, without internet. On the left are 14 days of past temperature. In the blue box is the forecast for the next 4 days. The big number is the average miss in degrees. [Press P.] Now time is moving, and the model makes a new forecast at every step. [Press P to stop. Press G three times.] Now 30 percent of the readings are missing. The forecast is still good. [Press O.] Now the same amount is missing in day-long outages. Look, the forecast gets worse. This is my result, in front of your eyes.

**Demo steps**

1. Press P to play and P again to stop.
2. Press G three times for 30% missing (10, 20, 30).
3. Press O for 24-hour outages.
4. Optional: press F to compare with a saved FEDformer forecast.
5. Press the right arrow for the last slide.
6. If a key does nothing, click the button with the mouse. If the demo stops, say: "The same result is on the slide before", and press the right arrow.
7. If you know a date the audience will like, move the Date slider. The number depends on the date, so do not promise a value.

**Next:** That is my story.

## 15. Thank you

*15 seconds, from 11:05 to 11:20*

**Remember:** Simple models are strong. Always test them first.

**Point at:** the repository link

So before you buy a very big model, try a simple one first. All my code, data and results are at this link. Thank you for listening. I am happy to take your questions.

## Memory sheet

| Slide | Key idea |
|---|---|
| 1. Title | Do simple forecasters still win in the desert? |
| 2. The paper | The paper asks: are Transformers effective for forecasting? |
| 3. What is time series forecasting? | Use the past to draw the future, then measure the mistake. |
| 4. "Transformer"? Not this one | Not the bijli wala transformer. Ours lives in a computer. |
| 5. What is a Transformer? | Attention: every hour looks at every other hour. |
| 6. Why are Transformers popular? | They won at language, so people tried them on time. |
| 7. Problem statement | Do we need a model this big, and what if the sensor fails? |
| 8. What the paper says | In the paper, the simple model wins in most cases. |
| 9. How DLinear works | Split, forecast each part, add back. |
| 10. My contribution | Repeat it, move it, break it, be fair. |
| 11. Reproducing the paper | The result holds, but the training recipe matters. |
| 12. How the data was collected | Four years of hourly weather, split in time order. |
| 13. How the models were trained | Guess, compare, correct. Keep the best version. |
| 14. Live model | This is not a video. DLinear is running now. |
| 15. Thank you | Simple models are strong. Always test them first. |
