# Historical branch evidence (2026-12-05)

This directory preserves the 2026-11-10 bug-hunt reports from `audit/bug-hunt-reports` at commit `4e7c32c9432da00a8df27a7501944fd632555d86`, as byte-identical blobs. The reports describe base `645c14f91421c6e3fd7a2e68a11fe84f3b5cae35`; their classifications, evidence, severity and status are historical claims, not a current audit. Reproduce each finding against current source before acting on it.

## Related source references

- [PR #49](https://github.com/Ady5545/ADVIS-NCSC/pull/49), head `1625ff0c669fa85bce0feab1245b1594ed1d3dac`, is a historical Core visual reference. It is divergent and conflicts with main. This index does not establish that the full visual implementation has been preserved independently of its Git ref, or approve its merge.
- `feat/deep-implementation-foundation-2026-10-13`, head `6c9d1d9d635c599cf382dcf8172c1cc7cb8984ab`, included `tests/scientific-contracts.test.mjs`, `src/scientific/TransformResolver.ts` and `src/scientific/AssemblyHierarchy.ts`. Those modules are absent on the main baseline `bb276e3a6885e621d355888981cdc8707983db29`. Current `scripts/test-explosion-math.mjs` and `scripts/test-v8-hierarchy-contract.mjs`, run by `npm run test:explosion`, cover explosion endpoints, clamping, hierarchy construction and invalid references with the current APIs. They are not a wholesale port of the old transform composition API.
- Backup candidate `a9918d2` must remain reachable via an independently verified durable ref before any cleanup of its last containing branch. A text reference alone does not create such a ref.

Do not delete any source branch or close PR #49 on the strength of this index alone. First merge and verify the desired preservation content, establish and verify independent durable refs for any history that must survive, check exact branch heads for changes, and obtain the required cleanup decision. No test run or present-day validation of the historical audit claims is implied by this preservation.
