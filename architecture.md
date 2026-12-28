---
title: "Online Product Browsing and Seamless Checkout - High-Level Architecture"
status: Approved by requester for implementation baseline; deployment and viewport decisions remain open
source: requirements.md
last_updated: 2026-12-28
---

# Online Product Browsing and Seamless Checkout

## Summary

Recommend a small, static, browser-only application for the scope in [requirements.md](./requirements.md). Product data is a static sample catalog, search/filter and cart behavior run in the browser, and cart state persists in browser Local Storage. Checkout is a simulation only; no payment processor, application backend, or server-side data store is required by the confirmed requirements.

The current application in [index.html](./index.html) is a single HTML page with inline JavaScript, an in-memory product array, Local Storage cart persistence, Tailwind CSS and Font Awesome loaded from CDNs, and product images loaded from an external image host. The existing browser tests use Playwright under [shopease-tests/](./shopease-tests/). The current external scripts execute with access to the page DOM, including the checkout form; this conflicts with the requirement to keep the mock token private. The reviewed target retains static deployment while removing unnecessary third-party runtime access and separating UI, domain behavior, and browser persistence into testable modules.

## Source requirements and scope

Primary source: DEV-1 requirements in [requirements.md](./requirements.md), including requester clarifications.

In scope:

- Static sample catalog, product search, and category filtering.
- Client-side cart operations, item-subtotal calculation, and Local Storage persistence.
- Responsive desktop product browsing and simulated checkout.
- Clearly labeled mock checkout token that is neither stored nor transmitted; real payment-card credentials are not solicited or accepted.

Out of scope:

- Real payment processing or a payment provider.
- A catalog API, application server, or server-side database.
- Tax, shipping, and discount calculation.

## Architecture principles

1. Keep the runtime static and client-side until a confirmed requirement needs a server.
2. Keep product catalog, cart state, persistence, and UI responsibilities separate.
3. Keep the cart state authoritative in memory during the session; Local Storage is its reload-persistence adapter.
4. Keep simulated payment input transient and isolated from cart persistence.
5. Prefer the current browser-based stack and existing Playwright coverage over adding an unnecessary framework or backend.
6. Avoid third-party runtime scripts and remote assets on the checkout page; keep the loaded application and product assets same-origin unless a reviewed requirement explicitly needs otherwise.
7. Support desktop form factors only, targeting current stable Chromium and WCAG 2.2 AA; exact viewport dimensions remain open.

## System context and component architecture

```mermaid
flowchart LR
    Shopper[Shopper]
    Hosting[Static web hosting]

    subgraph Browser[User browser]
        UI[Responsive UI]
        Catalog[Static sample catalog]
        Discovery[Search and category filtering]
        Cart[Cart state and calculations]
        Storage[Local Storage adapter]
        Checkout[Checkout form and validation]
        Simulation[Mock checkout result]

        Catalog --> Discovery
        Discovery --> UI
        UI --> Cart
        Cart <--> Storage
        UI --> Checkout
        Checkout --> Simulation
        Simulation --> Cart
    end

    Shopper <--> UI
    Hosting --> Browser
```

The runtime has no application API boundary. Static hosting serves the built application assets; after loading, catalog discovery, cart changes, and checkout simulation execute locally in the browser. The browser's Local Storage is the only persistence mechanism in the confirmed scope.

## Component responsibilities

| Component | Responsibilities | Main requirements |
|---|---|---|
| Static hosting and app shell | Serve HTML, CSS, JavaScript, fonts/icons and bundled assets over HTTPS. Provide the responsive page shell. | FR-001, NFR-001 |
| Catalog repository | Expose the static sample products with stable IDs, names, categories, prices, and same-origin image references. No catalog API fetch is needed. | FR-001 |
| Product discovery | Apply case-insensitive partial matching and the selected category together; return the visible product list as the user types or changes category. | FR-002, FR-003 |
| Catalog and cart UI | Render product cards, category controls, search, cart badge, cart drawer, empty states, and checkout modal. Keep layout responsive and use semantic controls. | FR-001–FR-006, NFR-001 |
| Cart state/actions | Own the in-memory cart; add a unit, adjust quantity, remove zero-quantity items, calculate total units and item subtotals, and notify the UI of changes. | FR-004–FR-007 |
| Cart persistence adapter | Load and save cart data through browser Local Storage. Validate loaded data before restoring it. On read/write failure, abort the affected cart action and show an error; never write checkout/mock-token data. | FR-008, AC-009 |
| Checkout form | Collect required name/address and a clearly labeled mock checkout token; validate required fields and clear transient input after use. Never solicit or accept real payment-card credentials. | FR-009, FR-010 |
| Mock checkout service | Simulate successful submission without calling a payment provider or sending the mock token. Return a success result to the UI. | FR-010, FR-011, NFR-003 |
| Browser end-to-end tests | Verify catalog discovery, cart behavior, Local Storage reload/error behavior, desktop layouts, WCAG 2.2 AA interactions, and simulated checkout using portable Playwright tests on current stable Chromium. | AC-001–AC-010 |

