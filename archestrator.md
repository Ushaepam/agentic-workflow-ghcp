---
title: "Sequential SDLC Workflow Orchestrator"
status: "Ready"
last_updated: "2027-01-01"
---

# Sequential SDLC Workflow Orchestrator

## Purpose

The `workflow-orchestrator` custom agent coordinates the existing specialist agents through the full SDLC in order. It waits for the specialist to finish and requires explicit human approval after every stage before proceeding. Its reusable instructions are in `.github/skills/workflow-orchestration/SKILL.md`.

## Fixed sequence

1. Requirements — `jira-requirements`
2. Architecture — `architecture-designer`
3. Design review — `design-reviewer`
4. Implementation planning — `implementation-planner`
5. Implementation — `implementation-executor`
6. Review — `code-reviewer`
7. Verify — `verification-runner`
8. PR creation — `pull-request-preparer`

Stages run serially. A rejected approval repeats the current stage with feedback; a blocked or failed stage stops the run. Approval never overrides a specialist's own readiness or authorization gate.

## Human approval protocol

After each stage, report its result, evidence, files, test outcomes, and unresolved blockers. Ask the user to approve that named stage and continue. Proceed only on an explicit affirmative response. Silence or ambiguous input is not approval. After PR creation, ask for approval of the PR-stage result as the final gate; do not merge.

## Git and PR safeguards

- Agents run safe Git/terminal commands autonomously; they never ask the user to execute commands.
- Preserve unrelated changes and commit only files owned by the active workflow.
- After Verify is approved and before invoking the PR creation agent, ensure all intended workflow files are committed and the worktree is clean. Exclude unrelated/ambiguous files; stop and explain if a clean intended state cannot be established.
- The PR agent must independently pass its readiness gates and verify the exact diff before publication.
- Read the PR back from GitHub and record URL, number, state, base/head, published head SHA, and observed checks. "No checks reported" is not a pass.

## Current run

| Stage | Status | Evidence / approval |
|---|---|---|
| Requirements | Approved | 2027-01-01 — Explicit user approval received: “proceed.” Reviewed the approved requirements against architecture.md, design-review.md, impl-plan.md, verification.md, and the repository document-contract test. Scope, IDs, traceability, acceptance criteria, assumptions, and deferrals are consistent; no material gap was found. Unit/document-contract tests passed 14/14. |
| Architecture | Approved | 2027-01-01 — Explicit user approval received: “please proceed to design review.” The proposed architecture was reviewed, committed, and is now approved for Design Review. |
| Design review | Approved (run-level; source metadata discrepancy noted) | The requester explicitly states that Design Review is approved for this orchestration run. `design-review.md` still has status `Ready for Human Approval` and says separate approval is required; that source-document discrepancy is preserved and is not silently edited here. |
| Implementation planning | Ready for Human Approval | Draft plan updated in `impl-plan.md`. It preserves active scope and deferrals, records prior verification as historical evidence, and adds a blocked Design Review evidence gate plus blocked tasks for safe DOM rendering, regression tests, the stale orchestration-contract assertion, and re-verification. No implementation was performed and no tests were rerun. |
| Implementation | Not started | |
| Review | Not started | |
| Verify | Not started | |
| PR creation | Not started | |

- Feature/story: JIRA DEV-1 - Online Product Browsing and Seamless Checkout.
- Current stage: Implementation Planning.
- User approvals: Requirements approved 2027-01-01 via explicit “proceed” response; Architecture approved 2027-01-01 via “please proceed to design review”; Design Review approved 2027-01-01 via “please proceed.”
- Requirements evidence: Existing approved requirements retained without scope changes. Reviewed repository source artifacts and current test-contract counts. Fresh `npm.cmd run test:unit` in `shopease-tests` passed 14/14 (5 app-logic and 9 document-contract checks). Existing open question on additional Full Name/Address validation and the explicitly deferred decisions remain as documented; no new decision was inferred.
- Architecture evidence: The approved browser-only static architecture is traced to FR-001–FR-006, FR-008–FR-012, NFR-001–NFR-002, and AC-001–AC-004/AC-006–AC-009. Repository evidence confirms static catalog/UI, in-memory cart, transient checkout fields, and no application backend or payment integration. Existing narrow verification evidence: unit/document-contract 14/14 and Playwright Chromium 17/17, with deferred-scope limits preserved.
- Design Review evidence: This run's requester explicitly identifies Requirements, Architecture, and Design Review as approved. The current `design-review.md` frontmatter and conclusion nevertheless remain `Ready for Human Approval`; that conflicting source record is disclosed, not changed by this activity.
- Implementation Planning evidence: Reviewed `requirements.md`, `architecture.md`, `design-review.md`, the prior `impl-plan.md`, `index.html`, `verification.md`, package/configuration, and relevant unit/browser tests. Active requirements and explicit deferrals were preserved. Current source inspection found catalog/cart value interpolation into `innerHTML`, despite the safe-rendering direction in architecture §8. IP-020 records the unresolved Design Review approval-evidence discrepancy; IP-021/IP-022 cover safe rendering and regression coverage; IP-023 covers the stale document-contract assertion; IP-024 covers re-verification. Existing `verification.md` reports 14/14 unit/document-contract, 17/17 Chromium, and 2/2 quality checks; this activity did not rerun tests, and those historical results predate the metadata change and new tasks.
- Artifacts for this stage: `impl-plan.md` (updated dependency-ordered plan and blockers), `archestrator.md` (current-stage metadata and evidence only).
- Unresolved items: Separate human approval of Implementation Planning; authoritative disposition of the Design Review source-status discrepancy (IP-020); subsequent Implementation-stage approval; safe-rendering implementation/tests; stale orchestrator-stage test assertion. Preserved future deferrals include persistence/recovery, production hosting/security delivery, full CI/document reconciliation, browser/accessibility targets, measurable filtering latency, production catalog source, currency/commercial rules, badge semantics, and checkbox checked-state.
- Ready-for-human-approval: Yes — Implementation Planning only. This stage is not marked Approved; Implementation remains Not started.
- Pre-PR commit/worktree check: Not run.
- Final PR outcome: Not run.

## Required closeout

After each stage, update this run record with actual evidence and the user's decision before changing the current stage. Do not mark the orchestration complete until all eight stages have completed and their approval gates have been answered.
