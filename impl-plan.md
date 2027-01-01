---
title: "Implementation Plan - DEV-1 narrowed scope"
status: "IP-019 implementation and IP-018 active-scope verification complete"
source:
  - requirements.md
  - architecture.md
  - design-review.md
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

The requirements and revised architecture are approved for this delivery. The user approved the architecture on 2027-01-01, approved the Design Review, and approved this plan before implementation began. See `requirements.md`, `architecture.md`, and `design-review.md`.

The revised architecture is approved (not merely proposed) for the documented current scope. Its source commit is `7b1173ca32bfea7ceab6140bb846dadad936d91d`; the approved Design Review is `85cf97a6aa0cefca18bc0222ad28f86a31a55ee`.

The existing implementation already contains the catalog, search/filter, in-memory cart, transient simulation checkout, and empty-cart guard. The earlier verification results predate the current scope update. Current IP-018 results are recorded in [verification.md](./verification.md).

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

`Done` records existing in-scope implementation and the prior narrow verification evidence in `verification.md`; it does not claim that the current scope has been freshly reverified. `Ready` tasks may start after explicit approval of this plan. No active task depends on a deferred item.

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
| IP-009 | P1 | Maintain focused unit and browser coverage for active catalog, filtering, cart, transient checkout, and empty-cart behavior. | IP-002, IP-003, IP-004, IP-005, IP-006, IP-007, IP-008 | Done | Prior `verification.md` records 13/13 unit/document-contract and 15/15 Chromium tests. Results predate the current scope update; IP-018 requires a new run. |
| IP-010 | P1 | Keep the local test server limited to public application files and exclude repository metadata. | IP-001 | Done | Prior Chromium verification reports repository-metadata and unsupported-path checks passing. |
| IP-019 | P1 | Enforce trimmed-required validation for Full Name and Address in simulated checkout, without adding other format rules. | IP-005, IP-006 | Done | `node --test tests/unit/app-logic.test.js` passed 5/5; checkout-focused Playwright tests passed 8/8, including separate whitespace-only Full Name and Address cases. Invalid submission retains the modal/cart and shows native validity failure. Trace: DR-008, requirements assumption, architecture §§5 and 8. |
| IP-018 | P1 | Re-run narrow integrated verification for the active scope after IP-019 and review. | IP-009, IP-010, IP-019 | Done | `npm.cmd run test:unit` passed 10/10 active logic/document-contract checks; `npm.cmd run test:e2e -- --reporter=line` passed 17/17 Chromium tests; `npm.cmd run test:quality` passed 2/2. Full deferred-scope reconciliation, CI, compatibility/accessibility, performance, persistence, and production-delivery are not claimed. |

## 4. Blocked tasks

There are **no blocked in-scope implementation tasks**. The question about any additional field-format rules does not block the documented trimmed-required assumption; do not add such rules without confirmation.

Explicitly deferred work is listed in §2 for traceability and is not represented as a blocked task or prerequisite.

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
```

The graph contains only current-scope tasks. Deferred items have no dependency edges into current implementation or verification.

## 6. Suggested execution phases and exit criteria

### Phase 1 — Complete the remaining active behavior

IP-019 is complete after the user approved this plan.

**Exit criteria met:** focused unit and checkout browser tests reject whitespace-only Full Name and Address; invalid submission retains the modal/cart; the existing valid checkout browser test passes; no additional validation or checkbox rule was introduced.

### Phase 2 — Reverify active scope

IP-018 was completed after the Review stage.

**Exit criteria met:** active logic/document-contract checks, Chromium integration tests, and report-quality checks pass; `verification.md` records the commands, counts, and limits claims to the tested scope.

### Deferred future work

Items in §2 require a separately authorized future scope and do not gate the current plan's implementation or verification.
