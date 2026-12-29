# Speaker script

15 min 30 s, 1924 spoken words, about 125 words per minute.

Press **Next** (right arrow, space or clicker) once per slide. Each slide plays its whole animation alone. If you press Next too early, the animation finishes first, and the next press moves on. Words in [square brackets] are actions, not speech. Keys: R plays the slide again, S opens these notes on your screen, T shows a timer.

Made by `scripts/make_documents.py`; edit `deck/src/script.json` instead.

**If time is short:** on Inside a Transformer, FEDformer, the Transformer I test, The doubt: does order matter?, What the model learned read only the slide headline aloud and press Next twice. This saves about 3 minutes.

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

**Next:** The second word in the title is Transformer. That word has two meanings.

## 3. Two machines called transformer

*55 seconds, from 1:45 to 2:40*

**Remember:** One changes voltage. The other changes information.

**Point at:** the left machine, then the right machine, then the table

In Pakistan, the word transformer usually means this one, on the street pole. It has two coils on an iron core. The first coil makes a changing magnetic field, and the second coil catches it. So 11,000 volts become 400 volts for our homes.

The AI Transformer has the same name but a different job. Data goes in. Every input looks at every other input, and new meaning comes out.

So one changes voltage, and the other changes information. The first can never learn, because its coils are fixed. The second learns from examples. From now on, I speak only about the second one.

**Words to know:** Coil = wire wound many times around iron; Attention = each input decides which other inputs matter.

**Next:** Why is this second one so famous?

## 4. Why Transformers became popular

*50 seconds, from 2:40 to 3:30*

**Remember:** They won at language, then moved to images and time.

**Point at:** each year, from left to right

It was born in 2017, in a paper called Attention Is All You Need, for translating languages. Today the same idea is inside ChatGPT. The T in GPT means Transformer.

There are three reasons for its success. It reads everything at once, so it trains fast. It can link things that are far apart. And it grows well with more data.

Then it moved to images, and after that to time series, with Informer, Autoformer and FEDformer. FEDformer is the one that I test. In 2023, our paper asked an uncomfortable question. Are they really better than something simple?

**Next:** Let us look inside one.

## 5. Inside a Transformer

*35 seconds, from 3:30 to 4:05*

**Remember:** Values, embedding, position, attention, forecast.

**Point at:** each part, from left to right

Start on the left with the past values. Embedding turns each hour into a list of numbers. Then a position code is added. It tells the model which hour came first, second and third.

Next is the main block. In attention, the hours share information. Then a small network, called feed-forward, processes each hour alone. This block repeats several times. At the end, the last layer gives the forecast.

**Words to know:** Embedding = turning one value into a list of numbers; Position code = a pattern that marks the order; Feed-forward = a small network that works on each hour alone.

**Next:** The most important part is attention.

## 6. How attention works

*50 seconds, from 4:05 to 4:55*

**Remember:** Query asks, key answers, the score decides, the value is passed on.

**Point at:** the blue dot called "now", then the map

Here are four days of temperature. The newest hour asks a question. That is the query. Every other hour offers an answer. That is the key.

If the query and the key match well, the score is high, and the line is thick. The scores are shares, so together they make 100 percent. The value is the information that is passed on.

Then every hour does the same. The square map on the right shows all these links. The picture shows the idea with a simple rule. A real Transformer learns its own rule.

**Words to know:** Query = what this hour is looking for; Key = what another hour offers; Value = the information that is passed on.

**Next:** FEDformer changes this idea in a clever way.

## 7. FEDformer, the Transformer I test

*45 seconds, from 4:55 to 5:40*

**Remember:** FEDformer pays attention to waves, not hours.

**Point at:** the turning circles, then the blue line

Any curve can be made by adding simple waves. This is called the Fourier transform. One wave of 24 hours already looks like day and night. With six waves, the weather begins to appear. With forty, the curve is almost complete.

FEDformer uses this. It splits off the slow trend, keeps 64 waves at most, and applies attention to the waves, not to the hours. That is less work. The F, E and D mean Frequency Enhanced Decomposed.

**Words to know:** Fourier transform = writing a curve as a sum of waves; Mode = one of these waves.

**Next:** It sounds excellent. So why do the authors have a doubt?

## 8. The doubt: does order matter?

*50 seconds, from 5:40 to 6:30*

**Remember:** Shuffle the input. Who notices?

**Point at:** the moving tiles, then the bars

