---
name: pull-request-readiness
description: Validate completed SDLC artifacts, generate a complete pull request description and changelog entry, and publish only when all gates pass.
---

# Pull Request Readiness

Use this workflow to finish the SDLC by preparing and, when ready, opening a pull request. Creating a PR is an external side effect: do it only after the evidence-based readiness gate below passes.

## Required inputs and readiness gates

Read all applicable artifacts, not just their frontmatter:

- `requirements.md`: functional/non-functional requirements, acceptance criteria, approval status, and open questions.
- `architecture.md` and `design-review.md`: requester approval, current design, findings, dispositions, and remaining production gates.
- `impl-plan.md`: task statuses, dependencies, blockers, and verification evidence.
- Implementation/execution files: what was authorized, implemented, and how it was tested.
- `code-review.md`: review scope, severity, dispositions, and PR-readiness conclusion.
- `verification.md`: current commit/scope, unit/integration/document checks, output quality, failures, and limitations.
- Git state and CI: base/head diff, branch, commits, worktree cleanliness, and relevant check results.

All conditions must be supported by current evidence before publication:

1. Requirements are reviewed/approved for the change; material questions affecting behavior/security are resolved or explicitly accepted by the owner.
2. Architecture has explicit approval; design-review blockers are resolved or formally accepted, with no unresolved gate that blocks the changed scope.
3. All implementation-plan tasks required for the PR are complete and their prerequisites are satisfied. Blocked unrelated work is listed as a limitation, not misrepresented as done.
4. A peer code review covers the exact proposed changes. No unresolved Critical/High findings remain; lower-severity findings are fixed or explicitly dispositioned.
5. The latest verification covers the exact proposed commit/diff. Required unit, integration, and document-quality checks pass. No failing, stale, or unverified required result is presented as passing.
6. The current branch is not the base branch, the intended changes are committed, the worktree is clean, and CI is green when CI applies.
7. No secrets or unintended files appear in the proposed diff or PR artifacts.

If a document is absent, remains Draft, records unresolved blockers, conflicts with another artifact, or was not verified against the current diff, treat its gate as not satisfied. Do not infer completion from an old commit or a file's presence.

## When blocked

- Do not create, push, or update a PR.
- Write/update `pr-creation.md` with YAML frontmatter and an explicit `NOT READY` status, each unmet gate and evidence, next required action, and (if useful) a draft description that is unmistakably not published.
- Keep all prior statuses truthful. Do not edit code, resolve owner decisions, mark reviews approved, or convert failed verification into a pass.

## Required PR description and changelog

Once gates pass, create/update repository-root `pr-creation.md` with YAML frontmatter (`title`, `status`, `base`, `head`, `last_updated`) and generate the PR body with every section below:

### Summary

Write 2-3 accurate sentences describing what was built and why. Do not claim features that are still blocked or absent.

### Changes Made

List every file added or modified in the PR diff and the reason for the change. Group related files only if each file remains identifiable.

### Test Evidence

Include exact commands and inspected outcomes, or links to the relevant CI runs. Report pass/fail counts. Never paste fabricated output or claim unrun checks passed.

### Known Limitations

List remaining owner decisions, explicitly `Not Found` results where relevant, deferred work, unsupported targets, and all out-of-scope behavior. If none are known, say so explicitly.

### Reviewer Checklist

Provide actionable unchecked boxes for reviewers, covering requirements/acceptance criteria, correctness, security/privacy, failure handling, tests, accessibility when in scope, documentation/changelog, and CI.

### Changelog entry

Write a concise user-facing entry grounded in actual changes. Follow the repository's existing changelog format if one exists. If there is no changelog convention, include the proposed entry in `pr-creation.md`; do not invent a release version. If the repository requires a committed `CHANGELOG.md`, add the entry only when readiness passes and list the file in Changes Made.

## Publish and record

- Before publication, inspect the exact diff, repository, base/head branches, latest head commit, and worktree. Confirm intended changes are committed and unrelated/untracked files are excluded.
- Use only the available authenticated GitHub integration. Never place tokens or credentials in files, shell history, URLs, logs, or PR text.
- Create the PR only after every gate passes. Do not claim publication until GitHub confirms it. Immediately read the PR back and record in `pr-creation.md`: repository, number, URL, title, state (Draft/Open), base/head, published head SHA, publication outcome, and check results. Distinguish "no checks reported" from passing CI; link actual runs when present.
- If an existing PR is explicitly in scope for an update, verify its current repository/number/base/head before changing it, update only the authorized PR/branch, then read it back and record the resulting state and checks.
- If no authenticated create-PR capability is available or publication fails, leave the complete validated description marked NOT PUBLISHED, record the actual failure, and state that no PR was created. Do not fabricate a URL or check result.
- Do not merge, bypass protections, deploy, or amend commits as part of PR creation unless separately authorized.
- After PR preparation/publication and the final record are complete, stage and commit all files created or updated by this activity in one commit. Exclude unrelated worktree changes, verify the commit and clean state, and report its hash. If the branch is an authorized PR head, push the commit, verify the remote head SHA, and refresh check status; do not push unrelated changes.
- Run safe, necessary Git or terminal commands yourself with the available execution tool. Never ask the user to execute commands. If command execution is unavailable, report the limitation without asking the user to run commands.

## Repeatable publication checklist

For every PR, whether new or an explicitly authorized update:

1. Reconcile approved scope with the exact base-to-head diff and enumerate every changed file in the PR body.
2. Verify branch, destination repository, authentication, clean worktree, latest commit, and required review/test/document gates.
3. Use accurate, complete PR content: 2-3 sentence summary; per-file changes; exact test commands and observed counts; known limitations and Not Found items; actionable reviewer checklist; user-facing changelog entry.
4. Publish, then independently read back the PR metadata and status. Capture URL, number, state, base/head, head SHA, and check state in `pr-creation.md`.
5. Commit the final record and any other activity-owned deliverables together once; push only to the authorized PR branch. Verify the pushed SHA and worktree. Report missing checks as missing, not as success.
6. Do not merge or claim readiness/CI beyond evidence actually observed. If publication fails, retain truthful NOT PUBLISHED status and the actionable failure.
