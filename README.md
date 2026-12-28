# agentic-workflow-ghcp
Agentic workflow with Git Hub Copilot

## JIRA requirements agent

This repository includes a Copilot custom agent at `.github/agents/jira-requirements.agent.md` and its reusable skill at `.github/skills/jira-story-requirements/SKILL.md`.

In VS Code, select **JIRA Story Requirements Agent** and provide a JIRA issue key or URL. If the agent cannot access JIRA through an available integration, paste the story details into the chat. The agent identifies gaps, asks questions, and records the clarified functional and non-functional requirements in the repository-root `requirements.md`.

`requirements.md` currently contains a starter template because no specific user story has been provided yet.
