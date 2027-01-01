---
title: "DEV-1 Online Product Browsing and Simulated Checkout"
status: Approved
source: requirements.md
last_updated: 2027-01-01
---

# DEV-1: Revised Architecture

## 1. Summary and status

This is the approved architecture for the DEV-1 requirements scope update. The target remains a small, browser-only static application: a responsive product catalog, interactive search and category filtering, an in-memory cart, a numeric total, and a locally simulated checkout form.

**Architecture status:** Approved for the DEV-1 orchestration run. Human approval was recorded on 2027-01-01 in `archestrator.md`. This approval defines the architecture baseline for Design Review; it does not authorize implementation planning, implementation, or production deployment.

The current target has no application server, database, account system, payment provider, or network checkout API. Checkout fields and the simulation-only checkbox are transient. Cart state is in memory for the page session and is not stored in Local Storage.

## 2. Source requirements and current-state observations

**Source:** [requirements.md](./requirements.md), approved on 2027-01-01. Confirmed scope is catalog/search/categories, in-memory cart behavior, numeric totals without currency or tax policy, simulated checkout with Full Name, Address, and a simple transient checkbox, and empty-cart checkout abort.

### Current repository observations

- `index.html` is a single static page with inline CSS and JavaScript.
- The repository contains six static sample products with embedded image data and a responsive CSS grid.
- Search and category filtering run in the browser. Search matching is case-insensitive in the current implementation.
- The cart is currently JavaScript state in memory; no Local Storage code is present.
- The drawer, quantity controls, removal control, numeric total, checkout modal, transient checkbox, and local success alert exist in the current page.
- `shopease-tests/package.json` declares Playwright and Node test tooling. The test files provide narrow implementation context only and are not additional product requirements.
- There is no repository build manifest or application backend at the root. The static page can be served directly for the existing browser test setup.

These observations describe the repository, not implemented approval of requirements or additional behavior.

## 3. Scope and architecture principles

### In scope

- Responsive catalog grid with image, title, category, and price.
- Search and All/Electronics/Apparel/Home filtering as the controls change.
- In-memory cart: add, drawer opening, quantity change, removal, and dynamic numeric total.
- Checkout modal only for a non-empty cart.
- Full Name, Address, and a simple transient simulation checkbox; no real payment fields.
- Local simulated success: success confirmation, clear in-memory cart, close modal.
- Empty-cart abort: no submission and no success.

### Principles

1. Use the smallest browser-only static architecture.
2. Keep catalog, discovery, cart, and checkout responsibilities logically separate even if the initial implementation remains a single static page.
3. Keep cart state in memory only. Do not introduce persistence.
4. Keep checkout identity and checkbox values transient and never persist or transmit them.
5. Do not add currency, tax, shipping, discount, catalog, deployment, or browser-target behavior absent confirmed requirements.

## 4. Context and component diagrams

### System context

```mermaid
flowchart LR
    Shopper[Shopper]
    Host[Static asset server]
    subgraph Browser[Shopper browser]
        App[Proposed ShopEase browser application]
    end
    Shopper -->|Search, category, cart, checkout interactions| App
    Host -->|HTML, CSS, JavaScript, assets| App
```

The static asset server delivers files only. Catalog discovery, cart state, checkout validation, and simulated success execute in the browser.

### Proposed component structure

```mermaid
flowchart TB
    subgraph Browser[Browser application]
        Catalog[Catalog data]
        Discovery[Search and category discovery]
        UI[Catalog and cart UI]
        Cart[In-memory cart state]
        Total[Numeric total calculator]
        Checkout[Checkout form and validation]
        Simulation[Local checkout simulation]
    end
    Catalog --> Discovery
    Discovery --> UI
    UI --> Cart
    Cart --> Total
    Total --> UI
    UI --> Checkout
    Checkout --> Simulation
    Simulation -->|Success| Cart
    Simulation -->|Abort| UI
```

All elements in this diagram are proposed target components, not claims of current framework boundaries.

### Primary data flow

