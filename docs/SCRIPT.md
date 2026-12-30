# Speaker script

9 min 35 s, 1214 spoken words, about 125 words per minute.

Press **Next** (right arrow, space or clicker) once per slide. The whole slide opens in about two seconds, and its pictures keep moving while you speak, so take your time. Words in [square brackets] are actions, not speech. Keys: R plays the slide again, S opens these notes on your screen, T shows a timer.

Made by `scripts/make_documents.py`; edit `deck/src/script.json` instead.

## 1. The paper and my name

*25 seconds, from 0:00 to 0:25*

**Remember:** A question: are Transformers effective for forecasting?

**Point at:** the underlined word "Effective"

Assalam-o-alaikum. My name is Muhammad Salman Iqbal, from Robotics and AI at NUST.

The paper I studied asks a question: Are Transformers Effective for Time Series Forecasting? It was published in 2023 at AAAI, a top AI conference. I repeated it, and then I tested its simple model on weather from the Cholistan desert.

**Next:** First, what is forecasting?

## 2. What is time series forecasting?

*40 seconds, from 0:25 to 1:05*

**Remember:** Use the past to predict the future, then measure the error.

**Point at:** the shaded box, then the dashed box, then the gap

A time series is a list of values in time order, like your monthly electricity bill. Here it is temperature, one value every hour.

A forecaster is a computer model that predicts the next values. It studies the known past, the shaded box, and draws the future in blue. White is what really happened.

The gap is the error. We repeat this thousands of times. The average score is called mean squared error, or MSE. Lower is better.

**Words to know:** Time series = values in time order; Forecaster = a computer model that predicts the next values; MSE = the average of the squared errors; lower is better.

**Next:** Now the word Transformer. It has two meanings.

## 3. Two machines called transformer

*30 seconds, from 1:05 to 1:35*

**Remember:** One changes voltage. The other changes information.

**Point at:** the left machine, then the right machine, then the table

In Pakistan, a transformer is this one, on the street pole. Two coils and a magnetic field turn 11,000 volts into 400.

The AI Transformer has the same name but a different job. Every input looks at every other input, and new meaning comes out. One changes voltage. The other changes information, and it learns from examples.

**Words to know:** Coil = wire wound many times around iron; Attention = each input decides which other inputs matter.

**Next:** Why is the second one so famous?

## 4. Why Transformers became popular

*25 seconds, from 1:35 to 2:00*

**Remember:** They won at language, then moved to images and time.

**Point at:** each year, from left to right

It was born in 2017 for translating languages. Today it is the T in ChatGPT. It reads everything at once, links things that are far apart, and grows with data.

So researchers also tried it on time series. Then, in 2023, this paper asked: are they effective?

**Next:** Its key idea is attention.

## 5. How attention works

*30 seconds, from 2:00 to 2:30*

**Remember:** Query asks, key answers, the score decides, the value is passed on.

**Point at:** the hour with the word "asks", then the bright row in the map

Here are four days of temperature. One hour asks a question, the query. Every other hour offers an answer, the key. If they match well, the score is high and the line is thick. The value is the information that is passed on.

Every hour takes its turn. The map on the right shows all the links. It is powerful, but heavy.

**Words to know:** Query = what this hour is looking for; Key = what another hour offers; Value = the information that is passed on.

**Next:** This gives us two problems.

## 6. Problem statement

*30 seconds, from 2:30 to 3:00*

**Remember:** The model is huge, and sensors fail.

**Point at:** the big square, the small square, then the weather station

Problem one is size. A weight is a number that the model learns. FEDformer has 16.3 million. The simple model, DLinear, has about sixty-five thousand. About 252 of them fit inside one FEDformer. Is the big one worth it?

Problem two: in a desert, sensors fail, and the data has holes. The paper did not test this. I did.

**Words to know:** Weight = a number inside the model that is learned from data.

**Next:** What did the paper find?

## 7. What the paper says

*30 seconds, from 3:00 to 3:30*

**Remember:** In the paper, the simple model wins in most cases.

**Point at:** the blue dots moving to the left

These errors are printed in the paper. White is FEDformer. Blue is DLinear. Left is better. The simple model wins here, and in most of their tests on nine datasets.

The authors say that attention can lose the order of time. And a nice detail: this data comes from a real electricity transformer.

**Next:** How can such a small model win?

## 8. How DLinear works

*35 seconds, from 3:30 to 4:05*

**Remember:** Split, forecast each part, add back.

**Point at:** the top line, the bottom line, then the plus sign

DLinear has three steps. Split: the trend is the slow change, a 25-hour average. The remainder is mostly the daily up and down.

Forecast: each part goes through one linear layer. That is a weighted sum, like a recipe: a little from yesterday, a little from last week.

Add: put the two parts together. Blue is the forecast, and white is the real weather. That is the whole model.

**Words to know:** Trend = the slow change, a 25-hour average; Remainder = the data minus the trend; Linear layer = a weighted sum of the inputs.

**Next:** And we can look inside it.

## 9. What the model learned

*30 seconds, from 4:05 to 4:35*

