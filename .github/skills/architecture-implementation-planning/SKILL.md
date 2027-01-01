---
name: architecture-implementation-planning
description: Decompose a system architecture into prioritized, verifiable, dependency-ordered implementation tasks with explicit blockers.
---

# Architecture Implementation Planning

Use this workflow to translate a requirements-backed architecture into an execution plan without beginning implementation.

## Inspect sources and status

- Read `architecture.md` and `requirements.md` first. Read `design-review.md` when present, then inspect directly relevant existing code, tests, dependencies, and deployment files.
- Treat explicit requirements and architecture scope as constraints. Do not invent scope, requirements, estimates, or approval.
- Verify approval using document status and design-review gates. If sources conflict or the architecture remains proposed, identify that state in the plan as a blocking prerequisite; do not silently relabel it approved.

## Decompose and order

- Group work into phases such as approval/decision gates, foundations, independent components, integration, validation, and deployment.
- Give each task a stable ID, priority (`P0` highest through `P3`), task title, concrete outcome, prerequisite IDs, and completion/verification criteria.
- Keep tasks independently reviewable and sized for implementation; split tasks that combine unrelated work or hide a security gate.
- Include documentation-relevant requirements and practical tests. Tie tasks to requirement IDs, architecture sections, or review finding IDs where available.
- Model actual dependencies only. A task may depend on several prerequisites; tasks without real dependencies should not receive artificial edges.
- Present tasks in topological order: all prerequisites must appear before the tasks that depend on them.

## Handle blockers

- A blocked task must identify the exact unresolved approval, owner decision, external dependency, or predecessor that prevents it from starting.
- Put approval and owner-decision work before implementation tasks. If a security-sensitive product question is open, block the affected implementation and test tasks rather than guessing.
- Distinguish `Blocked`, `Ready`, and `Done`. Do not describe a proposed recommendation as an agreed decision.
- When a requested plan is useful despite unapproved architecture, create a clearly marked draft and include an approval gate as its first task.

## Required output

Create or update repository-root `impl-plan.md`. Begin the file with YAML frontmatter containing at least `title`, `status`, `source`, and `last_updated`. Include:

1. Plan status and architecture approval evidence.
2. Assumptions and scope boundary.
3. A dependency-ordered task list/table with ID, priority, task, dependencies, status, and acceptance/verification criteria.
4. A dedicated blocked-task list explaining the blocking prerequisite.
5. A dependency overview (Mermaid graph or concise adjacency list) consistent with task dependencies.
6. Suggested execution phases and exit criteria.

## Review checklist

- The dependency graph is acyclic and every dependency refers to an existing task.
- Task ordering is topological and the listed blockers agree with dependency links.
- Every high-severity design-review gate is either a prerequisite task or explicitly justified as not relevant.
- Priority reflects risk and dependency criticality, not merely file order.
- Tasks are verifiable, scoped, and traceable.
- The plan does not claim that code, tests, approvals, or deployment work have already occurred.

## Activity completion

When planning is complete, stage and commit all files created or updated by that activity in one commit, excluding unrelated worktree changes. Run safe Git/terminal commands yourself; never ask the user to execute them. Preserve truthful task/approval statuses and report the commit hash.
