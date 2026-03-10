# WCAG 2.1 AA Testing Plan — Pizza Palace

---

## 1. Executive Summary

**Purpose**: Validate that the Pizza Palace web application meets WCAG 2.1 Level AA accessibility standards, ensuring the application is usable by people with disabilities including those who use screen readers, keyboard navigation, or rely on high-contrast displays.

**Scope**: All publicly accessible pages of the Pizza Palace application:
- Home page (`/`) — pizza menu, category filters, hero section
- Cart page (`/cart`) — cart items, quantity controls, order summary

**Tools Used**:
- **Playwright** (`@playwright/test`) — browser automation and DOM assertions
- **axe-core** (`@axe-core/playwright`) — automated accessibility rule scanning
- **Custom DOM assertions** — structural and semantic HTML checks
- **Colour contrast evaluation** — via computed styles

**Coverage**: WCAG 2.1 Level A and AA criteria (criteria 1.x through 4.x)

---

## 2. Testing Approach

### Automated Testing with Playwright
Playwright drives a real Chromium browser, allowing tests to:
- Inspect the live rendered DOM (after JavaScript execution)
- Query ARIA attributes, roles, and accessible names
- Simulate keyboard navigation and focus events
- Trigger hover/focus states to test dynamic content
- Measure element bounding boxes for size and visibility checks

### axe-core Integration
`@axe-core/playwright` injects the axe-core engine into each page and runs a comprehensive rule set against the DOM, detecting known WCAG violations automatically. Results are de-duplicated and mapped back to WCAG criteria for reporting.

### Manual DOM Assertions
For criteria not covered by axe-core, targeted assertions verify:
- Specific HTML attributes (`lang`, `alt`, `autocomplete`, `aria-label`, etc.)
- Heading hierarchy (h1 → h2 → h3 order)
- Landmark regions (`main`, `nav`, `header`, `footer`)
- Form label associations (`for`/`id` matching or `aria-labelledby`)

### Test Isolation
- Each test navigates to a fresh page state — no shared browser context between tests
- Tests are parallelizable
- No shared mutable state between test files

---

## 3. Detailed Test Plan

### Test File Structure
```
WCAG-2.1-AA/
├── playwright.config.ts
├── checklist.md
├── wcagtesting.md
└── tests/
    ├── 01-perceivable.spec.ts
    ├── 02-operable.spec.ts
    ├── 03-understandable.spec.ts
    └── 04-robust.spec.ts
```

---

### Category 1: Perceivable (`01-perceivable.spec.ts`)

| Test ID | WCAG Criterion | Description | Pages |
|---------|----------------|-------------|-------|
| P-01 | 1.1.1 Non-text Content | All images have non-empty alt text | Home, Cart |
| P-02 | 1.1.1 Non-text Content | All form inputs have accessible names | Home, Cart |
| P-03 | 1.1.1 Non-text Content | Icon-only buttons have accessible names | Home, Cart |
| P-04 | 1.3.1 Info and Relationships | Landmark regions (main, nav, header) are present | Home, Cart |
| P-05 | 1.3.1 Info and Relationships | Heading hierarchy is correct (h1 → h2 → h3) | Home, Cart |
| P-06 | 1.3.1 Info and Relationships | Lists are semantically marked up | Home, Cart |
| P-07 | 1.4.1 Use of Color | Links are distinguishable beyond color alone | Home, Cart |
| P-08 | 1.4.3 Contrast (Minimum) | axe-core automated contrast check | Home, Cart |
| P-09 | 1.4.4 Resize Text | Page is functional at 200% zoom (via viewport) | Home, Cart |
| P-10 | 1.4.10 Reflow | No horizontal scroll at 320px width | Home, Cart |
| P-11 | 1.4.11 Non-text Contrast | axe-core non-text contrast check | Home, Cart |
| P-12 | 1.4.12 Text Spacing | No content loss with increased text spacing | Home, Cart |

