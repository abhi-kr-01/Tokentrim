# Tests
Run all: `npm test`

| File | Covers |
|---|---|
| `tests/engine.test.ts` | 7 cost engine tests: current spend, lever order, no double-counting, frontier guard, non-stacking discounts, efficient setup, Meterline discount |
| `tests/intake-schema.test.ts` | 3 LLM output validation tests: partial data, out-of-range values, extra keys |
| `tests/intake-llm.test.ts` | 3 intake tests: non-JSON output, unknown model, timeout |
| `tests/report.test.ts` | 1 test: public report strips labels |
