---
name: high-level-architecture-design
description: Turn product requirements into a traceable high-level architecture recommendation with components, technology choices, diagrams, and data flows.
---

# High-Level Architecture Design

Use this workflow to create or revise a high-level architecture document from project requirements.

## Gather context

- Read the designated requirements document first, then inspect directly related source code, tests, and dependency manifests.
- Separate confirmed requirements, repository observations, architecture recommendations, assumptions, and open decisions.
- Treat explicit scope exclusions and security/privacy requirements as architectural constraints.
- Do not infer product behavior from unrelated examples or claim that a proposed component already exists.

## Design and recommend

- Select the simplest architecture that meets confirmed functional and non-functional requirements.
- Describe the system boundary, users/external systems, runtime/deployment shape, component responsibilities, state ownership, storage, and important interfaces.
- Explain the end-to-end flow for the primary user journeys, including validation, errors, persistence, and security-sensitive data paths.
- Use technologies that fit the current repository and team context. For each important choice, give a concise reason and note material tradeoffs or alternatives.
- Do not add services, databases, payment integrations, queues, or frameworks without a requirement-based reason. Clearly mark any future option as out of current scope.
- For sensitive data, document where it enters, where it may travel, whether it is persisted/logged, and the trust boundary. Follow explicit data-minimization constraints.
- Never invent performance, availability, scale, accessibility, browser-support, or compliance targets. Record missing targets as open decisions and, where useful, offer a clearly labeled recommendation for the owner to confirm.
- Map major components or decisions to requirement IDs so reviewers can trace the design.

## Required architecture document

Create or update `architecture.md` in the repository root. Start the Markdown document with YAML frontmatter containing at least `title`, `status: Proposed`, `source`, and `last_updated`. Use this outline, adapting it to the system:

1. Summary and status
2. Source requirements and current-state observations
3. Scope and architecture principles
4. Context and component diagrams in Mermaid
5. Component responsibilities
6. Technology recommendations and tradeoffs
7. Data model, data flow, persistence, and external boundaries
8. Security, privacy, and failure handling
9. Deployment/runtime view
10. Requirements traceability
11. Assumptions, risks, and open decisions

Keep diagrams readable, use consistent names between diagrams and responsibility tables, and label proposed, current, and future elements accurately. Do not present a design proposal as an implemented system.

## Review checklist

- Every confirmed requirement has an architectural home or an explicit reason it is outside architecture scope.
- The diagrams agree with the prose and component table.
- Data-flow arrows identify the origin and destination of important data.
- Security-sensitive values are not persisted, transmitted, logged, or exposed contrary to requirements.
- Technology choices are justified and do not overbuild the requested scope.
- Open decisions are visible and do not masquerade as settled facts.

## Activity completion

When architecture work is complete, stage and commit all files created or updated by that activity in one commit, excluding unrelated worktree changes. Run safe Git/terminal commands yourself; never ask the user to execute them. Preserve proposal/approval status and report the commit hash.