### Suggested source organization

Keep the first iteration framework-free and split responsibilities into browser-native JavaScript modules:

```text
index.html
src/
  app.js
  data/
    products.js
  catalog/
    productDiscovery.js
  cart/
    cartStore.js
    cartPersistence.js
  checkout/
    checkoutValidation.js
    mockCheckout.js
  ui/
    catalogView.js
    cartView.js
    checkoutView.js
  app.css
```

This is a proposed organization, not a description of files that currently exist. Keep view code responsible for rendering and events; put filtering, cart calculations, and checkout rules in plain functions/modules that can be tested independently. The current repository has no application build manifest or TypeScript toolchain, so adding Vite/TypeScript is not part of the baseline recommendation. Reconsider a bundler or TypeScript only if a concrete asset, deployment, or maintainability need is confirmed.

## Technology recommendations

| Area | Recommendation | Rationale and tradeoff |
|---|---|---|
| Browser UI | Semantic HTML, CSS, and native JavaScript modules; retain the current framework-free approach. | Fits a small static catalog/cart flow and avoids introducing a framework or build toolchain without a confirmed need. If the UI grows materially, revisit a framework separately. |
| Build and local development | Static files and native ES modules for the initial target; add a bundler only if required. | Matches the current repository, which has no application build pipeline. Keeps deployment backend-free and avoids adding tooling before its value is established. |
| Styling and assets | Bundle/pin CSS and icon assets locally; store product images with the application or serve them from the same controlled origin. | Avoids third-party JavaScript DOM access, external asset availability/privacy dependencies, and conflicts with a restrictive Content Security Policy. Exact desktop viewport dimensions remain open; target accessibility is WCAG 2.2 AA. |
| Catalog data | Version-controlled static JavaScript data module and same-origin image paths. | Directly matches the confirmed static sample catalog and avoids an unnecessary API. |
| Cart persistence | Browser Local Storage behind a small persistence adapter. | Directly matches FR-008. It is browser/profile-local and does not synchronize across devices. |
| Checkout | Local required-field validation plus an in-process mock checkout function using a clearly labeled non-payment token. | Meets the simulated checkout scope without payment infrastructure. Never solicit or process real card details. |
| End-to-end testing | Continue Playwright on current stable Chromium, with a portable local static server and relative base URL. | Reuses the existing test dependency, matches the confirmed browser target, and runs without a machine-specific file URL. |

### Data representation

- `Product`: stable ID, display name, category, same-origin image reference, and price.
- `CartItem`: product ID and positive integer quantity; product details should be resolved from the catalog rather than trusted from persisted user-editable data.
- `Cart`: collection of cart items. Total units are the sum of quantities. Item subtotal is the sum of each catalog price multiplied by its quantity.
- Use the confirmed USD/en-US formatting. Represent monetary values in integer minor units and verify subtotal arithmetic; do not infer currency from sample UI content.

## Data flow

```mermaid
sequenceDiagram
    actor User
    participant UI as Browser UI
    participant Catalog as Static Catalog
    participant Discovery as Discovery Module
    participant Cart as Cart Store
    participant Local as Local Storage
    participant Form as Checkout Form
    participant Mock as Mock Checkout

    UI->>Local: Read saved cart on startup
    Local-->>Cart: Stored cart JSON or empty
    Cart->>Cart: Validate and normalize cart data
    UI->>Catalog: Load sample products
    User->>UI: Type query / select category
    UI->>Discovery: Query + category
    Discovery->>Catalog: Filter products
    Catalog-->>UI: Matching product list
    User->>UI: Add, change quantity, or remove item
    UI->>Cart: Dispatch cart action
    Cart->>Cart: Recalculate units and item subtotal
    Cart->>Local: Persist cart JSON
    Cart-->>UI: Updated cart view model
    User->>Form: Enter required checkout fields
    Form->>Form: Validate required fields
    Form->>Mock: Submit transient mock token
    Mock-->>Form: Simulated success
    Form->>Form: Clear transient input
    Form->>Cart: Clear cart after success
    Cart->>Local: Persist empty cart
    Form-->>UI: Show confirmation and close modal
```

### Flow and state rules

1. On startup, load static catalog data and attempt to restore the cart from Local Storage.
2. Search and category filters are applied together in memory; filtering occurs immediately as input changes. No remote search request is made.
3. Each cart action updates the in-memory store, then updates the badge, drawer, and subtotal and writes the cart representation to Local Storage.
4. Checkout validates the three required fields. The mock checkout returns a simulated success; only then is the cart cleared and the success state shown.
5. Use the confirmed mock token rather than card-like data. Do not solicit or accept real payment-card credentials. Do not add the mock token to cart state, browser storage, logs, analytics, URLs, or network requests; clear transient input after submit and when the checkout flow is dismissed.

## Security, privacy, and failure handling

