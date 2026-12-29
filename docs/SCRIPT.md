# Speaker script

9 min 30 s, 1186 spoken words, about 125 words per minute.

Press **Next** (right arrow, space or clicker) once per slide. Each slide plays its whole animation alone. If you press Next too early, the animation finishes first, and the next press moves on. Words in [square brackets] are actions, not speech. Keys: R plays the slide again, S opens these notes on your screen, T shows a timer.

Made by `scripts/make_documents.py`; edit `deck/src/script.json` instead.

## 1. The paper and my name

*25 seconds, from 0:00 to 0:25*

**Remember:** A question: are Transformers effective for forecasting?

**Point at:** the underlined word "Effective"

Assalam-o-alaikum. My name is Muhammad Salman Iqbal, from Robotics and AI at NUST.

The paper I studied asks a question: Are Transformers Effective for Time Series Forecasting? It was published in 2023 at AAAI, a top AI conference. I repeated it, and then I tested it in the Cholistan desert.

**Next:** First, what is forecasting?

## 2. What is time series forecasting?

*45 seconds, from 0:25 to 1:10*

**Remember:** Use the past to predict the future, then measure the error.

**Point at:** the shaded box, then the dashed box, then the gap

A time series is a list of values in time order, like your monthly electricity bill. Here it is temperature, one value for every hour.

A forecaster is a computer model that predicts the next values. It studies the known past, the shaded box, and draws the future. Blue is the forecast. White is what really happened.

The gap is the error. We repeat this thousands of times and take the average. The score is mean squared error, or MSE. Lower is better.

**Words to know:** Time series = values in time order; Forecaster = a computer model that predicts the next values; MSE = the average of the squared errors; lower is better.

**Next:** Now the word Transformer. It has two meanings.

## 3. Two machines called transformer

*30 seconds, from 1:10 to 1:40*

**Remember:** One changes voltage. The other changes information.

**Point at:** the left machine, then the right machine, then the table

In Pakistan, a transformer is this one, on the street pole. Two coils and a magnetic field turn 11,000 volts into 400.

The AI Transformer has the same name but a different job. Every input looks at every other input, and new meaning comes out. One changes voltage. The other changes information, and it learns from examples.

**Words to know:** Coil = wire wound many times around iron; Attention = each input decides which other inputs matter.

**Next:** Why is the second one so famous?

## 4. Why Transformers became popular

*25 seconds, from 1:40 to 2:05*

**Remember:** They won at language, then moved to images and time.

**Point at:** each year, from left to right

It was born in 2017 for translating languages. Today it is the T in ChatGPT. It reads everything at once, links things that are far apart, and grows with data.

So people also tried it on time series. FEDformer is the one that I test.

**Next:** Its key idea is attention.

## 5. How attention works

*35 seconds, from 2:05 to 2:40*

**Remember:** Query asks, key answers, the score decides, the value is passed on.

**Point at:** the blue dot called "now", then the map

Here are four days of temperature. The newest hour asks a question, the query. Every other hour offers an answer, the key. If they match well, the score is high and the line is thick. The value is the information that is passed on.

Then every hour does the same. The map on the right shows all the links. It is powerful, but heavy. FEDformer does this on waves instead of hours.

**Words to know:** Query = what this hour is looking for; Key = what another hour offers; Value = the information that is passed on.

**Next:** This gives us two problems.

## 6. Problem statement

*35 seconds, from 2:40 to 3:15*

**Remember:** The model is huge, and sensors fail.

**Point at:** the small tiles that fill the big square, then the weather station

Problem one is size. A weight is a number that the model learns. FEDformer has 16.3 million. The simple model, DLinear, has about sixty-five thousand. Each small tile here is one DLinear, and about 252 of them fit inside. Is the big one worth it?

Problem two: in a desert, sensors fail, and the data has holes. Which model survives?

**Words to know:** Weight = a number inside the model that is learned from data.

**Next:** What did the paper find?

## 7. What the paper says

*30 seconds, from 3:15 to 3:45*

**Remember:** In the paper, the simple model wins in most cases.

**Point at:** the blue dots moving to the left

These are the paper's errors, for forecasts from 4 to 30 days. White is FEDformer. Blue is DLinear. Left is better. The simple model wins here, and it wins in most of their tests on nine datasets.

The authors say that attention can lose the order of time. And a nice detail: this data comes from a real electricity transformer.

**Next:** How can such a small model win?

## 8. How DLinear works

*35 seconds, from 3:45 to 4:20*

**Remember:** Split, forecast each part, add back.

**Point at:** the top line, the bottom line, then the plus sign

DLinear has three steps. Split: the trend is the slow change, a 25-hour average. The remainder is mostly the daily up and down.

