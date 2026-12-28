---
title: "Design Review - Online Product Browsing and Seamless Checkout"
status: "Review complete - requester decisions recorded; production gates open"
source:
  - architecture.md
  - requirements.md
  - index.html
  - shopease-tests/package.json
  - shopease-tests/tests/ecommerce.spec.js
last_updated: 2026-12-28
---

# Design Review: Online Product Browsing and Seamless Checkout

## Review scope and evidence

This review evaluates the proposed design in [architecture.md](./architecture.md) against [requirements.md](./requirements.md) and the current application/test evidence in [index.html](./index.html), [package.json](./shopease-tests/package.json), and [ecommerce.spec.js](./shopease-tests/tests/ecommerce.spec.js).

The architecture baseline and several product decisions have since been confirmed by the requester. The portable Playwright setup was implemented and its existing five Chromium tests passed. No catalog, cart, checkout, or deployment production features were implemented as part of that test-infrastructure change.

## Executive assessment

**Verdict: The baseline is approved for staged implementation; production security and deployment gates remain open.**

The browser-only/static architecture is proportionate to the demonstration scope, and it excludes a backend and real payment processing. The requester resolved the checkout-input, storage-failure, currency, browser, and accessibility decisions. The current page still loads third-party executable JavaScript and external product images; a static host and CSP delivery approach and exact desktop viewport dimensions remain unresolved.

The architecture was updated to address security boundaries, reduce unneeded tooling, and make unresolved decisions explicit. Reviewer recommendations are not treated as requester-approved product decisions.

## Findings

### DR-001 — High: Third-party scripts can access checkout input

- **Evidence:** `index.html` loads Tailwind from `https://cdn.tailwindcss.com` as executable JavaScript while the checkout form includes a card-details input. The architecture says card-like data must not be transmitted.
- **Risk:** A third-party script executes in the page context and can inspect the DOM or form values. The current design therefore cannot assure that entered card-like data remains untransmitted.
- **Recommendation:** Remove third-party executable scripts from the checkout page; bundle reviewed CSS/icons locally, use a restrictive tested Content Security Policy, and verify outbound requests. Do not rely on script integrity metadata alone to prevent DOM access.
- **Disposition:** Addressed in the proposed architecture; requires implementation and deployment verification.

### DR-002 — High: The checkout field may solicit real card credentials

- **Evidence:** At review time, requirements called for a required “Card Details” field, and the current UI placeholder looked like a card number despite the simulated-checkout constraint.
- **Risk:** Users may enter real payment data despite the demo-only intent. A client-only warning cannot make an actual payment-card collection flow safe or useful.
- **Recommendation:** Use a clearly non-payment mock token/confirmation value and do not solicit or validate a real or valid payment-card number.
- **Disposition:** Resolved by requester. Requirements specify a clearly labeled non-payment mock token (example `45456`) and prohibit soliciting or accepting real payment-card credentials. Implementation must preserve this boundary.

### DR-003 — Medium: External product images create undocumented network dependencies

- **Evidence:** The current catalog in `index.html` references images from Unsplash. The architecture describes the app as having no application API and recommends local assets, but did not make the external image requests and their privacy/availability effects a firm boundary.
- **Risk:** Browser requests disclose normal connection metadata to a third party, depend on external availability, and broaden the required CSP and deployment behavior.
- **Recommendation:** Use local/same-origin sample images by default. If externally hosted images are intentionally retained, document the approved origin and the network/privacy tradeoff.
- **Disposition:** Addressed in the proposed architecture; asset migration is not implemented.

### DR-004 — Medium: Proposed TypeScript/Vite stack is not supported by current project setup

- **Evidence:** The architecture proposed TypeScript modules and Vite, while the current application is plain HTML with inline JavaScript. The test package only declares Playwright and has no application build scripts or TypeScript/Vite dependencies.
- **Risk:** Introducing an unrequested toolchain expands implementation and deployment work without an identified requirement.
- **Recommendation:** Use browser-native JavaScript modules and static assets as the baseline. Add a bundler or TypeScript only if a concrete maintainability, packaging, or deployment need is confirmed.
- **Disposition:** Addressed in the proposed architecture; revisit if project needs change.

### DR-005 — Medium: Local Storage trust, versioning, and failure behavior are incomplete

- **Evidence:** At review time, FR-008 required reload persistence, while unavailable/full/invalid Local Storage behavior and a minimal versioned representation were not defined.
- **Risk:** Corrupt or tampered storage can break startup or produce incorrect cart totals; unavailable/quota-exceeded storage can make persistence appear successful when it failed. Future schema changes can invalidate saved carts.
- **Recommendation:** Persist a versioned minimal representation (product IDs and positive integer quantities), rehydrate product fields from the trusted catalog, validate and normalize on load, and implement the confirmed abort-and-error behavior for read/write failures.
- **Disposition:** User-facing behavior resolved by requester: abort the affected cart action and show an error when a Local Storage read or write fails. The architecture specifies validation and versioned minimal data; implementation and tests remain required.

### DR-006 — Medium: Currency and money arithmetic are unresolved

