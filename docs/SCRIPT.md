# Speaker script

11 min 45 s, 1454 spoken words, about 125 words per minute.

Press **Next** (right arrow, space or clicker) once per slide. Each slide plays its whole animation alone. If you press Next too early, the animation finishes first, and the next press moves on. Words in [square brackets] are actions, not speech. Keys: R plays the slide again, S opens these notes on your screen, T shows a timer.

Made by `scripts/make_documents.py`; edit `deck/src/script.json` instead.

## 1. The paper and my name

*45 seconds, from 0:00 to 0:45*

**Remember:** A question: are Transformers effective for forecasting?

**Point at:** the underlined word "Effective"

Assalam-o-alaikum. My name is Muhammad Salman Iqbal, and I study Robotics and AI at NUST.

This is the paper I worked on. Its title is a question: Are Transformers Effective for Time Series Forecasting? It was written by Zeng and three co-authors, and it was published in 2023 at AAAI, a top conference in artificial intelligence.

Look at the underlined word: effective. That is the word they doubt. I repeated their work, and then I tested it here, in the Cholistan desert.

**Next:** To understand the title, we first need one idea: forecasting.

## 2. What is time series forecasting?

*60 seconds, from 0:45 to 1:45*

**Remember:** Use the past to predict the future, then measure the error.

**Point at:** the shaded box, then the dashed box, then the gap

A time series is a list of values in time order. Your monthly electricity bill is a time series. Here it is air temperature, one value for every hour.

A forecaster is simply a computer model that predicts the next values. It studies the known past, the shaded box. Then it draws the future, the dashed box. Blue is the forecast. White is what really happened.

The gap between them is the error. A good forecaster has a small gap. We slide the box forward, repeat this thousands of times, and take the average.

The score is called mean squared error, or MSE. Squared means that big mistakes cost much more. Lower is better.

**Words to know:** Time series = values in time order; Forecaster = a computer model that predicts the next values; MSE = the average of the squared errors; lower is better.

**Next:** The second word in the title is Transformer. And here I must be careful.

## 3. "Transformer"? Not this one

*30 seconds, from 1:45 to 2:15*

**Remember:** Not the bijli wala transformer. Mine lives in a computer.

**Point at:** the transformer on the poles

In Pakistan, when I say transformer, everybody thinks of this one. [The slide goes dark after 7 seconds. Wait.]

Load-shedding! Even in my presentation. [The light comes back.]

My Transformer is different. It lives inside a computer. It works on data, not on voltage. And if it fails, nobody has to call the lineman.

**Next:** So what does this other Transformer do?

## 4. What is a Transformer?

*50 seconds, from 2:15 to 3:05*

**Remember:** Attention: every hour looks at every other hour.

**Point at:** the blue dot called "now"

A Transformer is a type of AI model. Its main idea is called attention. Here are four days of temperature, and each dot is one hour.

The newest hour looks back and asks: which past hours are important for me? A thicker line means more attention. It is like a student who listens more to some people in class than to others.

Then every hour does the same, layer after layer. This is powerful, but it makes the model very big. The picture shows the idea only. A real Transformer learns these links by itself.

**Words to know:** Attention = the model decides which past hours matter more; Layer = one step of calculation inside the model.

**Next:** If it is so heavy, why does everybody use it?

## 5. Why are Transformers popular?

*45 seconds, from 3:05 to 3:50*

**Remember:** They won at language, so people tried them on time.

**Point at:** each year, from left to right

The Transformer was born in 2017, in a paper called Attention Is All You Need. It was made for translating languages. Today the same idea is inside ChatGPT. The T in GPT means Transformer.

So researchers thought: a sentence is words in order, and a time series is numbers in order. Maybe it works there too. They built Informer, Autoformer and FEDformer. FEDformer is the one that I test.

Then, in 2023, our paper asked an uncomfortable question. Are they really better than something simple?

**Next:** This gives me my problem statement. It has two parts.

## 6. Problem statement

*35 seconds, from 3:50 to 4:25*

**Remember:** The model is huge, and sensors fail.