Attention compares hours, but by itself it does not know which came first. In a sentence, mixed words still carry some meaning. In a time series, the order is the message.

So the authors shuffled the input. If a model really uses the order, its error must go up. On exchange rates, the error of the linear model rose by 27 percent. The Transformers did not notice at all.

To be fair, on the ETTh1 data FEDformer did notice, with 73 percent. So the doubt is serious, but it is not true for every dataset.

**Words to know:** Shuffle = to put in a random order.

**Next:** This brings me to my problem statement.

## 9. Problem statement

*35 seconds, from 6:30 to 7:05*

**Remember:** The model is huge, and sensors fail.

**Point at:** the big square, then the tiny one, then the weather station

Problem one is size. A weight is a number that the model must learn. FEDformer has 16.3 million weights. The simple model, called DLinear, has about sixty-five thousand. The squares are drawn to scale. The big one is about 252 times larger. Is it worth it?

Problem two is real life. In a desert, heat, dust and power cuts can stop a sensor. Then the signal has holes. Which model survives better?

**Words to know:** Weight = a number inside the model that is learned from data.

**Next:** First, what did the paper find?

## 10. What the paper says

*50 seconds, from 7:05 to 7:55*

**Remember:** In the paper, the simple model wins in most cases.

**Point at:** the blue dots moving to the left

These are the errors printed in the paper, for forecasts of 4, 8, 14 and 30 days. The white circles are FEDformer. The blue dots are DLinear. Left means less error. At 4 days they are almost equal. At 30 days the gap is clear.

The authors tested nine public datasets: electricity, traffic, weather, exchange rates and illness. DLinear does not win everywhere, but it wins in most cases.

And a small surprise. The data on this slide, ETTh1, was recorded on a real electricity transformer. So here, one transformer is forecasting the other.

**Next:** How can such a small model win? Let us open it.

## 11. How DLinear works

*55 seconds, from 7:55 to 8:50*

**Remember:** Split, forecast each part, add back.

**Point at:** the top line, the bottom line, then the plus sign

We start with 14 days of real temperature. DLinear has three steps.

Split. The trend is the slow change. It is the average over 25 hours, about one day. The remainder is what is left, mostly the daily up and down.

Forecast. Each part goes into one linear layer. That means a weighted sum: every future hour is a mix of the past hours. It is like a recipe: a little from yesterday, a little from last week.

Add. We put the two parts back together. Blue is the forecast and white is the real weather. That is the whole model.

**Words to know:** Trend = the slow change, a 25-hour average; Remainder = the data minus the trend; Linear layer = a weighted sum of the inputs.

**Next:** And because it is so simple, we can even look at what it learned.

## 12. What the model learned

*50 seconds, from 8:50 to 9:40*

**Remember:** It found the 24-hour day by itself.

**Point at:** the bright diagonal lines, then the blue bars

These are the real weights of my trained model. Each row is one hour of the forecast. Each column is one hour of the past. Bright means that this past hour matters.

Do you see the diagonal lines? They are the same time of day, one day back, two days back, and so on. Below is the average. There are peaks at 24, 48, 72 and 96 hours.

Nobody told the model that a day has 24 hours. It learned this from the data. With a model of 16 million weights, this is much harder to see.

**Words to know:** Weight = a number the model learns; a bigger one means more influence.

**Next:** Now you know the paper. So what is my own part?

## 13. My contribution

*50 seconds, from 9:40 to 10:30*

**Remember:** Repeat it, move it, break it, be fair.

**Point at:** each pillar as it comes up

The paper stops on the left side. I wanted to reach Cholistan, so I built a bridge with four pillars.

Repeat it: I trained the model again, three times, and checked the paper's result. Move it: I used four years of desert weather, which the paper did not test.

Break it: I removed up to 30 percent of the input, like a failing sensor. Be fair: normally DLinear sees 14 days of past and FEDformer only 4. So I also gave both the same 4 days.

With four pillars standing, even the camels can cross.

**Next:** Let us check the first pillar.

## 14. Repeating the paper

*55 seconds, from 10:30 to 11:25*

**Remember:** The result is real, but the training recipe matters.

**Point at:** the white circles, then the blue dots

The white circles are the errors in the paper.

First I ran the authors' script as it is online today. My error was up to 7.3 percent higher. My own limit was 5 percent, so I had to find the reason.

I found it in the history of their code. The script had been changed later, and the new one learns in steps that are 50 times larger. Look at the two balls. Large steps jump over the bottom of the valley. Small steps settle in it. With the original recipe I am within 2.0 percent of the paper at every distance. So the paper's result is real.