- **Evidence:** The original requirements left currency, locale, and formatting open; current UI formats dollar amounts and the source catalog uses floating-point prices.
- **Risk:** Formatting could imply an unapproved currency and floating-point arithmetic can produce rounding errors.
- **Recommendation:** Confirm currency/locale before production formatting and represent prices in integer minor units with explicit conversion/rounding rules.
- **Disposition:** Resolved by requester: USD/en-US. Integer-minor-unit representation and arithmetic verification remain implementation requirements.

### DR-007 — Medium: Responsive and accessibility requirements are not yet verifiable

- **Evidence:** The requester changed scope to desktop-only, selected current stable Chromium, and set WCAG 2.2 AA. Exact desktop viewport dimensions and detailed keyboard/focus behavior remain unspecified. The cart drawer and checkout modal still need implementation-level accessibility verification.
- **Risk:** The precise layout test target is not reproducible until viewport dimensions are confirmed, and WCAG conformance has not been demonstrated.
- **Recommendation:** Confirm desktop viewport dimensions and test keyboard access, focus management, modal/drawer dismissal, labels, and status announcements.
- **Disposition:** Browser and conformance target resolved; exact viewport and verification remain open.

### DR-008 — Medium: Existing end-to-end coverage does not verify architecture-critical constraints

- **Evidence:** Existing Playwright tests cover search, a simple cart add, and successful checkout in Chromium. They do not verify Local Storage reload or failure behavior, filtering combinations, payment-data leakage, external requests, or keyboard/focus behavior.
- **Risk:** The architecture's most important privacy, persistence, and responsive promises could regress without detection.
- **Recommendation:** Add focused tests for the agreed error behavior, known-product cart rehydration, and keyboard flows. For checkout, assert the test input never appears in storage, URLs, request bodies, or logs; intercept and review outbound requests/CSP behavior.
- **Disposition:** The architecture retains these verification gates. The Playwright suite currently covers the baseline happy paths only; storage failures, privacy/network constraints, and accessibility remain to be tested.

### DR-009 — Medium: Browser test paths are machine-specific

- **Evidence:** `shopease-tests/playwright.config.js` and `shopease-tests/tests/ecommerce.spec.js` use a hardcoded Windows `file:///` URL tied to one user's workspace path; the test package has no npm scripts.
- **Risk:** Tests may not run consistently on another developer machine or CI, making the proposed Playwright verification difficult to reproduce.
- **Recommendation:** Serve the app from a local test web server, use a portable relative `baseURL`, and define documented package scripts for the supported test commands.
- **Disposition:** Resolved for the existing suite. Playwright now uses a local static server, relative base URL, npm scripts, and headless Chromium. Verification: `npm.cmd test -- --reporter=line` passed all five tests. Continued integration/CI verification remains appropriate.

## Confirmed decisions

These are already confirmed in the requirements document by the requester:

1. Product data is a static sample catalog; a backend/API catalog is out of scope.
2. The cart persists across reloads using browser Local Storage.
3. Checkout is simulated; no real payment is processed.
4. Checkout uses a clearly labeled non-payment mock token; real payment-card credentials are neither solicited nor accepted, and the token is not stored or transmitted.
5. The cart badge counts total units; the displayed total includes item subtotals only, without tax, shipping, or discounts.
6. Scope is desktop-only, targeting current stable Chromium and WCAG 2.2 AA; exact viewport dimensions remain unspecified.
7. Local Storage read/write failure aborts the affected cart action and displays an error.
8. Price formatting uses USD/en-US.

## Remaining review recommendations and implementation gates

- Keep all executable code and product assets same-origin; remove third-party runtime scripts from the checkout page and configure/test a restrictive Content Security Policy.
- Use browser-native JavaScript modules as the initial implementation architecture; do not add Vite/TypeScript without a concrete need.
- Persist only a versioned cart of product IDs and quantities; validate stored values and implement the confirmed persistence-failure behavior.
- Use same-origin sample images, apply USD/en-US formatting, and cover privacy, Local Storage, and WCAG behavior with automated checks.

Owner decisions listed above are confirmed. Remaining technical controls are implementation/deployment gates, not pending product decisions.

## Open decisions and production gates

1. Remove third-party executable scripts and externally hosted product images; verify approved network origins.
2. Select the static host and establish/test the CSP and security-header configuration.
3. Confirm exact desktop viewport dimensions.
4. Implement and verify the agreed mock-token privacy, Local Storage error behavior, USD/en-US arithmetic, and WCAG 2.2 AA.

## Architecture changes made

- Changed the baseline from TypeScript/Vite to native JavaScript modules to match the current project and avoid introducing tooling prematurely.
- Made third-party script removal, same-origin product assets, and Content Security Policy explicit architectural recommendations.
- Recorded the requester-approved non-payment mock-token behavior and no-card-solicitation guardrail in requirements and architecture.
- Specified a versioned minimal cart representation, defensive rehydration, explicit storage failures, and integer-minor-unit money handling.
- Added pre-production verification gates for payment-data exposure, persistence, keyboard/accessibility behavior, and deployment.

The requester approved the architecture baseline, but the listed implementation and deployment gates are not yet closed or independently security-tested.
