# agentic-workflow-ghcp
Agentic workflow with Git Hub Copilot

## JIRA requirements agent

This repository includes a Copilot custom agent at `.github/agents/jira-requirements.agent.md` and its reusable skill at `.github/skills/jira-story-requirements/SKILL.md`.

In VS Code, select **JIRA Story Requirements Agent** and provide a JIRA issue key or URL. If JIRA is not accessible through an authorized integration, provide the story details in chat. The agent identifies gaps, asks clarification questions, and records the agreed functional and non-functional requirements in the repository-root `requirements.md`.

`requirements.md` is a starter template until a specific story is analyzed.
