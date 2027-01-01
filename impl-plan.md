---
title: "Implementation Plan - DEV-1 narrowed scope"
status: "Ready for Human Approval — Implementation Planning is not approved"
source:
  - requirements.md
  - architecture.md
  - design-review.md
  - archestrator.md
  - verification.md
  - index.html
  - shopease-tests/package.json
  - shopease-tests/playwright.config.js
  - shopease-tests/tests/ecommerce.spec.js
  - shopease-tests/tests/unit/app-logic.test.js
last_updated: 2027-01-01
---

# Implementation Plan: DEV-1

## 1. Plan status and approval evidence

Requirements and architecture are explicitly Approved in their source documents. The requester states that Design Review is approved for this orchestration run; however, `design-review.md` still says `Ready for Human Approval` and its current review conclusion requires separate human approval. This plan preserves that source-record discrepancy and does not change the Design Review document or claim its metadata is aligned.

The revised architecture is approved (not merely proposed) for the documented current scope. The existing plan records architecture and Design Review source commits `7b1173ca32bfea7ceab6140bb846dadad936d91d` and `85cf97a6aa0cefca18bc0222ad28f86a31a55ee`; those references do not override the current `design-review.md` status discrepancy described above.

This is a planning-stage artifact awaiting a separate human approval. It does not mark Implementation Planning approved and does not authorize or advance to Implementation. Existing IP-001–IP-019 work and IP-018 verification are recorded as completed based on repository evidence; the recorded verification is not a fresh run by this planning activity. Review found one architecture-aligned implementation gap: `index.html` interpolates product and cart values into `innerHTML`, while architecture §8 calls for safe DOM rendering. The corresponding implementation and test tasks below remain blocked until the plan and subsequent Implementation stage receive their required explicit approvals.

## 2. Scope boundary and assumptions

### Current delivery

- Implement and verify only the approved active requirements: FR-001–FR-006, FR-008–FR-012, NFR-001–NFR-002, and AC-001–AC-004, AC-006–AC-009.
- Retain browser-only static delivery, the repository's existing sample catalog, in-memory cart behavior, numeric total, and local simulated checkout.
- Require Full Name and Address after trimming whitespace, as documented in the requirements assumption. Do not invent additional field-format rules.
- Keep checkout form values transient. Do not add real payment fields, payment processing, authorization, charging, or network checkout.
- Keep the simulation checkbox available but do not invent a checked-state validation rule.

### Explicitly deferred / out of scope

The following items are not current implementation tasks, blockers, prerequisites, or acceptance criteria. Preserve their IDs and rationale for future scope only:

| Prior ID(s) | Deferred item | Source / rationale |
|---|---|---|
| IP-011, IP-012; DR-002; prior FR-007 / AC-005 | Local Storage reload persistence and its read, corruption, write, recovery, and post-checkout empty-cart persistence behavior. | `requirements.md` defers the storage contract because failure and recovery behavior remains unsettled. |
| IP-013; DR-003 | Production host and asset-origin selection, HTTPS, CSP, and security-header delivery. | Deployment and security-delivery decisions remain unselected; no production deployment claim is made. |
| IP-017; DR-004 | Full test/document-contract reconciliation and CI execution gate. | Full CI scope remains deferred and unverified; narrow tests do not constitute a full CI pass. |
| IP-015; DR-006 | Supported browser/version and viewport matrix, and accessibility conformance/focus/dialog targets. | Targets are not established; no compatibility or conformance claim is made. |
| IP-016; DR-007 | Measurable search response-time/performance target. | Filtering remains in scope, but no measurable latency target is specified. |
| IP-014 | Production catalog source/API decision. | The existing sample catalog is interim only; the production source remains undecided. |
| IP-014 | Currency/locale and tax, shipping, or discount rules. | No commercial calculation or formatting policy is selected. |
| IP-014 | Cart badge unit/semantics. | Quantity versus distinct-product meaning remains undecided. |
| IP-005 / IP-014; DR-001 | Whether the simulation checkbox must be checked to submit. | The checkbox and no-real-payment boundary are confirmed; checked-state validation is deferred. |

Real payment processing, accounts, databases, and cross-device synchronization are also outside the approved scope.

## 3. Dependency-ordered implementation and verification tasks

`Done` records existing implementation and the historical narrow verification evidence in `verification.md`; it does not claim this planning activity reran tests. `Blocked` tasks name the approval or predecessor that prevents start. Explicit deferrals are not active tasks or dependencies.

