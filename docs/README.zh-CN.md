# Tempo 交易岗限时心算与数列练习

[**练心算**](https://lamotrigine46.github.io/tempo-trading-oa/#maths) · [**练数列**](https://lamotrigine46.github.io/tempo-trading-oa/#sequences) · [离线版 ZIP](https://lamotrigine46.github.io/tempo-trading-oa/downloads/Tempo-v1.2.0.zip) · [English](../README.md)

准备交易岗在线测评（Trading OA）时，做对一道题和在限时内做对，往往差在一两个计算步骤。Tempo 用英文出题，逐题计时，让你看清哪些题需要换个算法，哪些题只差一点速度。

## 开始第一轮

从页面顶部选择 **Mental maths**（心算）或 **Sequences**（数列），无需注册或安装软件。如果想离线使用，下载并解压「离线版 ZIP」，双击里面的 `Tempo.html` 即可，两种练习都在里面。

第一轮可以先做混合题，保留 **Core · 10 题 · 每题 20 秒 · Pace check**，目标用时共 **3 分 20 秒**。

- **Pace check** 倒计时归零后仍可作答，看看自己还需要几秒。
- **Hard stop** 时间一到自动换题，适合熟悉题型后练节奏。

按 **Enter** 开始。倒数 3 秒后，输入整数、小数或精确分数，按 **Enter** 提交，按 **S** 跳过。答案框旁有 % 时，12.5% 就填 `12.5`。计时包含打字时间。

## 数列怎么练

在 **Pattern** 菜单选择 **Mixed patterns**，练习自己识别规律。也可以先选一种题型反复练。开始计时前，试着做一下 **Sample** 里的例题，点 **Show solution** 查看解法。数列的四档难度都能开关提示。

| 题型 | 先看哪里 |
| --- | --- |
| Constant differences · 等差 | 后一项减前一项，差值是否固定？ |
| Second differences · 二阶差 | 把相邻差值排成一行，再做一次减法。 |
| Constant ratios · 等比 | 试试分数倍，例如乘 3/4 或 3/2。 |
| Alternating operations · 交替运算 | 第一步和第三步是否做了同样的运算？再比较第二步和第四步。 |
| Odd & even positions · 奇偶拆分 | 把第 1、3、5 项和第 2、4、6 项分开看。 |
| Geometric differences · 差值成等比 | 比较相邻差值的倍数，求出下一段差后加回原数列。 |
| Fibonacci variants · 斐波那契变式 | 用第三项减去前两项之和，看看下一组是否也差同一个数。 |
| Multiply & add · 先乘后加 | 试着把前一项乘一个数，观察与后一项的差是否固定。 |

试一题 **4，20，44，80，？，215**。前三段差值是 16、24、36，每次乘 1.5。下一段差是 54，所以空格填 **80 + 54 = 134**。再用最后一项验算，134 + 81 = 215。

做完看 **By pattern**，点某一行的 **Drill**，就能针对这种规律再做 10 道新题。[查看八种题型的英文例题与解法](sequences.md)。

## 心算怎么选难度

可以单练 **Arithmetic**（算术）或 **Fractions & %**（分数与百分比），也可以选 **Mixed** 混合练习。[查看心算指南与例题](drill-guide.md)。

- **Core** 入门档的题干更短，默认开启 **Hints**。例如遇到 37 × 19，提示会建议把 19 拆成 20 − 1。剩下的两步是 37 × 20 = 740，再减 37，得到 **703**。
- **Hard** 从这一档开始独立作答，练较大数字的乘法、小数除法、分数和比例。
- **Advanced** 练多步计算、更细的百分比和英文应用题。
- **Expert** 练较长的算式、复杂分数和加权均价反推。

先在 Core 做一组，再关掉 **Difficulty** 旁的提示开关，保持每题 20 秒重练一组。等大多数题都能按时答对，再尝试缩短时间或提高难度。一次只调一项，更容易判断哪里需要练。

## 读懂英文比例题

**A and B split 70 in the ratio 2 to 5. By how much does B exceed A?**

最后一句问「B 比 A 多多少」，也就是求 **B − A**。总共 2 + 5 = 7 份，每份 70 ÷ 7 = 10。两人相差 5 − 2 = 3 份，所以填 **30**。如果问的是 **Find A’s share**，就取 A 的 2 份，填 **20**。

## 看懂成绩

假如在 Pace check 中 10 题答对 8 题，其中 3 题超时才答对，**Accuracy** 是 80%，**Correct on time** 是 5/10。跳过和 Hard stop 下到时未交的题都算失分。点击复盘图里的柱子查看解法，选 **Retry missed & late** 集中重练答错、跳过或超时的题。

最近 30 次练习记录保存在当前浏览器本地，不会上传或跨设备同步。可在 **History** 中清除记录。

## 项目说明

Tempo 免费开源，采用 MIT 许可。题目均为独立原创练习，不代表任何公司的真题、时限或录取标准。

如果想修改代码，可在项目根目录用 `node --test` 运行测试，或用 `npm run bundle` 生成单文件离线版 `dist/Tempo.html`。
