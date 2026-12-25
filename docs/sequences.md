# Number sequences for trading OAs

[Practise sequences](https://lamotrigine46.github.io/tempo-trading-oa/#sequences) · [中文说明](README.zh-CN.md) · [Back to Tempo](../README.md)

When the missing term sits in the middle, the number after it is a free check. Try covering the last column and finding a rule that also explains the terms beyond the gap.

| Pattern | Try it | First step and answer |
| --- | --- | --- |
| Constant differences | 13, 7, 1, −5, ?, −17 | Subtract 6 each time. The missing number is **−11**. |
| Second differences | 4, 7, 12, 19, ?, 39 | The gaps go +3, +5, +7. Add 9 to 19 for **28**, then 11 for 39. |
| Constant ratios | 64, 96, 144, ?, 324 | Add half of each term to itself. 144 + 72 = **216**, then 216 + 108 = 324. |
| Alternating operations | 5, 11, 8, 17, 14, 29, ?, 53 | Double and add 1, then subtract 3. The subtraction gives **26**. Double 26 and add 1 to get 53. |
| Odd & even positions | 8, 4, 13, 8, 18, 16, ?, 32, 28, 64 | Odd positions rise by 5. Even positions double. The gap is in position 7, so use 18 + 5 = **23**. |
| Geometric differences | 4, 20, 44, 80, ?, 215 | Multiply the gaps 16, 24, 36 by 3/2 at each step. The next gap is 54. Enter 80 + 54 = **134**. |
| Fibonacci variants | 4, 7, 9, 14, ?, 33 | Check 9 − (4 + 7) and 14 − (7 + 9). Both give −2. Enter 9 + 14 − 2 = **21**. |
| Multiply & add | 5, 13, 29, 61, ?, 253 | Doubling 5 gives 10, three short of 13. Doubling 13 gives 26, three short of 29. Enter 2 × 61 + 3 = **125**. |

## When two rules seem to fit

Take **256, 192, 144, ?**. Multiplying by 3/4 gives **108**. The first two drops are 64 and 48, so shrinking each drop by 16 would give **112**. With just three visible terms, both methods work.

Now try **256, 192, 144, ?, 81**. The ratio rule gives 108 × 3/4 = 81. The shrinking drops would give 112 − 16 = 96. That extra term separates the two answers.

Some patterns also have two useful descriptions. If the gaps double, try doubling each original number and checking for a fixed adjustment. In the last row above, the gaps are 8, 16, 32, 64 and 128. Both methods lead to **125**.

## Turn a review into a short drill

1. Start with **Mixed patterns** and **Pace check**. Finish a difficult question even if the timer goes past zero.
2. Open **Worked answers**. Compare your first step with the worked solution. If you identified the right rule, check your arithmetic and the position of the gap.
3. Find the pattern in **By pattern**. Choose **Drill** to try ten fresh examples or **Retry missed & late** to repeat the questions that cost you time.
4. Return to **Mixed patterns** with hints off. Keep the same target so you can compare how many answers you get right on time.
