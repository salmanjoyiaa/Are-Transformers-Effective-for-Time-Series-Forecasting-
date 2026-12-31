# Speaker script

6 min 30 s, 804 spoken words, about 125 words per minute.

Press **Next** (right arrow, space or clicker) once per slide. The whole slide opens in about two seconds, and its pictures keep moving while you speak, so take your time. Words in [square brackets] are actions, not speech. Keys: R plays the slide again, S opens these notes on your screen, T shows a timer.

Made by `scripts/make_documents.py`; edit `deck/src/script.json` instead.

## 1. The paper and my name

*15 seconds, from 0:00 to 0:15*

**Remember:** A short story: a giant model, a tiny model and a desert.

**Point at:** the underlined word "Effective"

Assalam-o-alaikum. I am Muhammad Salman Iqbal, from Robotics and AI at NUST.

I will tell you a short story about a giant model, a tiny model, and a desert.

**Next:** The story begins with this paper.

## 2. The paper in one picture

*25 seconds, from 0:15 to 0:40*

**Remember:** One past, two models, one exam.

**Point at:** the past on the left, the two boxes, then the exam on the right

In 2023, big Transformer models were very popular for forecasting. Four researchers asked a simple question: do we really need them?

They gave a tiny model, DLinear, the same exam. The giant, FEDformer, has about 16.3 million weights. The tiny one has about sixty-five thousand.

**Words to know:** Weight = a number inside the model that is learned from data; FEDformer = a Transformer from 2022, the best one before this paper.

**Next:** But what is this exam?

## 3. What is forecasting?

*25 seconds, from 0:40 to 1:05*

**Remember:** Use the past to predict the future. Lower error is better.

**Point at:** the dark box, the dashed box, then the gap

It is forecasting. The model reads the past, the dark box, and draws the next four days in blue. White is what really happened.

The gap is the error. We square every error and take the average. This is the mean squared error, MSE. Lower is better.

**Words to know:** Forecaster = a computer model that predicts the next values; MSE = the average of the squared errors; lower is better.

**Next:** Now meet the giant.

## 4. Two machines called transformer

*35 seconds, from 1:05 to 1:40*

**Remember:** One changes voltage. The other changes information.

**Point at:** the left machine, then the right machine

In Pakistan, a transformer is this one, on the street pole. It changes voltage.

The AI Transformer has the same name, but it changes information. Every input looks at every other input and asks: are you important for me? This is called attention.

But the authors had a doubt. Attention alone does not know what came first. And in time, order is everything.

**Words to know:** Attention = each input decides which other inputs matter.

**Next:** So how does the tiny model work?

## 5. How DLinear works

*30 seconds, from 1:40 to 2:10*

**Remember:** Split, forecast each part, add back.

**Point at:** the top line, the bottom line, then the plus sign

It has three steps. One: split. The slow change is the trend. The rest is mostly the daily up and down.

Two: forecast. Each part goes through one simple layer. It is like a recipe: a little from yesterday, a little from last week.

Three: add the two parts together. That is the whole model.

**Words to know:** Trend = the slow change, a 25-hour average; Remainder = the data minus the trend; Linear layer = a weighted sum of the inputs.

**Next:** So, who won the exam?

## 6. What the paper found

*30 seconds, from 2:10 to 2:40*

**Remember:** In the paper, the tiny model usually wins.

**Point at:** the blue dots on the left, then the last row

These errors are printed in the paper. White is the giant, blue is the tiny one, and left is better.

The tiny model wins in all four rows. For 30 days ahead, its error is about 7 percent lower. And it won most of their tests, on nine datasets.

**Next:** But the paper never went to a desert. Here my part begins.

## 7. My contribution

*30 seconds, from 2:40 to 3:10*

**Remember:** Repeat it, move it, break it, look back.

**Point at:** each pillar, from left to right

I built a bridge from the paper to Cholistan, with four pillars.

Repeat it: is the paper's result true? Move it: does the tiny model work on desert weather? Break it: what happens when sensors fail? And look back: how many days of the past does it need?

All my results today come from my own laptop.

**Next:** The first pillar: repeat it.

## 8. Repeating the paper

*30 seconds, from 3:10 to 3:40*

**Remember:** The result is real, but the training recipe matters.

**Point at:** the white circles, the light blue dots, then the two rolling balls

White circles are the paper. With the authors' script of today, in three runs, my error was up to 7.3 percent higher. Why?

Their learning steps are now 50 times larger, so the model jumps over the best point. With the original small steps, I am within 2.0 percent. So the paper's result is real.