**Remember:** It found the 24-hour day by itself.

**Point at:** the bright diagonal lines, then the blue bars

These are the real weights of my trained model. Bright means that this past hour matters. The diagonal lines are the same time of day, one day back, two days back.

The bars show the average, with peaks at 24, 48, 72 and 96 hours. Nobody told the model that a day has 24 hours. It learned this from the data.

**Words to know:** Weight = a number the model learns; a bigger one means more influence.

**Next:** So what is my own part?

## 10. My contribution

*30 seconds, from 4:35 to 5:05*

**Remember:** Repeat it, move it, break it, look back.

**Point at:** each pillar, from left to right

The paper stops on the left. I built a bridge to Cholistan with four pillars.

Repeat it: check the paper's result. Move it: use four years of desert weather. Break it: remove up to 30 percent of the input. Look back: is 4 days of past enough, or is 14 better?

All my results in this talk come from my own laptop.

**Next:** The first pillar: repeat it.

## 11. Repeating the paper

*30 seconds, from 5:05 to 5:35*

**Remember:** The result is real, but the training recipe matters.

**Point at:** the white circles, then the light blue dots, then the two rolling balls

White circles are the paper. With the authors' script of today, my error was up to 7.3 percent higher.

I found the reason in their code history: the learning steps are now 50 times larger. Large steps jump over the valley. Small steps settle in it. With the original recipe, I am within 2.0 percent. So the paper's result is real.

**Words to know:** Learning rate = the size of each learning step.

**Next:** The second pillar: new data.

## 12. How the data was collected

*25 seconds, from 5:35 to 6:00*

**Remember:** Four years of hourly desert weather, five measurements.

**Point at:** Cholistan on the map, then the five lines

I took hourly weather near Derawar Fort from Open-Meteo: temperature, humidity, wind, pressure and sunlight. That is about 175 thousand readings.

It is reanalysis, which means a weather model corrected with real observations. It is not one single sensor.

**Words to know:** Reanalysis = a weather model corrected with real observations.

**Next:** Let me show you one full year.

## 13. One year, and a fair exam

*25 seconds, from 6:00 to 6:25*

**Remember:** Learn on the past, test on weather the model has never seen.

**Point at:** the bright summer, then the three blocks below

Every column is one day of 2023. Bright means hot. Over the four years, the temperature goes from 3 to 47 degrees.

I split it in time order: 70 percent to learn, 10 to tune, and 20 for the exam. The model never sees the exam before.

**Words to know:** Validation data = the 10% used to choose the best version; Test data = the last 20%, used only for the final score.

**Next:** Now we train.

## 14. How the models were trained

*30 seconds, from 6:25 to 6:55*

**Remember:** Guess, compare, correct, repeat. Keep the best version.

**Point at:** the turning circle, then the falling lines

The model guesses, compares with the real answer, corrects its weights, and repeats. One full round is an epoch.

The error falls quickly and then stays flat. Already here, 14 days of input is better than 4. Each training took five minutes or less on my laptop. I trained each case three times, to rule out luck.

**Words to know:** Epoch = one full round through the training data; Loss = the error that training tries to make small.

**Next:** And now, the results.

## 15. Results on clean data

*35 seconds, from 6:55 to 7:30*

**Remember:** About 30 percent less error than copying yesterday.

**Point at:** the shaded forecast, then the blue line at the bottom

On the left is one example. Blue is the forecast, and white is the real weather.

On the right is the average error over the whole test period. The grey line is a simple guess: the same as yesterday. DLinear has about 30 percent less error at every distance.

And to be honest: for temperature alone, copying yesterday is just as good. The model wins mostly on wind and humidity.

**Words to know:** Baseline = a very simple method that a good model must beat.

**Next:** Now I break the sensor.

## 16. When the sensor breaks

*35 seconds, from 7:30 to 8:05*

**Remember:** Scattered gaps are harmless. Day-long outages hurt.

**Point at:** the top line, the bottom line, then the chart

Both lines have lost 30 percent of the readings. On top, one random hour at a time. Straight lines fill the gaps, and the error rises by only 0.8 percent, because the neighbouring hours are known.

Below, the same share is lost, but 24 hours at a time. Now the error rises by about 25.5 percent. So it is not only how much data is missing. It is how it is missing.

**Words to know:** Outage = all readings lost for 24 hours or more.

**Next:** So what is the answer?

## 17. The answer

*35 seconds, from 8:05 to 8:40*

**Remember:** A small model works in the desert, if it sees enough past.

**Point at:** the blue line, the dotted line, then my rule

So here is my answer. The blue line, DLinear with 14 days, has the lowest error in all three tests: clean data, scattered gaps and long outages.

The dotted line is the same model with only 4 days. It has more error everywhere. So more past helps.

My limits: one place, reanalysis data, and simulated failures. And the comparison with a Transformer comes from the paper.

**Next:** Now let us watch the model work.

## 18. The model, live

*45 seconds, from 8:40 to 9:25*

**Remember:** This is not a video. DLinear runs inside the slide.

