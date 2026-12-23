# Contributing to Tempo

If you find a misleading question or know a quicker way to solve one, that is a useful contribution. You can [open an issue](https://github.com/Lamotrigine46/tempo-trading-oa/issues/new/choose) without writing code.

## Report an issue

Copy just the affected line from **Copy summary**. Add the expected result, a short calculation and the selected difficulty. For timer issues, include the mode, time limit, browser and device. Please omit real hiring questions, candidate information and screenshots of an employer's platform.

## Make a change

1. Fork the repository, clone your fork and create a branch for one change.
2. Open `index.html` directly. The app uses classic scripts to support offline use. Keep the script order in `index.html` and avoid runtime dependencies.
3. Run `node --test` with Node.js 22 or newer. Run `node scripts/bundle.mjs` and open `dist/Tempo.html` too. Leave local builds in `dist/`. The ZIP in `downloads/` is a snapshot of the tagged release.
4. Explain the change and how you checked it in a pull request.

## Add a question

Each generator takes a difficulty index (0–2) and a template index (0–9). It returns a plain object like this one.

```js
{
  q: "A price moves from £144 to £126. Find the signed percentage change.",
  a: "-12.5",
  unit: "%",
  why: "The change is −18. Divide by the starting price of 144 to get −1/8, or −12.5%.",
  tag: "Price moves"
}
```

- Use a short, original prompt with one clear answer. Vary the numbers and the required reasoning across the three levels.
- Give `a` as an exact string. Use a reduced fraction for a repeating value and a plain minus sign for negative answers. Keep unit symbols out of `a`.
- Use `unit: "%"` only when the answer box should show a percent sign. For example, a gain of 5% uses `"5"`. A change of 5 basis points uses `"5"` without a unit suffix.
- Show the mental shortcut in `why` using the numbers from the prompt. Keep the explanation readable on a phone.
- Put the generator in `public/js/arithmetic.js` or `public/js/percentages.js`. When adding an index, update the pool in `core.js`, generator test ranges, coverage checks and the [drill guide](docs/drill-guide.md).
- Add an independent calculation in `test/questions.test.cjs`. Read the quantities from the displayed prompt. A test that calls the generator twice cannot detect a wrong formula.

## Check the experience

Try both modes with a five-second limit. Submit a correct answer after zero in Pace check and let one question expire in Hard stop. Confirm the two outcomes look different, and retry them. Test keyboard entry, negative fractions, the history page and narrow screens when a change touches the UI.

Changes are contributed under the [MIT licence](LICENSE). Please keep the project welcoming and useful for people practising at different speeds.

## Reproduce the offline app

Check out the release tag in a clean working copy and run `node scripts/bundle.mjs`. Extract the matching ZIP from `downloads/` and compare its `Tempo.html` with `dist/Tempo.html`. They should match byte for byte. ZIP timestamps can vary between builds.

For a new release, compress only `dist/Tempo.html` at the top level of a versioned ZIP. Check the extracted file offline and update the two README links before tagging the release.
