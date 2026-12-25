# Contributing to Tempo

If you find a misleading question or know a quicker way to solve one, that is a useful contribution. You can [open an issue](https://github.com/Lamotrigine46/tempo-trading-oa/issues/new/choose) without writing code.

## Report an issue

Copy just the affected line from **Copy summary**. Add the expected result, a short calculation and the selected difficulty. For timer issues, include the mode, time limit, browser and device. Please omit real hiring questions, candidate information and screenshots of an employer's platform.

## Make a change

1. Fork the repository, clone your fork and create a branch for one change.
2. Open `index.html` directly. The app uses classic scripts to support offline use. Keep the script order in `index.html` and avoid runtime dependencies.
3. Run `node --test` with Node.js 22 or newer. Run `node scripts/bundle.mjs` and open `dist/Tempo.html` too. Leave local builds in `dist/`. The versioned ZIP files in `downloads/` are snapshots of tagged releases.
4. Explain the change and how you checked it in a pull request.

## Add a mental maths question

The arithmetic and percentage generators take a difficulty ID and a template index (0–9). The IDs keep older sessions readable, so preserve them when changing the display order.

| Level | Stored ID |
| --- | --- |
| Core | 3 |
| Hard | 0 |
| Advanced | 1 |
| Expert | 2 |

Core questions come from `coreDrill(group, type)` in [core-drill.js](public/js/core-drill.js). Group 0 is arithmetic and group 1 is fractions and percentages. A Core question might look like this.

```js
{
  q: "37 × 19",
  a: "703",
  tag: "Compensation",
  hint: "Use 19 = 20 − 1.",
  why: "37 × 20 = 740. Subtract one group of 37 to get 703."
}
```

- Use a short, original prompt with one clear answer. For Core, put a suggested first step in `hint` and keep the question solvable with hints turned off.
- Give `a` as an exact string. Use a reduced fraction for a repeating value and a plain minus sign for negative answers. Keep unit symbols out of `a`.
- Use `unit: "%"` only when the answer box should show a percent sign. For example, a gain of 5% uses `"5"`. A change of 5 basis points uses `"5"` without a unit suffix.
- Show the mental shortcut in `why` using the numbers from the prompt. Keep the explanation readable on a phone.
- For Hard, Advanced and Expert, edit `public/js/arithmetic.js` or `public/js/percentages.js`. When adding an index, update the pool in `core.js`, generator test ranges, coverage checks and the [drill guide](docs/drill-guide.md).
- Add an independent calculation in `test/questions.test.cjs`. Read the quantities from the displayed prompt. A test that calls the generator twice cannot detect a wrong formula.

## Add a sequence

The function `sequenceProblem(level, type)` in [sequences.js](public/js/sequences.js) uses the same level IDs. Sequence sessions use topic 3 and their questions use group 2. Keep the existing type IDs (0–7) stable so that retries and **By pattern** still work for saved sessions. The setting `pattern: -1` mixes types.

- Generate the complete series first. Use `null` for the missing value in `terms` and a single `?` in the comma-separated prompt `q`. Give `a` as an exact numeric string.
- Supply a short `tag`, an optional first step in `hint` at every level and a worked calculation in `why`. Include a check using a later term when available.
- Look for competing simple rules. In an interleaved sequence, give enough evidence **within each subsequence** to distinguish a fixed ratio from a changing gap. See the [worked examples](docs/sequences.md).
- Add an independent check in [sequences.test.cjs](test/sequences.test.cjs). Insert the answer into the displayed sequence and test the rule across every applicable term. For a new type, also update mixed selection, the pattern menu, results and guides.

## Check the experience

Try Core with hints on and off. In **Mental maths**, switch to Hard and check that no hint carries over. In **Sequences**, test hints at a higher level and open a **Drill** from a mixed review. Check that the ten new questions all belong to the selected pattern.

Open an older session and check its level and retries. With a five-second target, submit a correct answer after zero in Pace check and let one question expire in Hard stop. Confirm the two outcomes look different, and retry them. Test keyboard entry, negative fractions and narrow screens when a change touches the UI.

Changes are contributed under the [MIT licence](LICENSE). Please keep the project welcoming and useful for people practising at different speeds.

## Reproduce the offline app

Check out the release tag in a clean working copy and run `node scripts/bundle.mjs`. Extract the matching ZIP from `downloads/` and compare its `Tempo.html` with `dist/Tempo.html`. They should match byte for byte. ZIP timestamps can vary between builds.

For a new release, compress only `dist/Tempo.html` at the top level of a versioned ZIP. Check the extracted file offline and update the two README links before tagging the release.
