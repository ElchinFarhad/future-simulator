# Future Simulator

A personal Monte Carlo life simulator. You describe a few life paths: a career route plus the weekly habits you'd keep. The page then replays 1,000 possible futures for each path, chance events included, and shows how they spread out year by year.

**Live:** https://elchinfarhad.github.io/future-simulator/

Everything runs in the browser, in one self-contained `index.html` with no build step and no dependencies.

## What it does

- **Games.** Three games on the same engine: *Which future wins?* (guess the better of two weekly plans, with a streak that gets harder), *Live it year by year* (five years, one dilemma and one weekly plan per year, real luck, a badge and how many simulated lives you beat), and *In your control?* (a ten-question Stoic sorting quiz). Best scores are saved.

- **English and Azerbaijani.** Switch with the EN / AZ buttons in the header. The whole page, the forecasts and Claude's replies follow the language you pick.
- **Quick start.** Pick the future you want, set your free hours, and press "Show me my future". It builds a plan, takes you to your 1,000 lives and spins for you.
- **Simple view.** Opens with the essentials; "Show all tools" reveals sensitivity, path swaps, the event editor and the model notes.

- **Fan chart.** For each path it plots the median future, the middle 50% and the 10–90% band, plus 40 individual futures, for a life score or any single area (career, skills, health, relationships, meaning, savings runway).
- **The forecast.** Plain-language predictions: the chance of a breakthrough and its most likely year, the chance of ending up worse off than today, burnout risk and its peak year, and which events show up most often in your worst and best futures.
- **The cost of waiting.** The same path started now, or after 1, 2 or 3 more years of living as you do today.
- **Suggestions and best-plan search.** Single-habit sensitivity, plus a search over 160 weekly plans that fit your free hours. Plans are scored as 60% typical outcome and 40% bad-case outcome.
- **Your 1,000 lives.** Every simulated life is a dot. Group them by what happened (broke through, burned out, bad luck, quiet) or sort them by final score, hover to read any life, or spin to land on the one that could be yours.
- **Talk to your future self.** Chat with the you from any single simulated life, who remembers that life year by year. Replies can be read aloud.
- **Life clock.** Once you set your birth year, the header counts down the seconds left to about 81, and how much each day of not starting costs.
- **Every future, best to worst.** Real runs at the 95th, 75th, 50th, 25th and 5th percentiles, or a random one, shown year by year.
- **Same luck, two lives.** One run of luck, lived as you do today and lived on the chosen path.
- **Your life in weeks.** A Stoic memento mori calendar with the simulated years highlighted.
- **Editable everything.** Starting scores, today's habits, the weights of what matters to you, free hours, and chance events (odds, effects, special effects).
- **Claude features.** These only work in the claude.ai artifact: the future-self chat, voice playback, a letter from a simulated future you, a day in your life at the horizon, a front page from the horizon, and a written forecast with 90-day actions.

## Running it

Open `index.html` in any modern browser. Outside claude.ai, your setup is saved to `localStorage` and the Claude-written features are hidden. The hosted version on claude.ai saves privately to your account and enables the Claude features.

## Testing

```bash
npm install
npm test
```

`tests/smoke.test.js` loads the page in jsdom, runs the simulation and checks that the forecast, the cost of waiting, the suggestions and the best-plan search all produce output without errors.

## The model, honestly

Each future steps one year at a time. Habits nudge each area every year, with Gaussian noise added, and listed events fire at their yearly odds. Learning builds skills with diminishing returns. A weekly load above about 55 hours raises burnout risk. On the career paths, each job application has a small yearly hit rate that grows with skills. Own-product traction depends on side-project hours and skills. Savings runway grows with savings rate and pay, about half of any pay rise is spent, and invested savings return about 6% a year with crash risk.

Every rate is a hand-set rule of thumb, not fitted to data. Use it to compare paths and see which levers matter, not as a prophecy.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app: markup, styles, simulation and UI |
| `tests/smoke.test.js` | Headless smoke test |
| `package.json` | Test runner setup |
| `.github/workflows/pages.yml` | Publishes `index.html` to GitHub Pages on every push to `main` |