| ID | Priority | Task and concrete outcome | Depends on | Status | Acceptance / verification criteria |
|---|---:|---|---|---|---|
| IP-001 | P1 | Preserve the existing Playwright and Node test infrastructure. | — | Done | `shopease-tests/package.json`, Playwright configuration, unit/E2E scripts, and local static server are present. |
| IP-002 | P1 | Render the repository's six static sample products with image, title, category, price, and responsive grid presentation. | IP-001 | Done | Current `index.html` contains the six sample products; prior Chromium verification passed catalog rendering. Production catalog source remains deferred. |
| IP-003 | P1 | Combine search text and All/Electronics/Apparel/Home filtering as controls change. | IP-001, IP-002 | Done | Current browser logic composes category and case-insensitive name search; prior Chromium verification covered filtering. No latency or browser-matrix claim is made. |
| IP-004 | P1 | Support in-memory add, drawer opening, quantity changes, removal, item count, and numeric total. | IP-001, IP-002 | Done | Current browser logic and prior unit/Chromium verification cover cart operations. No persistence or badge semantics are claimed. |
| IP-005 | P0 | Provide Full Name, Address, and the simple simulation-only checkbox; do not solicit real payment details. | IP-001, IP-004 | Done | Current form contains labeled fields and checkbox with no card/payment controls; prior Chromium verification covered the control boundary. Checkbox checked-state is deferred. |
| IP-006 | P0 | Keep checkout values transient and clear the form when the checkout flow ends. | IP-005 | Done | Current close/success path resets the form; prior unit/Chromium verification covered transient behavior. |
| IP-007 | P0 | Abort empty-cart checkout without submission or success. | IP-004 | Done | Current `openCheckout` guard prevents opening for an empty cart; prior unit/Chromium verification covered empty-cart abort. |
| IP-008 | P0 | Preserve regression checks for the no-real-payment boundary and absent card/payment controls. | IP-001, IP-005 | Done | Existing browser tests include negative assertions for card/payment controls; prior verification reports the payment-control regression passing. |
| IP-009 | P1 | Maintain focused unit and browser coverage for active catalog, filtering, cart, transient checkout, and empty-cart behavior. | IP-002, IP-003, IP-004, IP-005, IP-006, IP-007, IP-008 | Done | Current test sources cover the active behaviors; IP-018 records the latest narrow run (14/14 unit/document-contract and 17/17 Chromium). Earlier 13/13 and 15/15 counts are historical only. |
| IP-010 | P1 | Keep the local test server limited to public application files and exclude repository metadata. | IP-001 | Done | Prior Chromium verification reports repository-metadata and unsupported-path checks passing. |
| IP-019 | P1 | Enforce trimmed-required validation for Full Name and Address in simulated checkout, without adding other format rules. | IP-005, IP-006 | Done | `node --test tests/unit/app-logic.test.js` passed 5/5; checkout-focused Playwright tests passed 8/8, including separate whitespace-only Full Name and Address cases. Invalid submission retains the modal/cart and shows native validity failure. Trace: DR-008, requirements assumption, architecture §§5 and 8. |
| IP-018 | P1 | Re-run narrow integrated verification for the active scope after IP-019 and review. | IP-009, IP-010, IP-019 | Done | `verification.md` records `npm.cmd run test:unit` passed 14/14 (5 app-logic and 9 document-contract checks), `npm.cmd run test:e2e -- --reporter=line` passed 17/17 Chromium tests, and `npm.cmd run test:quality` passed 2/2. This evidence predates the safe-rendering tasks below and is not a full CI or deferred-scope pass. |
| IP-020 | P0 | Reconcile the Design Review approval evidence before implementation work can be authorized. | — | Blocked | Record an authoritative disposition of the conflict: the requester says Design Review is approved for this run, while `design-review.md` remains `Ready for Human Approval` and says approval is still required. Do not edit that source document or infer its status. This gate must be resolved before downstream implementation tasks can start. |
| IP-021 | P1 | Replace catalog/cart value interpolation with safe DOM rendering, retaining the approved browser-only behavior and transient-data boundaries. | IP-002, IP-004, IP-020 | Blocked | Implement DOM construction and text/attribute assignment for product and cart values; do not add persistence, network calls, payment behavior, or unapproved data sources. Blocked by IP-020, separate Implementation Planning approval, and subsequent Implementation-stage approval. Trace: architecture §8; DR-003. |
| IP-022 | P1 | Add focused regression coverage for safe rendering of catalog and cart values. | IP-001, IP-021 | Blocked | Exercise representative markup-like product text as text rather than executable/parsed markup; retain catalog/cart behavior assertions. Blocked by IP-021 and the same required approvals. |
| IP-023 | P2 | Align the single workflow document-contract assertion with the current orchestrator stage metadata. | IP-001 | Blocked | Update only the stale assertion that hardcodes `Current stage: Requirements` to match the current planning-stage metadata, then run the focused document-contract tests. This is not the deferred full document/CI reconciliation (IP-017). Blocked until the separate Implementation Planning and subsequent Implementation-stage approvals. |
| IP-024 | P1 | Re-run active-scope verification after safe-rendering implementation and tests. | IP-018, IP-020, IP-021, IP-022, IP-023 | Blocked | Run the focused/unit, Chromium, and report-quality commands; record actual outcomes and limits in `verification.md`. Blocked by IP-020–IP-023 and the required approvals. Do not claim full CI, deferred gates, or production readiness. |