**Point at:** the big square, then the tiny one, then the weather station

Problem one is size. A weight is a number that the model must learn. FEDformer has 16.3 million weights. The simple model, called DLinear, has about sixty-five thousand. The squares are drawn to scale. The big one is about 252 times larger. Is it worth it?

Problem two is real life. In a desert, heat, dust and power cuts can stop a sensor. Then the signal has holes. Which model survives better?

**Words to know:** Weight = a number inside the model that is learned from data.

**Next:** First, what did the paper find?

## 7. What the paper says

*45 seconds, from 4:25 to 5:10*

**Remember:** In the paper, the simple model wins in most cases.

**Point at:** the blue dots moving to the left

These are the errors printed in the paper, for forecasts of 4, 8, 14 and 30 days. The white circles are FEDformer. The blue dots are DLinear. Left means less error. At 4 days they are almost equal. At 30 days the gap is clear.

DLinear does not win everywhere in the paper, but it wins in most cases.

And a small surprise. This dataset is called ETTh1. It was recorded on a real electricity transformer! So here an AI Transformer is forecasting a bijli wala transformer.

**Next:** How can such a small model win? Let us open it.

## 8. How DLinear works

*55 seconds, from 5:10 to 6:05*

**Remember:** Split, forecast each part, add back.

**Point at:** the top line, the bottom line, then the plus sign

We start with 14 days of real temperature. DLinear has three steps.

Split. The trend is the slow change. It is the average over 25 hours, about one day. The remainder is what is left, mostly the daily up and down.

Forecast. Each part goes into one linear layer. That means a weighted sum: every future hour is a mix of the past hours. It is like a recipe: a little from yesterday, a little from last week.

Add. We put the two parts back together. Blue is the forecast and white is the real weather. That is the whole model.

**Words to know:** Trend = the slow change, a 25-hour average; Remainder = the data minus the trend; Linear layer = a weighted sum of the inputs.

**Next:** Now you know the paper. So what is my own part?

## 9. My contribution

*50 seconds, from 6:05 to 6:55*

**Remember:** Repeat it, move it, break it, be fair.

**Point at:** each pillar as it comes up

The paper stops on the left side. I wanted to reach Cholistan, so I built a bridge with four pillars.

Repeat it: I trained the model again, three times, and checked the paper's result. Move it: I used four years of desert weather, which the paper did not test.

Break it: I removed up to 30 percent of the input, like a failing sensor. Be fair: normally DLinear sees 14 days of past and FEDformer only 4. So I also gave both the same 4 days.

With four pillars standing, even the camels can cross.

**Next:** Let us check the first pillar.

## 10. Repeating the paper

*45 seconds, from 6:55 to 7:40*

**Remember:** The result is real, but the training recipe matters.

**Point at:** the white circles, then the blue dots

The white circles are the errors in the paper.

First I ran the authors' script as it is online today. My error was up to 7.3 percent higher. My own limit was 5 percent, so I had to find the reason.

I found it in the history of their code. The script had been changed later, and the new one learns in steps that are 50 times larger. With the original recipe I am within 2.0 percent of the paper at every distance. So the paper's result is real.

**Words to know:** Recipe = the training settings, such as the size of each learning step.

**Next:** The second pillar is new data.

## 11. How the data was collected

*65 seconds, from 7:40 to 8:45*

**Remember:** Four years of hourly weather, split in time order.

**Point at:** Cholistan on the map, then the bright summer, then the last block

I took the weather near Derawar Fort from a free service called Open-Meteo. It gives five values for every hour: temperature, humidity, wind, air pressure and sunlight. This is not a sensor in the sand. It is reanalysis: a weather model corrected with real observations. I checked the file, and no hour is missing.

This is one full year. From left to right are the days. From bottom to top are the hours. Bright means hot. In four years the temperature goes from 3 to 47 degrees.

I split the data in time order. The first 70 percent is for learning, 10 percent is for tuning, and the last 20 percent is the exam. The model never sees the exam paper before the exam.

