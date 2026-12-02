# Plan

Generated: 2026-11-12

CodeGraph index exists but CLI and MCP are unavailable; targeted source search used.

- apps/web/src/modules/recipes/generation/RecipeGenerationPage.tsx already forwards maxPrepMinutes for both modes.
- apps/api/src/modules/recipe-generation/recipe-generation.service.ts omits time constraints from preview and confirmation validation. Filter coverage before reuse.
- apps/api/src/modules/recipe-generation/recipe-generation.ports.ts needs explicit total-time prompt instruction and prompt version increment.
- apps/api/src/modules/recipe/validation/recipe-validation.types.ts and validate-recipe.ts: optional maxTotalMinutes context and INVALID_RANGE before duplicates.
- Add regressions to generation service, confirmation and provider specs. Run red before implementation, then focused suites and type check.

User requests no subagents: perform all stages and four review lenses directly. No schema changes. Linear tools and issue reference unavailable; do not invent time entries.
