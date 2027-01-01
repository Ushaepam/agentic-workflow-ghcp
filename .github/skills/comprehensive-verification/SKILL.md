---
name: comprehensive-verification
description: Read workflow artifacts, build and run unit/integration verification, check document quality, and record evidence in verification.md.
---

# Comprehensive Verification

Use this workflow to verify an approved implementation and its documentation without silently correcting product behavior or overstating coverage.

## Establish scope and read evidence

- Inspect Git status and identify committed, staged, unstaged, and untracked work.
- Read the existing `requirements.md`, `design-review.md`, `architecture.md`, `impl-plan.md`, `code-review.md`, and `README.md`. Read the implementation-execution agent and skill, relevant prior workflow agents/skills, source code, tests, configuration, manifests, lockfiles, and CI workflow.
- Treat explicit decisions and acceptance criteria as the oracle. Identify unresolved decisions and blocked plan tasks before choosing assertions.
- Never infer production readiness from a passing test count or an approved architecture baseline.

## Build the verification suite

- Prefer the repository's existing runtime and test dependencies. Do not add packages unless separately approved.
- Add unit tests for deterministic pure logic and document contracts; add browser integration tests for user-visible workflows, persistence, failure behavior, and relevant security boundaries.
- Cover happy paths and applicable edge cases: empty results, missing required fields, not-found paths, malformed persisted data, storage failures, and inaccessible files.
- Prevent tests from sending page data or test input to third-party origins. Intercept external requests in integration tests when exercising the local app.
- For simulated checkout, use only the requester-approved non-payment mock token. Never enter real or card-shaped payment data.
- For document quality, check YAML frontmatter, required sections/IDs, traceability, dependency-order consistency, stale claims, explicit blockers, and completeness of the final verification report.
- Keep unit, integration, and report-quality checks separately runnable. An aggregate command must execute all suites even if an earlier suite fails.

## Run and record

- Run the full unit suite and browser integration suite. Record command, pass/fail counts, and observed failures. Do not turn known product gaps into skipped tests without explaining why.
- Write repository-root `verification.md` with YAML frontmatter (`title`, `status`, `last_updated`) and sections for scope/evidence, unit tests, integration tests, document content quality, findings/blockers, and final status.
- Run the final-report quality test after writing `verification.md`; update the document with the result and rerun that quality test.
- Distinguish an observed failure from a blocked or unverified test. Document unavailable browsers, environment limitations, and network-dependent checks not performed.
- Do not claim full WCAG conformance from smoke tests or dependency safety without an approved advisory scan.

## Boundaries

- Verification may add/update test files, the verification runner, this skill/agent when explicitly requested, and `verification.md`.
- Do not modify production behavior to make tests pass unless the user separately authorizes implementation.
- Do not install/update dependencies, contact external services with repository data, push, create a PR, or deploy unless explicitly authorized.
- Preserve unrelated user changes and never overwrite existing worktree content.
- After verification and its report are complete, stage and commit all files created or updated by this activity in one commit. Exclude unrelated worktree changes, verify the commit, and report its hash.
- Run safe Git or terminal commands yourself; never ask the user to execute them. Do not claim PR checks ran unless observed.
