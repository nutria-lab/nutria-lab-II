# Recipe generation time filter evidence

User confirmed maximum means preparation plus cooking. Backend keeps the existing maxPrepMinutes request key for compatibility, translating it to a maxTotalMinutes validation context. Catalog browsing and meal replacement contracts are outside this fix.

## Implemented
- Prompt recipe-preview-openai-v4 explicitly requires prepMinutes + cookMinutes <= maxPrepMinutes. Output schema remains recipe-candidate-openai-v3.
- Shared deterministic validation rejects excessive total time before duplicate processing, image resolution and persistence.
- Preview checks catalog coverage and exact duplicate reuse against total time; missing coverage triggers generation.
- Confirmation validates original request snapshot constraints before saving older drafts.
- No database, schema, migration, frontend, merge or deployment changes.

## Verified
Red: 8 regression failures across 3 suites before implementation, including SINGLE/BATCH excessive total time, partial batch, coverage, duplicate reuse, confirmation and prompt guidance. 17 existing/boundary checks passed at that stage.
Green: 25 focused tests passed after implementation.
Final: node apps/api/node_modules/jest/bin/jest.js --config apps/api/jest.config.js --runInBand --testPathPattern 'modules/(recipe-generation|recipe)/'
Result: 17 suites, 337 tests passed. Suite logged KPI_ENV_MISSING from unrelated KPI module initialization; it did not fail tests.
Type check: node node_modules/typescript/bin/tsc -p apps/api/tsconfig.json --noEmit exited 0.
Whitespace: git diff --check exited 0.

## Direct review
Per user instruction, no subagents used after the initial designer was interrupted before writing any artifact.
Risk: no auth, dietary policy, database or secret changes. New limit is optional.
Readability: existing API key retained; validation context names total-time semantics explicitly.
Reliability: exact limit and unfiltered behavior tested; time checks run before duplicate reuse and persistence.
Resilience: over-limit output returns recoverable 422; valid batch candidates survive. Confirmation blocks old over-limit drafts. No retries, fabricated fallback or extra provider calls introduced.
No blocking findings in these direct review lenses. This is local verification, not release approval.

## Gaps and rollback
No live model call, browser E2E, deployment or Linear write performed. Linear integration and issue reference unavailable; no estimated or actual work hours invented. Rollback: revert changed implementation and tests; prompt version returns to v3. No migration rollback required.
