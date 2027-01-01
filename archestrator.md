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
| Implementation planning | Approved | 2027-01-01 — Explicit user approval received: “please proceed.” The dependency-ordered plan is approved for Implementation. |
| Implementation | Approved | 2027-01-01 — Explicit user approval received: “please proceed.” The implementation was committed and verified; implementation is now approved for Code Review. |
| Review | Approved | 2027-01-01 — Explicit user approval received: “Please proceed.” The code review was committed and is now approved for Verification. |
| Verify | Approved | 2027-01-01 — Explicit user approval received: “Please rpoceed for PR creation.” The Verification stage was approved and is now authorized for PR creation. |
| PR creation | Blocked | 2027-01-01 — Readiness is blocked: conflicting Design Review source status; code review does not cover the exact 31-file diff; verification is stale for the exact proposed head; and the 31-file diff exceeds the existing workflow-only PR scope. PR #2 was not updated, pushed, or published. |

- Feature/story: JIRA DEV-1 - Online Product Browsing and Seamless Checkout.
- Current stage: Verify.
- User approvals: Requirements approved 2027-01-01 via explicit “proceed” response; Architecture approved 2027-01-01 via “please proceed to design review”; Design Review approved 2027-01-01 via “please proceed”; Implementation Planning approved 2027-01-01 via “please proceed”; Implementation approved 2027-01-01 via “please proceed”; Code Review approved 2027-01-01 via “Please proceed.”; Verify approved 2027-01-01 via “Please rpoceed for PR creation.”
- Requirements evidence: Existing approved requirements retained without scope changes. Reviewed repository source artifacts and current test-contract counts. Fresh `npm.cmd run test:unit` in `shopease-tests` passed 14/14 (5 app-logic and 9 document-contract checks). Existing open question on additional Full Name/Address validation and the explicitly deferred decisions remain as documented; no new decision was inferred.
- Architecture evidence: The approved browser-only static architecture is traced to FR-001–FR-006, FR-008–FR-012, NFR-001–NFR-002, and AC-001–AC-004/AC-006–AC-009. Repository evidence confirms static catalog/UI, in-memory cart, transient checkout fields, and no application backend or payment integration. Existing narrow verification evidence: unit/document-contract 14/14 and Playwright Chromium 17/17, with deferred-scope limits preserved.
- Design Review evidence: This run's requester explicitly identifies Requirements, Architecture, and Design Review as approved. The current `design-review.md` frontmatter and conclusion nevertheless remain `Ready for Human Approval`; that conflicting source record is disclosed, not changed by this activity.
- Implementation Planning evidence: Reviewed `requirements.md`, `architecture.md`, `design-review.md`, the prior `impl-plan.md`, `index.html`, `verification.md`, package/configuration, and relevant unit/browser tests. Active requirements and explicit deferrals were preserved.
- Implementation evidence: IP-020 was resolved as a run-level approval gate. IP-021 replaced catalog/cart `innerHTML` interpolation with safe DOM/text construction. IP-022 added markup-like text-rendering unit and Chromium regressions. IP-023 aligned the orchestrator-stage document-contract assertion. Fresh verification passed: unit/document-contract 15/15, Chromium 18/18, and report quality 2/2. No deferred scope or full-CI claim is made.
- Code Review evidence: Reviewed the exact implementation follow-up diff base 5174b7c / head 09cb846. `code-review.md` records no actionable findings. The implementation preserves active requirements and safe DOM rendering without changing unapproved scope.
- Verification evidence: Unit/document-contract passed 15/15, Chromium passed 18/18, and report-quality passed 2/2. The initial unit run passed 14/15 and exposed a stale orchestrator-stage assertion that expected Implementation instead of Verify; the harness assertion and Verify-stage record were reconciled without changing application behavior.
- Artifacts for this stage: `index.html`, focused unit/browser tests, `impl-plan.md`, `implementation-executor.md`, `code-review.md`, `verification.md`, and `archestrator.md`.
- Unresolved items: Preserved future deferrals include persistence/recovery, production hosting/security delivery, full CI/document reconciliation, browser/accessibility targets, measurable filtering latency, production catalog source, currency/commercial rules, badge semantics, and checkbox checked-state.
- Ready-for-human-approval: No — the PR stage is blocked. Resolution of the exact-diff, review, verification, scope, and Design Review status gates is required before re-evaluation.
- Pre-PR commit/worktree check: Passed at precheck head d6da5e90; final workflow-owned PR report commit 375e6141; worktree was returned clean.
- Final PR outcome: NOT UPDATED / NOT PUBLISHED. Existing PR #2 remains Open on published SHA 3c221bef4cc397dc5043d11eaa639ed0df5c83cf according to the PR preparer's read-back; no checks reported. A GitHub read-back rerun was unavailable from the local shell because `gh` is not installed.

## Required closeout

After each stage, update this run record with actual evidence and the user's decision before changing the current stage. Do not mark the orchestration complete until all eight stages have completed and their approval gates have been answered.
