---
name: architecture-design-review
description: Review a proposed architecture against requirements and repository evidence, document risks and confirmed decisions, and update the design before implementation.
---

# Architecture Design Review

Conduct a structured, evidence-based design review before production code is written.

## Review inputs

1. Read the requirements document and record its status and unresolved questions.
2. Read the architecture document, diagrams, responsibility tables, technology recommendations, and data-flow sections.
3. Inspect only the source files, tests, dependency manifests, and deployment configuration that bear on the architecture claims.
4. Distinguish repository facts from proposed design and do not infer missing behavior.

## Review dimensions

Check relevant areas for:

- Requirement coverage, traceability, scope boundaries, and unsupported assumptions.
- Component responsibilities, coupling, state ownership, interfaces, and consistency between diagrams and prose.
- Data lifecycle, persistence boundaries, error handling, recovery, validation, and migration/versioning.
- Authentication/authorization and privacy boundaries, including third-party code/assets and sensitive data movement.
- Availability, performance, accessibility, responsive behavior, and operability targets; report missing measurable targets rather than inventing them.
- Technology fit, dependency/build/deployment implications, testing strategy, and whether the proposed system is unnecessarily complex.
- Risks from current implementation that the target architecture does not address.

## Finding quality and disposition

For each material finding, include:

- Stable identifier (for example `DR-001`) and severity (`Critical`, `High`, `Medium`, `Low`).
- Concise title and evidence, with file/section references where available.
- Risk or user impact.
- Recommended mitigation.
- Disposition: `Addressed in architecture`, `Open - owner decision`, `Accepted risk` (only when explicitly accepted), or `No change` with rationale.

Do not label a proposed decision as agreed. Put decisions into separate groups:

- **Confirmed decisions**: explicit requirements or choices confirmed by the requester, with their source.
- **Review recommendations**: reviewer-proposed design choices, pending owner acceptance.
- **Open decisions**: questions that materially block implementation or change behavior.

If requirements are insufficient to resolve a sensitive or materially different behavior, ask the requester focused questions. Keep the risk and implementation gate open until answered. Avoid silently choosing a fallback.

## Deliverables

Create or update root `design-review.md` with YAML frontmatter, including `title`, `status`, `source`, and `last_updated`. Include:

1. Review scope and design/repository evidence reviewed.
2. Executive assessment and readiness verdict.
3. Findings table or individual finding sections with evidence, severity, impact, recommendation, and disposition.
4. Confirmed design decisions, clearly separated from reviewer recommendations.
5. Open owner decisions and pre-production gates.
6. Architecture changes made and items not changed.

Update `architecture.md` only for concrete findings. Keep modifications small; label recommendations as proposed, preserve requirements traceability, and leave unconfirmed decisions open. If the design is sound, state that explicitly without making cosmetic edits.

Do not write production code as part of the review. Do not claim unrun tests, unimplemented controls, or unconfirmed decisions are complete.

## Activity completion

When the review and its report are complete, stage and commit all files created or updated by that activity in one commit, excluding unrelated worktree changes. Run safe Git/terminal commands yourself; never ask the user to execute them. Preserve evidence-based dispositions and report the commit hash.