**Words to know:** Learning rate = the size of each learning step.

**Next:** The second pillar: move it to the desert.

## 9. My desert data

*25 seconds, from 3:40 to 4:05*

**Remember:** Learn on the past, test on weather the model has never seen.

**Point at:** Cholistan on the map, the five lines, then the three blocks

I took four years of hourly weather near Derawar Fort, with five measurements. It is reanalysis data: a weather model corrected with real observations.

Then I cut it in time order. The model learns from the first 70 percent, tunes on 10, and takes its exam on the last 20.

**Words to know:** Reanalysis = a weather model corrected with real observations; Tune = choose the best version of the model.

**Next:** And here is the exam result.

## 10. Results on clean data

*30 seconds, from 4:05 to 4:35*

**Remember:** About 30 percent less error than copying yesterday.

**Point at:** the blue forecast, then the row of percentages

On the left is one example. On the right is the average over the whole test.

The grey line is a simple trick: copy yesterday. The tiny model has about 30 percent less error, at every distance.

To be honest, for temperature alone, copying yesterday is just as good. The model wins mostly on wind and humidity.

**Words to know:** Baseline = a very simple method that a good model must beat.

**Next:** The third pillar: now I break the sensor.

## 11. When the sensor breaks

*35 seconds, from 4:35 to 5:10*

**Remember:** Scattered gaps are harmless. Day-long outages hurt.

**Point at:** the top line, the bottom line, then the chart

Both lines lost 30 percent of their readings. On top, one random hour at a time. The error rises by only 0.8 percent, because the hours next to a gap are known.

Below, the sensor is silent for 24 hours at a time. Now the error rises by 25.5 percent.

So it matters not only how much data we lose, but how.

**Words to know:** Outage = all readings lost for 24 hours or more.

**Next:** Now let us watch the model work.

## 12. The model, live

*35 seconds, from 5:10 to 5:45*

**Remember:** This is not a video. DLinear runs inside the slide.

**Point at:** the curves, the orange mark of the wind gust, then the average miss

This is not a video. The model runs inside this slide. It reads 14 days, then it writes the next four in blue.

[Wait until the white line starts.] Now the real weather arrives in white. Look at the orange mark, on the first evening. A strong wind comes, and it is about 4 degrees colder in one hour. The model could not know that.

Still, its average miss here is only about 1.6 degrees.

**Demo steps**

1. Press Next once. The scene plays by itself for 20 seconds and then stands still.
2. Start talking immediately. The white line starts after about 8 seconds, the wind gust after about 11.
3. Do not press Next while it plays, or it jumps to the end.
4. To show it again, press R.
5. If something looks wrong, press R once. If it still looks wrong, say "the result is on the slides before" and press Next.

**Next:** So, what is the answer?

## 13. The answer

*35 seconds, from 5:45 to 6:20*

**Remember:** A small model works in the desert, if it sees enough past.

**Point at:** the blue line, then the three points, then my rule

Are Transformers effective? In the paper, the tiny model usually beats them. In my desert test, it works well too.

The last pillar, look back: 14 days of the past beat 4, in all three tests. And long outages hurt, so repair them first.

My limits: one place, reanalysis data, and simulated failures. The comparison with a Transformer in this talk is the paper's.

**Next:** And the moral of the story?

## 14. Thank you

*10 seconds, from 6:20 to 6:30*

**Remember:** Before you train a giant, try something small.

**Point at:** the three points

Before you train a giant, try something small first. Thank you. I am happy to take your questions.

# Backup slides

Open one only if somebody asks.

## 15. Why Transformers became popular

*about 25 seconds*

**Remember:** They won at language, then moved to images and time.

**Point at:** each year, from left to right

It was born in 2017 for translating languages. Today it is the T in ChatGPT. It reads everything at once, links things that are far apart, and grows with data.

So researchers also tried it on time series. Then, in 2023, this paper asked: are they effective?

## 16. How attention works

*about 30 seconds*

**Remember:** Query asks, key answers, the score decides, the value is passed on.

**Point at:** the hour with the word "asks", then the bright row in the map

Here are four days of temperature. One hour asks a question, the query. Every other hour offers an answer, the key. If they match well, the score is high and the line is thick. The value is the information that is passed on.

Every hour takes its turn. The map on the right shows all the links. It is powerful, but heavy.

**Words to know:** Query = what this hour is looking for; Key = what another hour offers; Value = the information that is passed on.

## 17. Problem statement

*about 30 seconds*

**Remember:** The model is huge, and sensors fail.

**Point at:** the big square, the small square, then the weather station