Forecast: each part goes through one linear layer. That is a weighted sum, like a recipe: a little from yesterday, a little from last week.

Add: put the two parts together. Blue is the forecast, and white is the real weather. That is the whole model.

**Words to know:** Trend = the slow change, a 25-hour average; Remainder = the data minus the trend; Linear layer = a weighted sum of the inputs.

**Next:** And we can look inside it.

## 9. What the model learned

*30 seconds, from 4:20 to 4:50*

**Remember:** It found the 24-hour day by itself.

**Point at:** the bright diagonal lines, then the blue bars

These are the real weights of my trained model. Bright means that this past hour matters. The diagonal lines are the same time of day, one day back, two days back.

Below is the average, with peaks at 24, 48, 72 and 96 hours. Nobody told the model that a day has 24 hours. It learned this from the data.

**Words to know:** Weight = a number the model learns; a bigger one means more influence.

**Next:** So what is my own part?

## 10. My contribution

*30 seconds, from 4:50 to 5:20*

**Remember:** Repeat it, move it, break it, be fair.

**Point at:** each pillar as it comes up

The paper stops on the left. I built a bridge to Cholistan with four pillars.

Repeat it: check the paper's result. Move it: use four years of desert weather. Break it: remove up to 30 percent of the input. Be fair: DLinear normally sees 14 days and FEDformer only 4, so I also gave both the same 4 days.

**Next:** The first pillar: repeat it.

## 11. Repeating the paper

*30 seconds, from 5:20 to 5:50*

**Remember:** The result is real, but the training recipe matters.

**Point at:** the white circles, then the blue dots

White circles are the paper. With the authors' script of today, my error was up to 7.3 percent higher.

I found the reason in their code history: the learning steps are now 50 times larger. Large steps jump over the valley. Small steps settle in it. With the original recipe, I am within 2.0 percent. So the paper's result is real.

**Words to know:** Learning rate = the size of each learning step.

**Next:** The second pillar: new data.

## 12. How the data was collected

*35 seconds, from 5:50 to 6:25*

**Remember:** Four years of hourly weather, split in time order.

**Point at:** Cholistan on the map, then the bright summer, then the last block

I took hourly weather near Derawar Fort from Open-Meteo: temperature, humidity, wind, pressure and sunlight. It is reanalysis, which means a weather model corrected with real observations.

This is one year. Bright means hot. The range over four years is 3 to 47 degrees.

I split it in time order: 70 percent to learn, 10 to tune, and 20 for the exam. The model never sees the exam before.

**Words to know:** Reanalysis = a weather model corrected with real observations; Validation data = the 10% used to choose the best version; Test data = the last 20%, used only for the final score.

**Next:** Now we train.

## 13. How the models were trained

*30 seconds, from 6:25 to 6:55*

**Remember:** Guess, compare, correct, repeat. Keep the best version.

**Point at:** the turning circle, then the falling lines

The model guesses, compares with the real answer, corrects its weights, and repeats. One full round is an epoch.

DLinear learns quickly on my laptop. FEDformer needs a graphics card, so I used Google Colab. I used the authors' settings, tuned nothing, and repeated each training two or three times, to rule out luck.

**Words to know:** Epoch = one full round through the training data.

**Next:** And now, the results.

## 14. Results on clean data

*30 seconds, from 6:55 to 7:25*

**Remember:** DLinear has the lowest error, but the gap is small.

**Point at:** the shaded forecast, then the two lowest lines

On the left is one example. Both forecasts follow the real weather for four days.

On the right is the average error over the whole test period. DLinear is lowest at every distance. But the gap to FEDformer is small, and only at 14 days ahead is it statistically clear.

And to be honest: for temperature alone, FEDformer is a little better.

**Words to know:** Statistically clear = the difference stays when I resample the test weeks many times.

**Next:** Now I break the sensor.

## 15. When the sensor breaks

*35 seconds, from 7:25 to 8:00*

**Remember:** Scattered gaps are harmless. Day-long outages hurt.

**Point at:** the big percentage, then the two groups of lines

I remove up to 30 percent of the readings, one random hour at a time. Straight lines fill the gaps. DLinear's error rises by only 0.8 percent, because the neighbouring hours are known.

Now I remove the same share in 24-hour outages. DLinear's error rises by 25.5 percent, and FEDformer's by 38.3. So it is not only how much data is missing. It is how it is missing.

**Words to know:** Outage = all readings lost for 24 hours or more.

**Next:** So what is the answer?

## 16. The answer

*35 seconds, from 8:00 to 8:35*

**Remember:** The simple model keeps up. With the same past, it is a tie.

**Point at:** the solid line, then the dotted line

With 14 days of input, DLinear has the lowest error in all three tests.

