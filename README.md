# agentic-workflow-ghcp
Agentic workflow with Git Hub Copilot

## JIRA requirements agent

This repository includes a Copilot custom agent at `.github/agents/jira-requirements.agent.md` and its reusable skill at `.github/skills/jira-story-requirements/SKILL.md`.

In VS Code, select **JIRA Requirements Agent** and provide a JIRA feature or user-story issue key or URL. If JIRA is not accessible through an authorized integration, provide the issue details in chat. The agent identifies gaps, asks clarification questions, and records the agreed functional and non-functional requirements in the repository-root `requirements.md`.

`requirements.md` is a starter template until a specific story is analyzed.

## Running browser tests

The Playwright suite is in `shopease-tests/`. From that directory, install dependencies and the Chromium browser, then run `npm test`:

```powershell
cd shopease-tests
npm ci
npx playwright install chromium
npm test
```

In PowerShell environments where script execution is restricted, use `npm.cmd` and `npx.cmd` in place of `npm` and `npx`.

`npm test` runs the Node unit/document-contract tests and Playwright integration suite. `npm run test:unit` and `npm run test:e2e` run them separately. After `verification.md` is written, `npm run test:quality` checks its frontmatter and required content. The Playwright configuration starts a local static server and uses a relative URL, so tests do not depend on a machine-specific file path. `npm run test:headed` runs the browser tests visibly; `npm run serve:test` starts the local server separately at `http://127.0.0.1:4173`.

## Pull request readiness

The **Pull Request Preparer** custom agent uses `.github/skills/pull-request-readiness/SKILL.md`. It reads the requirements, design, implementation, review, verification, and Git/CI evidence, then writes the proposed description and changelog entry to `pr-creation.md`. It must not publish a PR while any required gate is blocked or failing.

For every PR, the preparer verifies the exact repository/base/head/diff and recorded evidence before publication, then reads the created or updated PR back from GitHub. The PR record includes the URL, number, state, base/head, published head commit, and observed checks (including an explicit "no checks reported" result when applicable). After the final record is ready, workflow agents commit their activity-owned files together in one commit, exclude unrelated changes, and push only when authorized for that PR branch. Agents run safe Git/terminal commands themselves rather than asking users to execute them.

## Sequential SDLC orchestrator

The **Workflow Orchestrator** custom agent uses `.github/skills/workflow-orchestration/SKILL.md` and records runs in `archestrator.md`. It runs Requirements, Architecture, Design review, Implementation planning, Implementation, Review, Verify, and PR creation one at a time. It pauses for explicit user approval after each stage, repeats a rejected stage with feedback, and stops on blockers. Before the PR agent runs, all intended workflow files must be committed and the worktree must be clean; unrelated changes are excluded. The orchestrator and specialist agents execute safe Git/terminal commands themselves and do not ask the user to run them.