Problem one is size. A weight is a number that the model learns. FEDformer has 16.3 million. The simple model, DLinear, has about sixty-five thousand. About 252 of them fit inside one FEDformer. Is the big one worth it?

Problem two: in a desert, sensors fail, and the data has holes. The paper did not test this. I did.

**Words to know:** Weight = a number inside the model that is learned from data.

## 18. What the model learned

*about 30 seconds*

**Remember:** It found the 24-hour day by itself.

**Point at:** the bright diagonal lines, then the blue bars

These are the real weights of my trained model. Bright means that this past hour matters. The diagonal lines are the same time of day, one day back, two days back.

The bars show the average, with peaks at 24, 48, 72 and 96 hours. Nobody told the model that a day has 24 hours. It learned this from the data.

**Words to know:** Weight = a number the model learns; a bigger one means more influence.

## 19. One year, and a fair exam

*about 25 seconds*

**Remember:** Learn on the past, test on weather the model has never seen.

**Point at:** the bright summer, then the three blocks below

Every column is one day of 2023. Bright means hot. Over the four years, the temperature goes from 3 to 47 degrees.

I split it in time order: 70 percent to learn, 10 to tune, and 20 for the exam. The model never sees the exam before.

**Words to know:** Validation data = the 10% used to choose the best version; Test data = the last 20%, used only for the final score.

## 20. How the models were trained

*about 30 seconds*

**Remember:** Guess, compare, correct, repeat. Keep the best version.

**Point at:** the turning circle, then the falling lines

The model guesses, compares with the real answer, corrects its weights, and repeats. One full round is an epoch.

The error falls quickly and then stays flat. Already here, 14 days of input is better than 4. Each training took five minutes or less on my laptop. I trained each case three times, to rule out luck.

**Words to know:** Epoch = one full round through the training data; Loss = the error that training tries to make small.

## 21. Inside a Transformer

*about 35 seconds*

**Remember:** Values, embedding, position, attention, forecast.

**Point at:** each part, from left to right

Start on the left with the past values. Embedding turns each hour into a list of numbers. Then a position code is added. It tells the model which hour came first, second and third.

Next is the main block. In attention, the hours share information. Then a small network, called feed-forward, processes each hour alone. This block repeats several times. At the end, the last layer gives the forecast.

**Words to know:** Embedding = turning one value into a list of numbers; Position code = a pattern that marks the order; Feed-forward = a small network that works on each hour alone.

## 22. FEDformer, the Transformer in the paper's chart

*about 35 seconds*

**Remember:** FEDformer pays attention to waves, not hours.

**Point at:** the turning circles, then the blue line

Any curve can be made by adding simple waves. This is called the Fourier transform. One wave of 24 hours already looks like day and night. With six waves, the weather begins to appear. With forty, the curve is almost complete.

FEDformer uses this. It splits off the slow trend, keeps 64 waves at most, and applies attention to the waves, not to the hours. That is less work. The F, E and D mean Frequency Enhanced Decomposed.

**Words to know:** Fourier transform = writing a curve as a sum of waves; Mode = one of these waves.

## 23. The doubt: does order matter?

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
| 1. The paper and my name | Assalam-o-alaikum. | A short story: a giant model, a tiny model and a desert. |
| 2. The paper in one picture | In 2023, big Transformer models were very popular for forecasting. | One past, two models, one exam. |
| 3. What is forecasting? | It is forecasting. | Use the past to predict the future. Lower error is better. |
| 4. Two machines called transformer | In Pakistan, a transformer is this one, on the street pole. | One changes voltage. The other changes information. |
| 5. How DLinear works | It has three steps. | Split, forecast each part, add back. |
| 6. What the paper found | These errors are printed in the paper. | In the paper, the tiny model usually wins. |
| 7. My contribution | I built a bridge from the paper to Cholistan, with four pillars. | Repeat it, move it, break it, look back. |
| 8. Repeating the paper | White circles are the paper. | The result is real, but the training recipe matters. |
| 9. My desert data | I took four years of hourly weather near Derawar Fort, with five measurements. | Learn on the past, test on weather the model has never seen. |
| 10. Results on clean data | On the left is one example. | About 30 percent less error than copying yesterday. |
| 11. When the sensor breaks | Both lines lost 30 percent of their readings. | Scattered gaps are harmless. Day-long outages hurt. |
| 12. The model, live | This is not a video. | This is not a video. DLinear runs inside the slide. |
| 13. The answer | Are Transformers effective? | A small model works in the desert, if it sees enough past. |
| 14. Thank you | Before you train a giant, try something small first. | Before you train a giant, try something small. |
