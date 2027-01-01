---
name: workflow-orchestration
description: Coordinate the repository's SDLC custom agents sequentially, with a human approval gate after every stage.
---

# Workflow Orchestration

Use this skill when running the full SDLC workflow through the `workflow-orchestrator` custom agent. The orchestrator coordinates existing agents; it does not replace their specialist instructions or readiness gates.

## Fixed stage sequence

Run one stage at a time in this exact order. Wait for the stage agent to finish before presenting its outcome for approval.

| Order | Stage | Custom agent | Primary artifacts |
|---:|---|---|---|
| 1 | Requirements | `jira-requirements` | `requirements.md` |
| 2 | Architecture | `architecture-designer` | `architecture.md` |
| 3 | Design review | `design-reviewer` | `design-review.md`, any justified architecture correction |
| 4 | Implementation planning | `implementation-planner` | `impl-plan.md` |
| 5 | Implementation | `implementation-executor` | approved implementation, `implementation-executor.md`, plan evidence |
| 6 | Review | `code-reviewer` | `code-review.md` |
| 7 | Verify | `verification-runner` | tests and `verification.md` |
| 8 | PR creation | `pull-request-preparer` | `pr-creation.md`, GitHub PR when all gates pass |

The orchestrator allowlists the eight specialist agents and the `agent` tool in its frontmatter. Invoke the named agent through that tool and wait for its result. Never simulate a specialist result or claim delegation succeeded if invocation is unavailable. In that case, stop and give the user a precise handoff without advancing the stage.

## Human approval gates

- After each successful stage, show a concise evidence-based summary, list the produced/updated artifacts and test results, identify unresolved items, and ask the user whether to approve that stage and continue to the next.
- Require an explicit affirmative answer tied to the named stage. No answer, unclear input, or approval of a different stage is not approval.
- On rejection or requested changes, remain at the same stage. Route the feedback to that stage's agent, then present the revised result for approval again.
- On blocked/failed results or missing required evidence, stop at that stage. Report the exact blocker and required action; never present a blocked stage as complete or ask to approve advancement.
- The user approval gate is additional to specialist requirements approval, architecture approval, implementation authorization, and PR readiness checks. It cannot override those gates.
- After successful PR creation, ask for approval of the PR stage result as the final gate. Do not merge the PR.

## Stage closeout and Git policy

- Each specialist follows its own agent and skill instructions. Preserve truthful artifact statuses and actual verification evidence.
- Do not explicitly ask the user to execute Git or terminal commands. Execute safe, necessary commands autonomously, while preserving unrelated worktree changes.
- Keep each stage's commit behavior aligned with that agent's instructions. Do not combine unrelated changes or amend existing commits.
- **Before invoking the PR creation agent**, after the user approves Verify, inspect the complete intended PR diff and Git status. All intended files created or updated during the workflow must already be committed. If intended in-scope files remain uncommitted, stage only those files and commit them; never include unrelated or ownership-unclear files. Verify a clean worktree before invoking the PR agent.
- If unrelated or ambiguous changes prevent a clean state, stop before invoking the PR agent and report the exact paths/reason. Do not ask the user to run commands.
- The PR agent independently checks the exact diff, branch, readiness gates, authentication, and publication result. The orchestrator must not bypass or weaken those checks.
- After PR creation, verify the PR by reading it back. Record repository, PR number/URL, title, state, base/head, published head SHA, and observed checks. Record "no checks reported" when applicable; never call that a green CI result.
- If publication fails or readiness is blocked, retain a truthful NOT PUBLISHED/NOT READY status in `pr-creation.md` and the run record. Never invent a PR URL, commit, approval, or test result.

## Activity completion

When orchestration setup or a run is complete, stage and commit all files created or updated by this orchestration activity in one commit, excluding unrelated worktree changes. Run safe Git/terminal commands yourself; never ask the user to execute them. Preserve accurate stage and approval statuses, and report the commit hash.

## Run record

Maintain repository-root `archestrator.md` with YAML frontmatter and an auditable stage table. At minimum record:

- Feature/story identity and current stage.
- For each stage: `Not started`, `In progress`, `Awaiting approval`, `Approved`, `Blocked`, or `Failed`.
- Evidence/artifacts and commit hash for completed stages.
- User approval outcome and the stage approved.
- Pre-PR commit/worktree check.
- Final PR metadata and observed status checks, or an explicit unpublished outcome.

Preserve earlier run history when beginning another run; do not silently overwrite a prior result.
