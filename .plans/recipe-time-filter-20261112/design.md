# Recipe generation time constraint

Treat the optional requested maximum as a hard limit on preparation plus cooking, as confirmed by the user. Send explicit instructions to the model and validate output before image lookup, duplicate reuse or persistence. Recheck original request constraints during confirmation. Requests without a limit retain existing behavior. No schema or migration changes.

Story: Users generating a recipe need the proposed recipe to fit their available time.

Acceptance: reject excessive total time with recoverable 422; accept exact limit; keep valid batch candidates; exclude over-limit coverage recipes and fill missing slots; block confirmation of older over-limit drafts. No model network calls in tests.

Tests: failing deterministic fixtures before implementation; total-time boundary, no limit, partial batch, duplicates, coverage and confirmation; provider prompt assertions; focused suites and type checking. Rollback by reverting this change.