**Words to know:** Reanalysis = a weather model corrected with real observations; Validation data = the 10% used to choose the best version; Test data = the last 20%, used only for the final score.

**Next:** With the data ready, we can train.

## 12. How the models were trained

*55 seconds, from 8:45 to 9:40*

**Remember:** Guess, compare, correct, repeat. Keep the best version.

**Point at:** the turning circle, then the falling lines

Training is like practising for an exam. The model makes a guess. It compares the guess with the real answer. Then it corrects its weights a little. One full round through the data is called an epoch.

The blue lines are DLinear. The error falls quickly and then stays flat. I trained it on my laptop. The circle marks the version I keep, the one with the lowest error on the tuning data.

The white line is FEDformer. It needs a graphics card, so I used Google Colab. For both models I used the authors' own settings and tuned nothing. Each one is trained three times, to be sure that the result is not luck.

**Words to know:** Epoch = one full round through the training data.

**Next:** And now, the results.

## 14. When the sensor breaks

*55 seconds, from 9:40 to 10:35*

**Remember:** Scattered gaps are harmless. Day-long outages hurt.

**Point at:** the big percentage, then the two groups of lines

Now I break the sensor. I remove 10, 20, then 30 percent of the readings, one random hour at a time. Straight lines fill the gaps.

Look at the error on the right. With 30 percent missing, the error of DLinear rises by only 0.8 percent. Why? Because the hours before and after a small gap tell us almost everything.

Now I remove the same share, but in blocks of 24 hours, like a real power cut. A straight line cannot replace a full day and night. The error of DLinear rises by 25.5 percent.

So the question is not only how much data is missing. It is how it is missing.

**Words to know:** Outage = all readings lost for 24 hours or more.

## 16. The model, live

*55 seconds, from 10:35 to 11:30*

**Remember:** This is not a video. DLinear runs inside the slide.

**Point at:** the thermometer, then the gap between blue and white

This is not a video. The model is running inside this slide now, without internet. It reads the past 14 days, and it draws the next 4 days in one go: the blue line.

[Let the days pass.] Now the sun rises over Cholistan, and the real weather arrives in white. The thermometer goes up in the afternoon and down at night. The blue pointer is the forecast.

In this example the average miss is about 1.6 degrees. Over the whole test period it is about 2.1 degrees. So this example is a little better than the average. I show you both numbers to be fair.

**Demo steps**

1. Press Next once. The scene plays by itself for about 20 seconds.
2. Start talking immediately. The first two sentences fit the first part of the scene.
3. To show it again, press R.
4. If something looks wrong, press R once. If it still looks wrong, say "the result is on the slides before" and press Next.

**Next:** That is my story.

## 17. Thank you

*15 seconds, from 11:30 to 11:45*

**Remember:** Before a giant model, try a simple one first.

**Point at:** the repository link

So before you train a giant model, try a simple one first. All my code, data and results are at this link. Thank you for listening. I am happy to take your questions.

## Memory sheet

| Slide | Key idea |
|---|---|
| 1. The paper and my name | A question: are Transformers effective for forecasting? |
| 2. What is time series forecasting? | Use the past to predict the future, then measure the error. |
| 3. "Transformer"? Not this one | Not the bijli wala transformer. Mine lives in a computer. |
| 4. What is a Transformer? | Attention: every hour looks at every other hour. |
| 5. Why are Transformers popular? | They won at language, so people tried them on time. |
| 6. Problem statement | The model is huge, and sensors fail. |
| 7. What the paper says | In the paper, the simple model wins in most cases. |
| 8. How DLinear works | Split, forecast each part, add back. |
| 9. My contribution | Repeat it, move it, break it, be fair. |
| 10. Repeating the paper | The result is real, but the training recipe matters. |
| 11. How the data was collected | Four years of hourly weather, split in time order. |
| 12. How the models were trained | Guess, compare, correct, repeat. Keep the best version. |
| 14. When the sensor breaks | Scattered gaps are harmless. Day-long outages hurt. |
| 16. The model, live | This is not a video. DLinear runs inside the slide. |
| 17. Thank you | Before a giant model, try a simple one first. |