**Pass/Fail Summary**:
- **PASS**: All checks complete without violations
- **FAIL**: Any element violates the criterion; failure report includes element selector, page URL, and remediation guidance

---

### Category 2: Operable (`02-operable.spec.ts`)

| Test ID | WCAG Criterion | Description | Pages |
|---------|----------------|-------------|-------|
| O-01 | 2.1.1 Keyboard | All interactive elements are keyboard-reachable | Home, Cart |
| O-02 | 2.1.2 No Keyboard Trap | Keyboard focus is never trapped | Home, Cart |
| O-03 | 2.4.1 Bypass Blocks | Skip navigation link is present | Home, Cart |
| O-04 | 2.4.2 Page Titled | Page `<title>` is descriptive and informative | Home, Cart |
| O-05 | 2.4.3 Focus Order | Tab order follows logical DOM order | Home, Cart |
| O-06 | 2.4.4 Link Purpose | Link text is descriptive (not "click here") | Home, Cart |
| O-07 | 2.4.6 Headings and Labels | Headings and form labels are informative | Home, Cart |
| O-08 | 2.4.7 Focus Visible | Focused elements have visible focus indicator | Home, Cart |
| O-09 | 2.5.3 Label in Name | Accessible name contains visible button/link text | Home, Cart |
| O-10 | 2.5.8 Target Size | Interactive elements are at least 24×24px | Home, Cart |

---

### Category 3: Understandable (`03-understandable.spec.ts`)

| Test ID | WCAG Criterion | Description | Pages |
|---------|----------------|-------------|-------|
| U-01 | 3.1.1 Language of Page | `<html>` has a valid `lang` attribute | Home, Cart |
| U-02 | 3.2.3 Consistent Navigation | Navbar items appear in same order across pages | Home, Cart |
| U-03 | 3.2.4 Consistent Identification | Same-function elements use consistent labels | Home, Cart |
| U-04 | 3.3.2 Labels or Instructions | Form inputs have descriptive labels | Home, Cart |

---

### Category 4: Robust (`04-robust.spec.ts`)

| Test ID | WCAG Criterion | Description | Pages |
|---------|----------------|-------------|-------|
| R-01 | 4.1.2 Name, Role, Value | axe-core full rule scan for ARIA misuse | Home, Cart |
| R-02 | 4.1.2 Name, Role, Value | Interactive elements have accessible names | Home, Cart |
| R-03 | 4.1.3 Status Messages | Dynamic status updates use ARIA live regions | Home, Cart |

---

## 4. Mandatory Test Components

Every test in this suite includes:

1. **WCAG Criterion Reference** — included in the test name (e.g., `1.1.1 Non-text Content`) and as a comment block
2. **Test Description** — comment block states what specific element/functionality is being tested
3. **Pass/Fail Criteria** — comment block defines exact conditions for pass and fail
4. **Failure Reporting** — all failures capture: source URL, element selector/position, failure reason, and actionable remediation suggestion

---

## 5. Playwright Configuration

- **Base URL**: `http://localhost:3000`
- **Browser**: Chromium (primary); Firefox and WebKit also supported
- **Workers**: Parallel execution (up to 4 workers)
- **Timeouts**: 30s per test, 10s for assertions
- **Reporting**: HTML report at `WCAG-2.1-AA/playwright-report/`

---

## 6. Running the Tests

```bash
# Run all WCAG tests
npm run test:a11y

# Run only Perceivable tests
npm run test:a11y:perceivable

# Run with HTML report
npx playwright test --config=WCAG-2.1-AA/playwright.config.ts --reporter=html

# View report
npx playwright show-report WCAG-2.1-AA/playwright-report
```

---

## 7. Remediation Priority

| Level | Priority | Action |
|-------|----------|--------|
| A violations | P0 — Critical | Must fix before release |
| AA violations | P1 — High | Must fix for compliance |
| AAA items | P2 — Enhancement | Recommended improvements |
