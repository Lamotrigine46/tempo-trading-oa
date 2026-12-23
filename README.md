# Tempo · Mental maths for trading OAs

[**Practise in your browser**](https://lamotrigine46.github.io/tempo-trading-oa/) · [Offline app (ZIP)](https://lamotrigine46.github.io/tempo-trading-oa/downloads/Tempo-v1.0.0.zip) · [20 worked examples](docs/drill-guide.md) · [中文说明](docs/README.zh-CN.md)

![Tempo example. The answer to 87 times 49 is 4,263. Finishing in 7.2 seconds against a five-second target counts as correct but late.](docs/tempo.svg)

I made Tempo while preparing for trading online assessments (OAs). I could often get the right answer, but I had no idea whether I was taking five seconds or fifteen. A single score hid the difference between a slow calculation and a mistake.

Tempo times each answer, shows where the seconds went and lets you retry the questions that cost you time. I’m sharing it for anyone preparing on their own. It’s free, works offline and needs no account.

## Try a two-minute set

1. Open the [practice page](https://lamotrigine46.github.io/tempo-trading-oa/). To practise offline, download the ZIP above, extract `Tempo.html` and double-click it. That one file contains the whole app.
2. Choose **Mixed · Advanced · 10 questions · 12s · Pace check**. The target time adds up to two minutes. Take longer if you need to.
3. Press **Enter** to start. After the three-second countdown, type each answer and press **Enter** to submit. Press **S** to skip.
4. Open a bar on the review chart to see the question, your answer and a mental shortcut. Select **Retry missed & late** to revisit those questions or **Fresh questions** to test the method on new numbers.

No calculator is needed. If you hit a wall, give yourself more time before changing the difficulty. That way you can see which part of the calculation needs work.

## Two ways to use the clock

| Mode | What happens at zero | When to use it |
| --- | --- | --- |
| **Pace check** | The clock turns red and counts up. You can finish and earn credit for a late correct answer. | Measure your baseline or learn a shortcut. |
| **Hard stop** | The current question times out. An unsubmitted answer earns no credit and the next question appears automatically. | Practise committing to an answer under time pressure. |

Choose **10, 20, 40 or 60 questions**. Set **5, 8, 12 or 20 seconds** per question, or enter a custom target from **2 to 120 seconds**. Question difficulty and time are independent. **Hard** is the entry level, followed by **Advanced** and **Expert**.

### What can I practise?

| Focus | Examples |
| --- | --- |
| Arithmetic | Compensation, difference of squares, factorisation, signed decimals, multiplication and division |
| Fractions & % | Fraction operations, reverse percentages, successive price changes, basis points, ratios and weighted averages |
| Mixed | An even split between the two groups. A fresh 20-question mixed session visits each of the 20 templates once. |

<details>
<summary><strong>Try three shortcuts before you start</strong></summary>

**87 × 49** · Start with 50 lots of 87. That gives 4,350. Remove one lot of 87 to get **4,263**. A useful check is that the answer must be below 4,350.

**31.25% of 528** · Write 31.25% as 5/16. Divide 528 by 16 first, then multiply 33 by 5 to get **165**.

**A price falls 12.5% to £154. What was the starting price?** · £154 is seven eighths of the original. Divide by seven and multiply by eight to get **£176**.

[Read the full drill guide](docs/drill-guide.md) for a worked example of every template.

</details>

### Answer formats

| If the result is… | Type |
| --- | --- |
| Negative three and a half | `-3.5` or `-7/2` |
| Five eighths | `5/8`, `10/16` or `0.625` |
| One third | `1/3`. A rounded decimal such as `0.333` is different. |
| A fall of 12.5% in a signed percentage question | `-12.5` when the answer box shows % |
| A fall of 25 basis points in a signed basis-point question | `-25` |
| A price of £1,250 | `1250` or `1,250` |

Use a decimal point and omit currency symbols. Fractions are compared by value. Expressions such as `4*25` are not evaluated.

## Read your results

Imagine you attempt ten questions, answer eight correctly and finish three of those correct answers after the timer reaches zero. In Pace check that gives **80% accuracy** and **5/10 correct on time**. You can use the three late answers as a short practice set.

| Metric | What it measures |
| --- | --- |
| Accuracy | All correct answers divided by recorded questions. Skips and timeouts count as misses. |
| Correct on time | Correct answers submitted within the selected target. |
| Median answer | The middle submission time, including incorrect answers. Skips and timeouts are excluded. More timeouts can make this number look faster. |
| Total time | Time spent on recorded questions, including typing. The initial countdown and between-question transitions are excluded. |

Ending early records only submitted, skipped and expired questions. The current question is discarded. **Copy summary** copies the questions, your submitted answers, times and outcomes so you can compare sessions or discuss a specific mistake.

## Privacy and scope

The app generates questions and scores answers in the browser. It has no analytics, account system, backend or third-party runtime dependencies. It uses browser storage for settings and up to 30 recent sessions. **History → Clear history** removes saved sessions on that browser. Private browsing or opening files locally can affect persistence. Use **Copy summary** before you close the page if you want a separate record.

Tempo covers the numerical part of trading assessment preparation. It contains original practice questions and has no affiliation with an employer or testing provider. Timings are adjustable practice targets. They do not predict a hiring outcome. Use Tempo for preparation and follow the rules of any real assessment.

## Run and develop locally

Clone the project or extract the [source ZIP](https://github.com/Lamotrigine46/tempo-trading-oa/archive/refs/heads/main.zip). You can open `index.html` directly with the `public` folder alongside it. To serve it over local HTTP with Python 3, run these commands and visit [localhost:8000](http://localhost:8000).

```sh
git clone https://github.com/Lamotrigine46/tempo-trading-oa.git
cd tempo-trading-oa
python -m http.server 8000 --bind 127.0.0.1
```

**Tests and single-file export** require Node.js 22 or newer. No package installation is required.

```sh
node --test
node scripts/bundle.mjs
```

The second command builds `dist/Tempo.html`, a portable offline copy with its styles, scripts and MIT notice embedded. You can also run `npm test` and `npm run bundle`.

| File | Responsibility |
| --- | --- |
| [index.html](index.html) and [tempo.css](public/css/tempo.css) | Page structure, responsive layout and clock styling |
| [arithmetic.js](public/js/arithmetic.js) and [percentages.js](public/js/percentages.js) | Twenty original generators, each with three difficulty levels and a worked explanation |
| [core.js](public/js/core.js) | Mixed question selection, exact fraction comparison, deadline checks and scoring |
| [setup.js](public/js/setup.js) | Settings, SVG dial, optional sound and browser storage |
| [session.js](public/js/session.js) | Countdown, input, question transitions and elapsed time using `performance.now()` |
| [review.js](public/js/review.js) | Results, chart, retry selection, history and summary export |
| [test/](test/) | Reproducible checks of generated answers, input parsing, deadlines and scoring |

The generator tests independently solve 6,000 seeded prompts. They read the numbers and operators from the displayed question, so a generator that prints the wrong quantity can fail even if its internal calculation is consistent. [GitHub Actions](.github/workflows/check.yml) runs the tests and builds the offline file on pushes and pull requests.

## Contribute

If you found a quicker solution, an ambiguous prompt or a timing bug, [open an issue](https://github.com/Lamotrigine46/tempo-trading-oa/issues/new/choose) or read [CONTRIBUTING.md](CONTRIBUTING.md). Please use original examples and leave out real assessment questions and personal information.

[MIT licence](LICENSE) · Free to use, modify and share with the licence notice included.
