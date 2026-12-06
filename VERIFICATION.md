# Verification · December 6, 2026 JST

Tests were run locally with AI assistance. Independent here means a separate algorithm, including an existing optimization package. No independent human review, field deployment, regulatory sign-off, time-saving estimate or adoption claim is implied.

## Reproduce

Run from the source directory. Keep Python assertions enabled.

|Command|Observed result|
|---|---|
|node test.js|1,635 unbounded-by-prior cases, 3,976 ranges, 4,950 witness tables, 1,365 repair comparisons, zero mismatches|
|node edge-test.js|Bounds, narrow risk, structural zero, invalid totals, inconsistent evidence, integer inputs, quoted Unicode CSV, formula prefixes, control characters, marker redaction and witness invariance passed|
|python oracle.py|332 paired cases, 1,564 ranges agreed with NetworkX, 1,338 small-case witnesses checked, 302 repair decisions and 3,824 candidate sets checked, zero mismatches|
|node browser-test.cjs|Single-draft examples, downloads, invalid input, escaping, keyboard endpoint, five widths and CLI exit states passed|
|node pair-browser.cjs|Paired evidence, narrow warning, invalid and valid prior import, ten witnesses, five widths and exact CSV/JSON downloads passed|

The first suite covers all 81 underlying 2×2 tables over 0–2 with 15 nonempty masks, plus 420 seeded cases. Public drafts may repeat. It enumerates integer allocations without flow. Tests include disconnected infeasibility despite compatible grand totals, zero margins and large counts. Do not sum these counts with the separate paired suite as unique real releases.

The Python suite uses seed 20261206, Python 3.14 and NetworkX 3.7. Install NetworkX only to rerun that suite. Network simplex independently minimizes and maximizes each target after applying lower bounds. On 300 small bounded tables it also enumerates row products, filters by column margins, checks witnesses and evaluates every extra mask set of size 0–3. Thirty larger 4×4 to 6×6 cases check ranges. Both policy examples use NetworkX to evaluate all candidate sets. Of 302 repair decisions, 277 have no solution within the cap. This is a constructed stress distribution. See oracle-result.json for the recorded run. Timing covers in-process range computation, excludes startup and parsing, and includes Python graph construction while Node reuses an initial completion. It cannot establish superiority over other products.

For optional browser tests use Playwright 1.62.1 in an isolated environment and point CHROME_BIN at Chrome, or install its Chromium. Windows Chrome 158.0.8127.108 was exercised offline at widths 320, 390, 768, 1024 and 1360 CSS pixels. No HTTP(S) requests or page errors were observed in the tested flows. Viewports simulate sizes. Physical phones, other browser engines and assistive technology were not tested.

## Release privacy check

Run `node privacy-test.cjs` using the same optional browser setup. It loads the local release, rejects a formula-like count, displays an inferred six-digit marker in a witness, then reads the actual downloaded CSV and JSON. The run observed no marker in either export, no browser console or page-error events, no HTTP(S) attempts after opening the local file, no change to the URL and empty local/session storage. The standalone page restricts scripts to the hash of its bundled code. Rebuild after editing source.

This test covers the observed application paths in a clean Chrome context. It does not inspect OS logs, extensions, crash reports, host access logs, browser caches or forensic traces. Inferred values are deliberately visible in the private inspection view. Use a trusted offline environment when appropriate.

## Output boundary

The browser serializes the masked array, never the slider witness. The summary is built from an allowlist of counts, settings and fixed text. Test markers include an inferred 623457, a newly masked 734567 and two other distinct counts. None appears in either tested export. A distinctive label stays in the CSV by design and is absent from JSON. Substituting endpoint witnesses leaves both serialized outputs identical. Browser downloads were compared with expected content and rechecked with the original prior. No raw student records were supplied.

This verifies selected serialization paths. A sensitive number can coincide with another visible value, a label can itself contain private text, and exact margins or other knowledge can still disclose information. An audit's aggregate counts may also be sensitive. Avoid public logs. Neither the tests nor the interface authorize publication.