Now look at the dotted line. This is DLinear with only 4 days, the same as FEDformer. There is no clear winner. So the advantage comes from reading more past, and a small model can do that cheaply.

My limits: one place, reanalysis data, simulated failures, and only one Transformer.

**Next:** Now let us watch the model work.

## 17. The model, live

*45 seconds, from 8:35 to 9:20*

**Remember:** This is not a video. DLinear runs inside the slide.

**Point at:** the curves, then the wind gust on day 1, then the gap between blue and white

This is not a video. The model is running inside this slide, without internet. First it reads 14 days. Then it writes the next 4 days in blue. The curves show which past hours matter most.

[Let the days pass.] Now the real weather arrives in white. Watch the first evening. A strong wind comes, and it is about 4 degrees colder in one hour. The model could not see that coming.

Here the average miss is about 1.6 degrees. Over the whole test period it is about 2.1.

**Demo steps**

1. Press Next once. The scene plays by itself for about 20 seconds.
2. Start talking immediately. The first two sentences fit the first part of the scene.
3. To show it again, press R.
4. If something looks wrong, press R once. If it still looks wrong, say "the result is on the slides before" and press Next.

## 18. Thank you

*10 seconds, from 9:20 to 9:30*

**Remember:** Before a giant model, try a simple one first.

**Point at:** the repository link

So before you train a giant model, try a simple one first. Thank you. I am happy to take your questions.

# Backup slides

Open one only if somebody asks.

## 19. Inside a Transformer

*about 35 seconds*

**Remember:** Values, embedding, position, attention, forecast.

**Point at:** each part, from left to right

Start on the left with the past values. Embedding turns each hour into a list of numbers. Then a position code is added. It tells the model which hour came first, second and third.

Next is the main block. In attention, the hours share information. Then a small network, called feed-forward, processes each hour alone. This block repeats several times. At the end, the last layer gives the forecast.

**Words to know:** Embedding = turning one value into a list of numbers; Position code = a pattern that marks the order; Feed-forward = a small network that works on each hour alone.

## 20. FEDformer, the Transformer I test

*about 35 seconds*

**Remember:** FEDformer pays attention to waves, not hours.

**Point at:** the turning circles, then the blue line

Any curve can be made by adding simple waves. This is called the Fourier transform. One wave of 24 hours already looks like day and night. With six waves, the weather begins to appear. With forty, the curve is almost complete.

FEDformer uses this. It splits off the slow trend, keeps 64 waves at most, and applies attention to the waves, not to the hours. That is less work. The F, E and D mean Frequency Enhanced Decomposed.

**Words to know:** Fourier transform = writing a curve as a sum of waves; Mode = one of these waves.

## 21. The doubt: does order matter?

*about 45 seconds*

**Remember:** Shuffle the input. Who notices?

**Point at:** the moving tiles, then the bars

Attention compares hours, but by itself it does not know which came first. In a sentence, mixed words still carry some meaning. In a time series, the order is the message.

So the authors shuffled the input. If a model really uses the order, its error must go up. On exchange rates, the error of the linear model rose by 27 percent. The Transformers did not notice at all.

To be fair, on the ETTh1 data FEDformer did notice, with 73 percent. So the doubt is serious, but it is not true for every dataset.

**Words to know:** Shuffle = to put in a random order.

## Memory sheet

| Slide | Key idea |
|---|---|
| 1. The paper and my name | A question: are Transformers effective for forecasting? |
| 2. What is time series forecasting? | Use the past to predict the future, then measure the error. |
| 3. Two machines called transformer | One changes voltage. The other changes information. |
| 4. Why Transformers became popular | They won at language, then moved to images and time. |
| 5. How attention works | Query asks, key answers, the score decides, the value is passed on. |
| 6. Problem statement | The model is huge, and sensors fail. |
| 7. What the paper says | In the paper, the simple model wins in most cases. |
| 8. How DLinear works | Split, forecast each part, add back. |
| 9. What the model learned | It found the 24-hour day by itself. |
| 10. My contribution | Repeat it, move it, break it, be fair. |
| 11. Repeating the paper | The result is real, but the training recipe matters. |
| 12. How the data was collected | Four years of hourly weather, split in time order. |
| 13. How the models were trained | Guess, compare, correct, repeat. Keep the best version. |
| 14. Results on clean data | DLinear has the lowest error, but the gap is small. |
| 15. When the sensor breaks | Scattered gaps are harmless. Day-long outages hurt. |
| 16. The answer | The simple model keeps up. With the same past, it is a tie. |
| 17. The model, live | This is not a video. DLinear runs inside the slide. |
| 18. Thank you | Before a giant model, try a simple one first. |
