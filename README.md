# MarginProof

**Two releases can reveal a count that neither reveals alone.** Check a masked draft against what readers already know, inspect complete alternative tables, and test the smallest additional suppression that meets a chosen range goal.

[Try MarginProof](https://show5rakuten-png.github.io/marginproof/) · [Watch the English demo (2 min 19 s)](https://www.youtube.com/watch?v=4N_q14tzVfw) · [Standalone app source](index.html)

GenHacks 2026 · Bon, solo student · Bon Studio · [GitHub](https://github.com/show5rakuten-png) · [X](https://x.com/BonStudioDev) · bonstudio.dev@proton.me

## Try it in one minute

Open the [live demo](https://show5rakuten-png.github.io/marginproof/) to start with fictional data. For offline use, download **index.html** using GitHub’s Download raw file button and open it in Chrome. The file is self-contained. No account or installation is required.

1. In **Two releases**, look at North / Arts. The new draft allows **0–22**. Prior information allows **0–9**. Together they force **9**. All four current masks are recoverable.
2. Press **Find smallest fix**. Hiding two more counts works. No single extra mask does. The draft retains three of nine body counts and every margin.
3. Press **Explore possible tables**. Slide from 0 to 9. Each position constructs a full integer table consistent with both sources. Values across cells cannot be picked independently.
4. Open **Before and after**. Compare the number of exact and narrow cells. The JSON is an internal summary. The CSV preview uses question marks even while a hypothetical table is displayed.
5. Choose **Two releases · narrow range**. A one-unit change to the prior leaves 8 or 9 possible. Both fit, yet the result falls short of the illustrative goal of three.

![A draft and an earlier release force nine](screens/pair.png)

## Why the answer must be nine

Each student is counted once. North has 40 students and 18 are in Sport, so Arts + Music = 22. The earlier release puts Music between 10 and 13. That gives Arts a lower bound of 22 − 13 = 9. The same release says Arts is below ten, so its integer upper bound is also 9. Both constraints hold simultaneously. The solver checks that a full table exists with that value.

## Where the example comes from

The [DC Office of the State Superintendent of Education policy](https://osse.dc.gov/sites/default/files/dc/sites/osse/service_content/attachments/OSSE%20Student%20Privacy%20and%20Data%20Suppression%20Policy.pdf), updated January 27, 2022, p. 2, describes grouping small denominators below ten and hiding additional cells when subtraction exposes them. In this fictional example, each student belongs to one program. Enrollment counts act as denominators for hypothetical outcome rates. A prior small-denominator label implies 0–9. The Music interval, exact margins, campus names and all data are invented. No actual student records were used.

This is a teaching example inspired by selected provisions. It does not implement the full policy, its next-smallest-denominator ordering, percentage coding or exceptions. The range target is user-selected and has no regulatory significance. No endorsement is implied.

## Import and review

Use **Import CSV**. The upper box is a proposed release, with sensitive cells already replaced by ?. The optional lower box holds public knowledge about the exact same table. Choosing a new file clears prior evidence. When pasting, check both boxes. Use no personal records.

- UTF-8 comma-separated input, up to 32,000 JavaScript string units per table. Include distinct labels, 2–6 body rows and columns, exact Total margins and the grand total. Counts are unsigned whole numbers of at most nine digits. Quoted commas, doubled quotes, BOM and common line endings are supported. Multiline labels, semicolons, control characters and common formula prefixes are rejected. Use trusted public labels and check the spreadsheet import dialect.
- In the prior, use ? for unknown, an integer for an exact public value, 0 for a structural zero, or inclusive bounds such as 10..13. Use 0..U or L..999999999 for a one-sided bound. Keep label order, title and totals identical. A known structural zero stays fixed even if hidden. A hidden fixed value cannot meet a goal of two or more.
- Only use this feature when both sources describe the same people, time and definitions. A match of labels and totals cannot establish that. The goal applies to every mask in the **current** draft. Separately inspect any prior-sensitive cells that the draft reveals directly.
- Changing the goal restores the input draft. Results describe marginal possibilities. The search can hide up to three additional body cells. Ties use table order. Failure leaves larger edits unresolved. Read [METHOD.md](METHOD.md) for the proof, complexity and counterexamples.
- Keep the screen and audit private. Exported CSV contains public labels, visible entries, masks and margins. Supply prior evidence again when rechecking it. The summary omits labels, values, ranges and filenames. Summary counts may still disclose information. Neither export is automatically suitable for publication.

**Publication safety is always indeterminate.** Other releases, rounding, overlapping groups, known thresholds and knowledge of the mask-selection process can narrow the range. This tool cannot certify anonymity, compliance or safety. Unknown or inconsistent inputs need review. The hosted page requires an initial request, which the host can log. The application does not transmit or deliberately persist imported drafts. For sensitive reviews, use a trusted offline copy. Local downloads, extensions, sync and browser history are outside its control.

## Developer check

From the source directory, use Node 24. No npm packages are needed for the app, CLI, core tests or build.

```sh
node check.js draft.csv 3
node check.js draft.csv 3 prior.csv
node check.js draft.csv 3 narrow.csv
node check.js repaired.csv 3 prior.csv
node test.js
node edge-test.js
node build.js
```

Expected check exits are 0, 1, 1 and 0. Exit 0 means the modeled goal holds. Exit 1 flags exact or narrow masks. Exit 2 means indeterminate input or an execution error. The CLI reports the supplied state in both summary slots because it never edits the draft. Keep input files and logs private. For a before/after comparison use the browser. See [VERIFICATION.md](VERIFICATION.md) for independent checks and optional test dependencies.

## Original work and disclosure

Started December 6, 2026 JST for GenHacks. Bon is the sole student entrant. Bon Studio is a project credit. The application, fixtures, implementation, tests and presentation were created for this event. Complementary suppression, linked-table analysis, bounds and network flow are established methods. See [sdcTable](https://cran.r-project.org/web/packages/sdcTable/vignettes/sdcTable.html), [τ-ARGUS](https://github.com/sdcTools/tauargus) and [ORNL's browser tools](https://dataspace.ornl.gov/tools/). The contribution is an accessible workflow for a narrow case, including three comparable ranges, integer witnesses and a repeatable release check.

OpenAI ChatGPT / Codex provided substantial assistance with research, design, coding, test creation and execution, debugging, evaluation, writing and media. Research used web search. No AI runs in the app. Automated checks are described in the verification record. There has been no external audit or user study.

Original HTML, CSS, JavaScript and inline SVG. Standard DOM, File and Blob browser APIs, system fonts and Node built-ins. No runtime packages, hosted APIs, project templates, third-party datasets, stock images or music. Optional verification used Python, NetworkX, Playwright and Chrome. Production used PowerShell, Python, Pillow and FFmpeg. The edited demo uses real browser states, explanatory graphics and English captions. The published video is silent with English captions. A private review version used Windows System.Speech with Microsoft Zira Desktop. No synthetic speech is included in the published cut.