```mermaid
sequenceDiagram
    actor Shopper
    participant UI as Catalog and cart UI
    participant Discovery as Search and category discovery
    participant Cart as In-memory cart
    participant Checkout as Checkout form
    participant Simulation as Local checkout simulation

    Shopper->>UI: Enter search text or choose category
    UI->>Discovery: Apply search and selected category
    Discovery-->>UI: Filtered products
    Shopper->>UI: Add product
    UI->>Cart: Add item or increment quantity
    Cart-->>UI: Updated lines and count
    Cart->>Cart: Calculate numeric total
    Cart-->>UI: Updated total
    Shopper->>UI: Change quantity or remove item
    UI->>Cart: Apply cart action
    Cart-->>UI: Updated cart and total
    Shopper->>UI: Proceed to checkout
    UI->>UI: Abort if cart is empty
    UI->>Checkout: Open modal if cart is non-empty
    Shopper->>Checkout: Enter Full Name and Address
    Checkout->>Checkout: Validate active form values
    Checkout->>Simulation: Submit transient values
    Simulation-->>Checkout: Valid local simulated result
    Checkout->>Cart: Clear in-memory cart
    Checkout-->>UI: Show success and close modal
```

## 5. Component responsibilities

| Component | Responsibility | Requirement mapping |
|---|---|---|
| Catalog data | Own the static sample product records: identifier, title, category, numeric price, and image reference. The production catalog source is deferred. | FR-001 |
| Search and category discovery | Combine search text with All, Electronics, Apparel, or Home to return matching products as controls change. Matching presentation details remain ordinary implementation choices. | FR-002, FR-003, NFR-002 |
| Catalog and cart UI | Render the responsive grid and controls, open the cart drawer after Add, show cart lines, quantities, remove controls, total, modal, and success/error presentation. | FR-001, FR-004, FR-005, FR-006, FR-008, FR-011, FR-012, NFR-001 |
| In-memory cart state | Own the current browser-session cart: product lines and quantities. Add, increment, decrement, remove, clear, and expose whether the cart is empty. | FR-004, FR-005, FR-011, FR-012 |
| Numeric total calculator | Sum item price multiplied by quantity and render a numeric value. It performs no currency, tax, shipping, discount, or locale policy. | FR-006 |
| Checkout form and validation | Display Full Name and Address plus a simple simulation checkbox, with no real payment inputs. Hold values only while the modal is active. Apply trimmed-requiredness to name/address as the documented assumption. | FR-008, FR-009 |
| Local checkout simulation | Abort an empty-cart submission, validate Full Name and Address according to the documented trimmed-required assumption, and report only a local success for valid submission. It makes no payment or network call. | FR-010, FR-011, FR-012 |

## 6. Technology recommendations and tradeoffs

| Area | Recommendation | Rationale and tradeoff |
|---|---|---|
| UI/runtime | Semantic HTML, CSS, and browser-native JavaScript. | Fits the existing static `index.html` and avoids an unrequired framework or build system. A single file is simplest for the small scope but may benefit from future code organization. |
| Catalog data | Continue the repository's static sample catalog for this delivery unless a catalog source is separately confirmed. | Avoids a backend and external API not required by the approved scope. It does not provide authoritative or dynamic inventory. |
| Cart state | Browser memory only. | Directly satisfies in-memory behavior and avoids the explicitly deferred Local Storage contract. Cart state is lost on reload. |
| Checkout | In-browser form validation and local success simulation. | Meets the no-payment and no-network requirements. It is not an order or payment system. |
| Testing | Reuse Playwright and Node tooling in `shopease-tests` for narrow active-scope verification. | Matches the repository. Full CI and the browser matrix are deferred. |
| Static delivery | Serve local static assets from an implementation-selected development server or simple static host. | No backend architecture is needed. Production host, HTTPS, CSP, and security headers remain deferred. |

## 7. Data model, persistence, and external boundaries

### Data owned in memory

- **Product:** stable identifier, title, category, numeric price, image reference.
- **Cart line:** product identifier and quantity. Displayed product details may be resolved from the catalog.
- **Cart total:** derived numeric sum of price times quantity.
- **Checkout form:** Full Name and Address and the simulation checkbox state.

### Persistence and transport

The cart is not persisted and is not written to Local Storage. A page reload clears cart state.

Full Name, Address, and checkbox state remain in browser memory associated with the open checkout form. They are not persisted, transmitted to a server or payment provider, logged, placed in URLs, or retained after the modal flow ends.

There are no application external APIs or payment boundaries in the target. Static asset delivery is the only external boundary; external catalog/API or payment integration is not part of this architecture.

## 8. Security, privacy, and failure handling