**Point at:** the curves, then the wind gust on day 1, then the gap between blue and white

This is not a video. The model is running inside this slide, without internet. First it reads 14 days. Then it writes the next 4 days in blue. The curves show which past hours matter most.

[Let the days pass.] Now the real weather arrives in white. Watch the first evening. A strong wind comes, and it is about 4 degrees colder in one hour. The model could not see that coming.

Here the average miss is about 1.6 degrees. Over the whole test period it is about 2.1.

**Demo steps**

1. Press Next once. The scene plays by itself for 20 seconds and then stands still.
2. Start talking immediately. The first sentences fit the first part of the scene.
3. Do not press Next while it plays, or it jumps to the end.
4. To show it again, press R.
5. If something looks wrong, press R once. If it still looks wrong, say "the result is on the slides before" and press Next.

## 19. Thank you

*10 seconds, from 9:25 to 9:35*

**Remember:** Before a giant model, try a simple one first.

**Point at:** the repository link

So before you train a giant model, try a simple one first. Thank you. I am happy to take your questions.

# Backup slides

Open one only if somebody asks.

## 20. Inside a Transformer

*about 35 seconds*

**Remember:** Values, embedding, position, attention, forecast.

**Point at:** each part, from left to right

Start on the left with the past values. Embedding turns each hour into a list of numbers. Then a position code is added. It tells the model which hour came first, second and third.

Next is the main block. In attention, the hours share information. Then a small network, called feed-forward, processes each hour alone. This block repeats several times. At the end, the last layer gives the forecast.

**Words to know:** Embedding = turning one value into a list of numbers; Position code = a pattern that marks the order; Feed-forward = a small network that works on each hour alone.

## 21. FEDformer, the Transformer in the paper's chart

*about 35 seconds*

**Remember:** FEDformer pays attention to waves, not hours.

**Point at:** the turning circles, then the blue line

Any curve can be made by adding simple waves. This is called the Fourier transform. One wave of 24 hours already looks like day and night. With six waves, the weather begins to appear. With forty, the curve is almost complete.

FEDformer uses this. It splits off the slow trend, keeps 64 waves at most, and applies attention to the waves, not to the hours. That is less work. The F, E and D mean Frequency Enhanced Decomposed.

**Words to know:** Fourier transform = writing a curve as a sum of waves; Mode = one of these waves.

## 22. The doubt: does order matter?

*about 45 seconds*

**Remember:** Shuffle the input. Who notices?

**Point at:** the moving tiles, then the bars

Attention compares hours, but by itself it does not know which came first. In a sentence, mixed words still carry some meaning. In a time series, the order is the message.

So the authors shuffled the input. If a model really uses the order, its error must go up. On exchange rates, the error of the linear model rose by 27 percent. The Transformers did not notice at all.

To be fair, on the ETTh1 data FEDformer did notice, with 73 percent. So the doubt is serious, but it is not true for every dataset.

**Words to know:** Shuffle = to put in a random order.

## Memory sheet

| Slide | First words | Key idea |
|---|---|---|
| 1. The paper and my name | Assalam-o-alaikum. | A question: are Transformers effective for forecasting? |
| 2. What is time series forecasting? | A time series is a list of values in time order, like your monthly electricity bill. | Use the past to predict the future, then measure the error. |
| 3. Two machines called transformer | In Pakistan, a transformer is this one, on the street pole. | One changes voltage. The other changes information. |
| 4. Why Transformers became popular | It was born in 2017 for translating languages. | They won at language, then moved to images and time. |
| 5. How attention works | Here are four days of temperature. | Query asks, key answers, the score decides, the value is passed on. |
| 6. Problem statement | Problem one is size. | The model is huge, and sensors fail. |
| 7. What the paper says | These errors are printed in the paper. | In the paper, the simple model wins in most cases. |
| 8. How DLinear works | DLinear has three steps. | Split, forecast each part, add back. |
| 9. What the model learned | These are the real weights of my trained model. | It found the 24-hour day by itself. |
| 10. My contribution | The paper stops on the left. | Repeat it, move it, break it, look back. |
| 11. Repeating the paper | White circles are the paper. | The result is real, but the training recipe matters. |
| 12. How the data was collected | I took hourly weather near Derawar Fort from Open-Meteo: | Four years of hourly desert weather, five measurements. |
| 13. One year, and a fair exam | Every column is one day of 2023. | Learn on the past, test on weather the model has never seen. |
| 14. How the models were trained | The model guesses, compares with the real answer, corrects its weights, and repeats. | Guess, compare, correct, repeat. Keep the best version. |
| 15. Results on clean data | On the left is one example. | About 30 percent less error than copying yesterday. |
| 16. When the sensor breaks | Both lines have lost 30 percent of the readings. | Scattered gaps are harmless. Day-long outages hurt. |
| 17. The answer | So here is my answer. | A small model works in the desert, if it sees enough past. |
| 18. The model, live | This is not a video. | This is not a video. DLinear runs inside the slide. |
| 19. Thank you | So before you train a giant model, try a simple one first. | Before a giant model, try a simple one first. |