**Words to know:** Learning rate = the size of each learning step.

**Next:** The second pillar is new data.

## 15. How the data was collected

*65 seconds, from 11:25 to 12:30*

**Remember:** Four years of hourly weather, split in time order.

**Point at:** Cholistan on the map, then the bright summer, then the last block

I took the weather near Derawar Fort from a free service called Open-Meteo. It gives five values for every hour: temperature, humidity, wind, air pressure and sunlight. This is not a sensor in the sand. It is reanalysis: a weather model corrected with real observations. I checked the file, and no hour is missing.

This is one full year. From left to right are the days. From bottom to top are the hours. Bright means hot. In four years the temperature goes from 3 to 47 degrees.

I split the data in time order. The first 70 percent is for learning, 10 percent is for tuning, and the last 20 percent is the exam. The model never sees the exam paper before the exam.

**Words to know:** Reanalysis = a weather model corrected with real observations; Validation data = the 10% used to choose the best version; Test data = the last 20%, used only for the final score.

**Next:** With the data ready, we can train.

## 16. How the models were trained

*55 seconds, from 12:30 to 13:25*

**Remember:** Guess, compare, correct, repeat. Keep the best version.

**Point at:** the turning circle, then the falling lines

Training is like practising for an exam. The model makes a guess. It compares the guess with the real answer. Then it corrects its weights a little. One full round through the data is called an epoch.

The blue lines are DLinear. The error falls quickly and then stays flat. I trained it on my laptop. The circle marks the version I keep, the one with the lowest error on the tuning data.

The white line is FEDformer. It needs a graphics card, so I used Google Colab. For both models I used the authors' own settings and tuned nothing. Each one is trained three times, to be sure that the result is not luck.

**Words to know:** Epoch = one full round through the training data.

**Next:** And now, the results.

## 18. When the sensor breaks

*55 seconds, from 13:25 to 14:20*

**Remember:** Scattered gaps are harmless. Day-long outages hurt.

**Point at:** the big percentage, then the two groups of lines

Now I break the sensor. I remove 10, 20, then 30 percent of the readings, one random hour at a time. Straight lines fill the gaps.

Look at the error on the right. With 30 percent missing, the error of DLinear rises by only 0.8 percent. Why? Because the hours before and after a small gap tell us almost everything.

Now I remove the same share, but in blocks of 24 hours, like a real power cut. A straight line cannot replace a full day and night. The error of DLinear rises by 25.5 percent.

So the question is not only how much data is missing. It is how it is missing.

**Words to know:** Outage = all readings lost for 24 hours or more.

## 20. The model, live

*55 seconds, from 14:20 to 15:15*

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

## 21. Thank you

*15 seconds, from 15:15 to 15:30*

**Remember:** Before a giant model, try a simple one first.

**Point at:** the repository link

So before you train a giant model, try a simple one first. All my code, data and results are at this link. Thank you for listening. I am happy to take your questions.

## Memory sheet

| Slide | Key idea |
|---|---|
| 1. The paper and my name | A question: are Transformers effective for forecasting? |
| 2. What is time series forecasting? | Use the past to predict the future, then measure the error. |
| 3. Two machines called transformer | One changes voltage. The other changes information. |
| 4. Why Transformers became popular | They won at language, then moved to images and time. |
| 5. Inside a Transformer | Values, embedding, position, attention, forecast. |
| 6. How attention works | Query asks, key answers, the score decides, the value is passed on. |
| 7. FEDformer, the Transformer I test | FEDformer pays attention to waves, not hours. |
| 8. The doubt: does order matter? | Shuffle the input. Who notices? |
| 9. Problem statement | The model is huge, and sensors fail. |
| 10. What the paper says | In the paper, the simple model wins in most cases. |
| 11. How DLinear works | Split, forecast each part, add back. |
| 12. What the model learned | It found the 24-hour day by itself. |
| 13. My contribution | Repeat it, move it, break it, be fair. |
| 14. Repeating the paper | The result is real, but the training recipe matters. |
| 15. How the data was collected | Four years of hourly weather, split in time order. |
| 16. How the models were trained | Guess, compare, correct, repeat. Keep the best version. |
| 18. When the sensor breaks | Scattered gaps are harmless. Day-long outages hurt. |
| 20. The model, live | This is not a video. DLinear runs inside the slide. |
| 21. Thank you | Before a giant model, try a simple one first. |