- The checkout is a demonstration only. Do not call a payment API or solicit/accept real payment credentials. Label the field as a mock checkout token, not a card field.
- Keep the mock token out of Local Storage and cart state; do not log it or send it to any server. Clear it from the form on completion or dismissal.
- Serve the static application over HTTPS in deployed environments.
- Remove runtime third-party scripts from the checkout page. The current Tailwind CDN script can execute code with page-level access and read checkout form fields; integrity metadata alone does not remove that access. Bundle reviewed CSS and icons locally.
- Keep product images same-origin/local by default. If a third-party image host is later approved, document that external request and its privacy and availability implications.
- Add and test a restrictive Content Security Policy for the static host (at minimum, limit scripts, connections, forms, and images to approved origins; disallow objects and framing). The exact policy must match the final asset strategy and avoid inline script exceptions.
- Treat product data and persisted cart values as untrusted at render time. Build DOM using safe text APIs or properly escaped templates; never interpolate untrusted strings into executable HTML.
- Treat Local Storage as untrusted input: parse defensively, validate IDs against the catalog and require positive integer quantities before restoring the cart.
- Store only a versioned, minimal cart representation (product IDs and positive integer quantities), not copied product fields. On Local Storage read/write failure, abort the affected cart action and show a clear error; never show persistence as successful when the write failed. Invalid saved data is treated as a read failure and is not silently overwritten.
- There is no user account, server-side cart, or cross-device synchronization in this architecture.
- Because browser Local Storage is readable by same-origin scripts and accessible to the local browser profile, it is appropriate only for this non-sensitive demo cart; it must never be used for payment data.

## Deployment and runtime

Publish the HTML, native JavaScript modules, local CSS, icons, and product images to a chosen static host (for example, GitHub Pages or another static web host). The browser downloads the assets and runs the application locally. No backend deployment, database, secrets, or payment credentials are required for the proposed scope. The deployment host and its CSP-header configuration are not yet selected.

## Verification gates before production

- Replace all third-party executable scripts and externally hosted product images with reviewed same-origin assets; verify the deployed page's network requests and Content Security Policy.
- Verify the mock checkout token is not present in Local Storage, session storage, URLs, logs, analytics, or any request body. Never use real or valid payment credentials for a demo.
- Add automated checks for Local Storage corruption/access/quota failures and for safe restoration of only known product IDs and positive integer quantities; verify failed operations abort and show an error.
- Verify the desktop experience on current stable Chromium and test WCAG 2.2 AA, including keyboard/focus behavior for category controls, cart drawer, and checkout modal. Confirm exact desktop viewport dimensions before sign-off.
- Use the confirmed USD/en-US formatting and verify subtotal arithmetic using integer minor units.
- Confirm the static host, build approach, and execution of Playwright tests in the intended environment.
- Confirm Playwright setup runs in the intended CI environment as well as local development.

## Requirements traceability

| Requirement area | Architecture elements |
|---|---|
| FR-001–FR-003: catalog and discovery | Static Catalog, Product Discovery, responsive Catalog UI |
| FR-004–FR-007: cart actions, badge, and total | Cart UI, Cart State/Actions |
| FR-008 and AC-009: cart persistence and failure handling | Cart Persistence Adapter using browser Local Storage; abort affected action and show error |
| FR-009–FR-011: checkout simulation | Checkout Form, Mock Checkout Service, Cart State/Actions |
| NFR-001: desktop presentation and Chromium | Responsive desktop UI; current stable Chromium target, exact viewport remains open |
| NFR-002: WCAG 2.2 AA | Semantic UI, keyboard/focus behavior, and accessible status feedback |
| NFR-003: mock token privacy | Transient Checkout Form and Mock Checkout Service; no persistence or network path |

## Assumptions, risks, and open decisions

### Assumptions

- The target remains a single-user, static demonstration application.
- Existing Playwright coverage remains the end-to-end test approach.
- The Playwright setup is portable; target-environment integration and application behavior still require verification.
- The current repository's inline JavaScript can be moved into browser-native JavaScript modules without changing the product behavior.

### Open decisions from requirements

- Measurable search response-time target.
- Exact desktop viewport dimensions.
- Detailed keyboard/assistive-technology interaction behavior supporting WCAG 2.2 AA.
- Empty-cart checkout behavior.
- Checkout field-format validation beyond requiredness.
- Which same-origin static host and response-header configuration will enforce HTTPS and the Content Security Policy.

### Architecture decisions required before implementation

The requester approved this architecture as the implementation baseline and confirmed mock-token checkout, USD/en-US price formatting, desktop-only current stable Chromium support, WCAG 2.2 AA, and abort-with-error behavior for Local Storage failures. Exact viewport dimensions and the static host/CSP delivery mechanism remain open; deployment work must wait for those choices. Search performance, empty-cart behavior, and field-format validation remain unresolved as noted above.

## Design review disposition

The review record is in [design-review.md](./design-review.md). The approved implementation baseline uses browser-native JavaScript modules, same-origin assets, defensive versioned cart persistence, a non-payment mock token, and explicit privacy/security verification. Third-party asset migration, deployment security configuration, and exact viewport decisions remain production gates.
