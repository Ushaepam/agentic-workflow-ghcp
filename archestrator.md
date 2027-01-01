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
| Requirements | Ready for human approval | Reviewed the approved requirements against architecture.md, design-review.md, impl-plan.md, verification.md, and the repository document-contract test. Scope, IDs, traceability, acceptance criteria, assumptions, and deferrals are consistent; the test contract expects 11 FRs, 2 NFRs, and 8 ACs, matching requirements.md. No material gap found; requirements.md left unchanged. DEV-1 was not re-fetched from JIRA in this run. This-run stage approval is pending. |
| Architecture | Not started | |
| Design review | Not started | |
| Implementation planning | Not started | |
| Implementation | Not started | |
| Review | Not started | |
| Verify | Not started | |
| PR creation | Not started | |

- Feature/story: JIRA DEV-1 - Online Product Browsing and Seamless Checkout.
- Current stage: Requirements.
- User approvals: None.
- Requirements evidence: Existing approved requirements retained without scope changes. Reviewed repository source artifacts and current test-contract counts. Fresh `npm.cmd run test:unit` in `shopease-tests` passed 14/14 (5 app-logic and 9 document-contract checks). Existing open question on additional Full Name/Address validation and the explicitly deferred decisions remain as documented; no new decision was inferred.
- Artifacts for this stage: `requirements.md` (reviewed, unchanged); `archestrator.md` (updated with this run's evidence and approval status).
- Pre-PR commit/worktree check: Not run.
- Final PR outcome: Not run.

## Required closeout

After each stage, update this run record with actual evidence and the user's decision before changing the current stage. Do not mark the orchestration complete until all eight stages have completed and their approval gates have been answered.
