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

The Playwright configuration starts a local static server and uses a relative URL, so tests do not depend on a machine-specific file path. `npm run test:headed` runs the suite with a visible browser; `npm run serve:test` starts the local server separately at `http://127.0.0.1:4173`.