- Do not solicit card, bank, account, or other real payment information.
- Do not call a payment provider or authorization service and do not send checkout values to an application server.
- Clear checkout fields and the checkbox when the modal closes or succeeds.
- Use safe DOM rendering for catalog and cart values. The static catalog is a local data source, not an authenticated service.
- Name and Address are transient personal information. Keep them in browser memory only; do not persist, transmit, or log them.
- Empty-cart checkout is handled before modal opening or submission. No success is reported.
- If a submission is invalid by the confirmed required-name/address rule, keep the modal open and do not clear the cart or report success.
- Production hosting, HTTPS, CSP, asset-origin, and security headers are deferred and are not represented as verified controls.

## 9. Deployment and runtime view

The recommended runtime is a static HTML/CSS/JavaScript page loaded in a browser. Development/test serving may use a local static server. There is no backend process, database, secret, or payment SDK.

Production host selection, HTTPS, asset origins, CSP, and security headers are explicitly deferred. Therefore this document makes no production deployment or security-delivery claim.

## 10. Requirements traceability

| Requirement | Architecture home |
|---|---|
| FR-001 | Catalog data plus Catalog and cart UI render the responsive product grid. |
| FR-002–FR-003 | Search and category discovery combines All/Electronics/Apparel/Home with search and updates results. |
| FR-004 | In-memory cart state receives Add actions; Catalog and cart UI opens the drawer. |
| FR-005 | UI exposes quantity and remove controls; cart state applies each change. |
| FR-006 | Numeric total calculator derives the numeric sum and UI renders it. |
| FR-008 | UI opens Checkout form only when the cart is non-empty. |
| FR-009 | Checkout form presents Full Name, Address, and a simple simulation-only checkbox; no real payment fields are requested. |
| FR-010 | Local checkout simulation has no real payment call or success artifact beyond local simulation. |
| FR-011 | Valid submission clears the in-memory cart, shows success, and closes the modal. |
| FR-012 | Empty-cart guard aborts without submission or success. |
| NFR-001 | Catalog and cart UI uses a responsive CSS grid; exact viewport/browser targets are deferred. |
| NFR-002 | Discovery updates the result set as controls change; no measurable latency target is claimed. |
| AC-001 | Catalog data and responsive Catalog and cart UI. |
| AC-002 | Search and category discovery. |
| AC-003 | Add action, in-memory cart state, and drawer UI. |
| AC-004 | Cart quantity/remove controls and numeric total calculator. |
| AC-006 | Non-empty cart guard and checkout modal. |
| AC-007 | Checkout form fields and simulation-only control with no real payment fields. |
| AC-008 | Local checkout simulation success, cart clearing, modal closure, and no real payment. |
| AC-009 | Empty-cart abort with no submission or success. |

## 11. Future scope and explicit exclusions

The following items are not current components, requirements, traceability entries, blockers, or architecture gaps:

- **Local Storage persistence and FR-007/AC-005:** deferred. Future work would require a separately confirmed storage contract for reload restoration, corruption, write/recovery behavior, and the persisted empty-cart outcome.
- **DR-003 / IP-013:** production host, asset-origin selection, HTTPS, CSP, and security-header delivery.
- **DR-004 / IP-017:** full test/document-contract reconciliation and CI execution gate.
- **DR-006 / IP-015:** supported browser/viewport matrix and accessibility conformance/focus/dialog targets.
- **DR-007 / IP-016:** measurable search response-time/performance target.
- **IP-014 catalog source/API decision:** production catalog source remains undecided.
- **IP-014 currency/locale and tax/shipping/discount rules:** no currency or commercial calculation policy is included.
- **IP-014 cart badge unit/semantics:** quantity versus distinct-product badge meaning remains undecided.
- **DR-001 / IP-005 / IP-014 checkbox checked-state rule:** whether the checkbox must be checked is unresolved; its presence and the no-real-payment boundary are not removed.

Out-of-scope real payment authorization, processing, charging, and other unconfirmed features are also excluded and must not be treated as future architecture prerequisites.

## 12. Assumptions, risks, and open decisions

### Assumptions

- The browser-only static page is the smallest suitable runtime for the active scope.
- The existing static sample catalog is acceptable interim architecture data; this does not decide the production catalog source.
- Full Name and Address are required after trimming whitespace, as documented in `requirements.md`. No additional format rules are inferred.

### Open decisions

1. Whether any additional Full Name or Address format/validation rules are required beyond the documented assumption that both are required after trimming whitespace.

### Risks

- A checkout form holding a user's name and address is sensitive even in simulation. The implementation must not add persistence or network transmission.

This architecture is approved for the documented scope as an architecture baseline for Design Review. Deferred decisions remain outside the current target and are not resolved or accepted by this baseline. Implementation planning and implementation require their own subsequent approvals.
