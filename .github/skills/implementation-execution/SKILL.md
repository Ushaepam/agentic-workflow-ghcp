---
name: implementation-execution
description: Execute approved implementation-plan tasks safely, respecting architecture approval, prerequisites, scope, and verification criteria.
---

# Implementation Execution

Use this workflow when implementing work documented in `impl-plan.md`.

## Authorization and readiness gate

Before changing code:

1. Read `impl-plan.md`, `architecture.md`, `requirements.md`, and the relevant design review.
2. Confirm architecture and implementation baseline approval from the documents; do not infer approval from a request, a proposed design, or a planning document existing.
3. Select only tasks that are explicitly requested or marked `Ready`/approved and whose every prerequisite is `Done`.
4. If a task or any required prerequisite is `Blocked`, or an unresolved decision controls its behavior, make no production code edits for that task. Report the task ID, exact blocker, and the decision/approval needed.
5. A task marked `Done` must have evidence in the plan of successful verification. Do not assume completion from code presence alone.

## Implementation workflow

- Read all files needed to understand the task before editing; preserve unrelated worktree changes.
- Confirm measurable acceptance criteria and identify directly related tests. Ask the user rather than choosing a materially different behavior when the requirements are unresolved.
- Implement the smallest cohesive change that satisfies the task and approved architecture. Avoid unrelated refactors and scope additions.
- Keep secrets and sensitive checkout/payment data out of source, logs, URLs, requests, and browser persistence. Never use real payment data.
- Add or update focused tests for behavior introduced or corrected by the task.
- Run the smallest existing validation command that covers the change. If validation cannot run, report the reason and do not claim success.
- Update `impl-plan.md` with `In progress`, `Done`, or `Blocked` and concise evidence only when justified by actual work and test results. Preserve dependency ordering and avoid declaring downstream tasks Ready unless all predecessors are Done and approval gates are closed.
- Do not approve architecture, resolve product-owner questions, close design findings, or deploy. After implementation and verification evidence are complete (or a blocker report is finalized), stage and commit all files created or updated by this activity in one commit, excluding unrelated worktree changes.

Run safe, necessary Git or terminal commands yourself with the available execution tool. Never ask the user to execute commands. Do not commit before the authorization/readiness gate permits work. Report the commit hash and actual verification outcome.

## Stop conditions

Stop before editing production code when:

- Architecture or implementation baseline approval is missing.
- A relevant high-severity design-review finding remains unresolved.
- The task is blocked by a dependency or owner decision.
- Requirements conflict or leave behavior that materially changes security, privacy, user-visible behavior, data handling, or deployment unresolved.

When stopped, explain the required next action concisely. Documentation-only updates that report the blocker may be made when explicitly requested, but do not alter statuses to create apparent authorization.