## 4. Blocked tasks

| Task | Exact blocker | Why it cannot start |
|---|---|---|
| IP-020 | Conflicting approval evidence in `design-review.md` and the run-level user instruction. | The source document still marks the review `Ready for Human Approval`; the discrepancy needs an authoritative disposition before implementation authorization. |
| IP-021 | IP-020, separate human approval of this Implementation Planning stage, and subsequent explicit approval to enter Implementation. | The design-review gate and both orchestration approvals are incomplete; safe-rendering code changes are not authorized. |
| IP-022 | IP-021 and the same approval gates. | Regression coverage must verify safe-rendering behavior that is not implemented or authorized. |
| IP-023 | Separate human approval of this Implementation Planning stage, followed by explicit approval to enter Implementation. | The document-contract assertion must be changed only as approved work; it currently hardcodes the prior orchestrator stage. |
| IP-024 | IP-020 through IP-023 and the same approval gates. | Integrated verification must follow the review-gate disposition, implementation, focused behavior tests, and narrow workflow-contract update. |

The additional-field-format question does not block the documented trimmed-required assumption; do not add other rules without confirmation. Explicitly deferred work is listed in §2 and is not represented as an active task or prerequisite.

## 5. Dependency overview

```mermaid
flowchart TD
    IP001[IP-001 Test infrastructure - Done] --> IP002[IP-002 Sample catalog - Done]
    IP001 --> IP003[IP-003 Search and category - Done]
    IP002 --> IP003
    IP001 --> IP004[IP-004 In-memory cart - Done]
    IP002 --> IP004
    IP004 --> IP005[IP-005 Simulation checkout controls - Done]
    IP001 --> IP005
    IP005 --> IP006[IP-006 Transient checkout - Done]
    IP004 --> IP007[IP-007 Empty-cart abort - Done]
    IP001 --> IP008[IP-008 Payment-control regression tests - Done]
    IP005 --> IP008
    IP002 --> IP009[IP-009 Narrow behavior tests - Done]
    IP003 --> IP009
    IP004 --> IP009
    IP005 --> IP009
    IP006 --> IP009
    IP007 --> IP009
    IP008 --> IP009
    IP001 --> IP010[IP-010 Test-server containment - Done]
    IP005 --> IP019[IP-019 Trimmed-required validation - Done]
    IP006 --> IP019
    IP009 --> IP018[IP-018 Active-scope verification - Done]
    IP010 --> IP018
    IP019 --> IP018
    IP020[IP-020 Design Review evidence gate - Blocked]
    IP002 --> IP021[IP-021 Safe DOM rendering - Blocked]
    IP004 --> IP021
    IP020 --> IP021
    IP001 --> IP022[IP-022 Safe-rendering regression tests - Blocked]
    IP021 --> IP022
    IP001 --> IP023[IP-023 Orchestrator contract assertion - Blocked]
    IP018 --> IP024[IP-024 Reverification - Blocked]
    IP020 --> IP024
    IP021 --> IP024
    IP022 --> IP024
    IP023 --> IP024
```

The graph contains only current-scope tasks. Deferred items have no dependency edges into current implementation or verification.

## 6. Suggested execution phases and exit criteria

### Phase 1 — Human approval of Implementation Planning

**Exit criteria:** The human explicitly approves this plan. IP-020's approval-evidence discrepancy receives an authoritative disposition; this plan does not edit or promote `design-review.md`.

### Phase 2 — Implementation-stage authorization and safe rendering

IP-021–IP-023 remain blocked. IP-021 and IP-022 may start only after IP-020 is resolved, Implementation Planning is approved, and the separate Implementation-stage approval is received. IP-023 also requires the applicable stage approvals.

**Exit criteria:** Catalog/cart values are rendered safely; focused regression tests demonstrate text-only handling; no additional scope or data boundary is introduced.

### Phase 3 — Reverify active scope

IP-024 remains blocked until IP-020–IP-023 are complete.

**Exit criteria:** Active-scope unit, Chromium, and quality checks have actual recorded outcomes in `verification.md`, with deferred scope excluded from claims.

### Deferred future work

Items in §2 require a separately authorized future scope and do not gate the current plan's implementation or verification.
