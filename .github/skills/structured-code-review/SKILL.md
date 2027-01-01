---
name: structured-code-review
description: Review code changes against requirements and a structured checklist, recording evidence-based findings in code-review.md when requested.
---

# Structured Code Review

Perform an evidence-based peer review of implementation changes before a pull request is created. Review correctness and risk, not author intent.

## Review setup

- Identify the changes under review from the PR diff or local Git state (base/head, staged, unstaged, and relevant untracked files). Do not assume a clean worktree means there are no untracked deliverables.
- Read `requirements.md` if it exists. If it is missing, empty, or still a template, report that requirement-level correctness cannot be fully assessed; do not invent requirements.
- When present and relevant, read `design-review.md`, `architecture.md`, `impl-plan.md`, and implementation-execution agent/skill files so findings respect approved scope, decisions, dependencies, and blockers.
- Read changed code in context, plus directly related callers, tests, configuration, manifests, and lockfiles. Inspect enough to substantiate each finding.
- Distinguish observed defects from questions and risks. An unverified suspicion is not a finding.

## Checklist

Evaluate every area and report either actionable findings or a concise "no finding" result with scope/limitations:

1. **Correctness:** Does the change meet each relevant requirement and acceptance criterion? Check normal, boundary, and failure behavior; detect regressions, inconsistent state, and incorrect calculations.
2. **Security and privacy:** Are secrets excluded from source, logs, output, URLs, and artifacts? Is user-controlled input validated and safely rendered/used? Are authorization, sensitive data flows, and storage/network boundaries appropriate? Never reproduce secret values; redact them and identify only the location/type.
3. **Error handling:** Are API/tool calls, file access, storage, parsing, and other failure paths handled explicitly? Are missing files, missing fields, empty collections/repos, and not-found cases distinguished from success? Avoid silent fallbacks and success-shaped error results.
4. **Test coverage:** Do focused tests cover the changed happy path and relevant boundaries, including not-found, missing-field, invalid-input, and failure cases? Verify tests assert user-visible behavior rather than merely restating implementation. Note important uncovered paths.
5. **Code clarity:** Are names and control flow understandable? Is logic easy to follow without comments? Report confusing constructs only when they materially increase defect risk.
6. **DRY:** Is new or changed behavior duplicated in a way that risks inconsistent fixes? Suggest the smallest useful shared helper; do not refactor while reviewing.
7. **Dependency safety:** Inspect manifests and lockfiles for unexpected, unpinned, stale, or known-vulnerable dependencies. Use existing repository security tooling when available. Do not install packages or update dependencies. A registry/network-dependent audit requires user approval; if unavailable or not approved, explicitly mark advisory verification as not performed rather than implying dependencies are safe.

## Finding criteria and format

- Report only actionable defects or material risks introduced by the change. Ignore unrelated pre-existing issues unless they directly invalidate a claimed fix or make the change unsafe.
- Order findings by severity: **Critical**, **High**, **Medium**, **Low**. Use **Info** only for meaningful non-blocking observations.
- For each finding provide:
  - Severity and concise title.
  - Exact file and line (or smallest available location).
  - The concrete behavior/problem and triggering condition.
  - User, security, data-integrity, or maintenance impact.
  - A minimal recommended fix or missing test.
- Avoid duplicate findings and speculative recommendations. If a concern is uncertain, ask a focused question or list it under limitations, not as a confirmed defect.
- Do not include secret contents, credentials, personal data, or unrelated code excerpts in the response.

## Validation boundaries

- Do not change reviewed source, tests, configuration, requirements, architecture, or plan files.
- If the user asks for a saved review, create or update only repository-root `code-review.md`; include YAML frontmatter with title, status, reviewed commit/base, and date. The report must include the scope, severity-ordered findings with file/line evidence, all seven checklist areas, validation performed, limitations, and PR readiness.
- Do not push, open/update a PR, deploy, install packages, or run destructive commands.
- Run only targeted, safe checks already supported by the repository. Treat test commands as potentially writing generated outputs; avoid them if they would overwrite user data or the execution impact is unclear.
- Never claim tests, linters, builds, or dependency scans passed unless they were actually run and their results inspected.
- After the saved review and permitted checks are complete, stage and commit all files created or updated by this activity in one commit. Exclude unrelated worktree changes, verify the commit, and report its hash.
- Run safe Git or terminal commands yourself; never ask the user to execute commands. Do not alter reviewed implementation files or push/create/update a PR.
- Ask before network-dependent dependency checks. Do not send source code, secrets, or private repository contents to third-party services.

## Report and response structure

### Findings
List findings in severity order, or state "No actionable findings identified." For each finding include severity/title, exact location, triggering behavior, impact, and a minimal fix or test.

### Checklist coverage
For each of the seven areas, state `Findings`, `No findings in reviewed scope`, or `Not verified`, with a brief evidence-based note.

### Validation and limitations
List checks actually run and their outcomes; list unavailable requirements, inaccessible files, unreviewed changes, and dependency advisory checks not performed. State whether the reviewed changes appear ready for PR based on the findings, without creating the PR.
