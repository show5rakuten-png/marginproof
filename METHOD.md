# Decision model and proof

## Scope

Let a draft have m rows and n columns of mutually additive counts. Let H be its hidden body cells, V the visible ones, r and c the public exact margins, and v the visible entries. All rows, columns and the grand total stay public. Optional evidence from an earlier release gives inclusive cell bounds L,U on this **same** population, period and classification. Defaults are zero and 999,999,999 (the largest accepted grand total). A known structural zero is [0,0]. A prior exact count is [v,v]. Neither can be forgotten by hiding a draft cell. An ordinary draft zero can be suppressed and varied unless the reviewer specifies its structural status in the prior. Without supplied evidence, readers are assumed to know only the draft.

For additional masks S ⊆ V define

\[
F(S)=\{x\in\mathbb Z_{\ge0}^{m\times n}: x\mathbf1=r,\ x^\top\mathbf1=c,\ L\le x\le U,\ x_{ij}=v_{ij}\ \forall(i,j)\in V\setminus S\}.
\]

An empty set signals inconsistent input. Reject it, never infer uniqueness from an empty range. A mismatched schema, an unsupported value or inconsistent totals also gives an indeterminate result. Browser import errors leave the previous draft unchanged. A reviewer must verify population identity manually. Matching labels and totals cannot prove identity.

For a current hidden cell e, let a and b be the minimum and maximum of its coordinate over F(S). Its feasible cardinality is d=b−a+1 by integrality below. Given integer g from 2 to 10, flag **exact** for d=1, **narrow** for 1<d<g, and **meets range goal** for d≥g. Default g=3 is illustrative. This tests marginal ambiguity. It supplies no probabilities, distance from the true count, joint independence, person-level privacy guarantee or legal decision. The publication decision is always **indeterminate**. If a different risk criterion matters, do not treat this result as approval.

## Exact bounds

1. Fix visible cells. Subtract their values and hidden lower bounds from row and column totals. Reject negative residuals and conflicting evidence. Build source-to-row and column-to-sink edges of the remaining amounts. Each hidden row-to-column edge has capacity U−L. A saturating flow exists exactly when the constraints are feasible. Add lower bounds back to recover one completion x. Integer capacities and integral augmentations give integer solutions.
2. Remove the target from the residual graph in both directions. For every other hidden edge h, allow a forward change up to U_h−x_h and a reverse change up to x_h−L_h. To increase target (i,j) by k, send k from column j back to row i, capped by target headroom. Reverse direction and cap by x_ij−L_ij to decrease it.
3. Such changes conserve all margins. Conversely, subtracting x from any feasible completion yields a circulation. Removing the target leaves a compensating flow of the required size. Hence max flow yields the exact endpoints. An integer augmentation may stop at any requested amount up to its maximum, so there are no integer gaps. The slider constructs and rechecks one witness per selected value.
4. A subset subtraction shown in the interface is a separate optional explanation. Row sums minus column sums cancel their intersection. When only the target unknown remains, this certifies the value. A bound-induced singleton may lack this certificate. The opening example includes its own explicitly written calculation. The numerical result always comes from the solver.

## Minimum repair

Minimize |S| subject to d_e(S)≥g for **every** e in H∪S, |S|≤3. Check the empty set first. Enumerate sizes 1,2,3 in row-major combination order. A line with one hidden cell forces its value, so pruning it is valid for g≥2. Existing feasible points survive extra masking because evidence is held fixed. Previously passing cells cannot lose possibilities. Check failing and newly masked cells. The UI then audits the whole result again.

The first success has globally minimum count among extra-body-mask solutions with these fixed assumptions. No smaller size was skipped. The first tie wins. Failure establishes only that no solution exists within three extra masks. It says nothing about larger edits, withholding totals, grouping categories, changing earlier releases or weighted utility. A prior may already pin a target permanently. All current masks are evaluated, even newly chosen ones. Earlier-only hidden cells made visible in the draft are outside that goal. Review those separately. The method does not enforce DC's ordering rule.

## Cost and limits

Write N=mn, h=|H|, v=N−h, P=m+n+2, E≤N+m+n and B=Σ from j=0 to min(3,v) of C(v,j). Edmonds–Karp takes O(P E²) per flow. Initial construction takes one flow. An audit needs two flows per hidden cell. A requested witness uses one flow. A conservative repair bound is O(B N P E²) time, O(P+E+N) working space, since sets are streamed. The optional subtraction trace separately costs O(2^(m+n) N log N) time at worst and O(N+m+n) transient space. Prior-only and draft-only comparisons use the same solver. In the supported 2–6 by 2–6 body there are at most 7,176 candidate sets including the empty one, and 4,096 subset pairs. The grand total and per-cell cap keep even sums of 36 upper bounds within exact JavaScript integer precision.

## Counterexamples and non-goals

- Two hidden entries per line do not suffice. See linked.csv. Interacting margins still fix one count.
- A non-singleton may be too narrow. Changing the Music upper bound to 14 leaves only 8 and 9 for Arts.
- A reader who knows the release mechanism, a true structural zero, overlapping groups, rounding intervals, percentages, longitudinal changes or another table can invalidate these ranges. The choice of extra masks is itself information. We do not invert the selection algorithm.
- Arbitrary overlaps can destroy the network structure. For example x+y=1, y+z=1, x+z=1 permits halves but no integer solution. General linked systems may require integer programming and separate feasibility checks for interior values. We reject incompatible inputs rather than claiming that the slider covers those systems.
- A report suppresses cell content by construction, but aggregate counts and even the existence of a report may be informative. Keep it internal. Public labels and totals in the CSV must be inspected separately.

