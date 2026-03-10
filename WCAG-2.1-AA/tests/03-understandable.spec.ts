/**
 * WCAG 2.1 AA — Category 3: Understandable
 * Information and the operation of user interface must be understandable.
 *
 * Tests covered:
 *   3.1.1 Language of Page (Level A)
 *   3.2.3 Consistent Navigation (Level AA)
 *   3.2.4 Consistent Identification (Level AA)
 *   3.3.2 Labels or Instructions (Level A)
 */

import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const PAGES = [
  { name: 'Home', path: '/' },
  { name: 'Cart', path: '/cart' },
];

async function gotoAndWait(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' });
}

// ---------------------------------------------------------------------------
// 3.1.1 Language of Page — <html> has a valid lang attribute
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`3.1.1 Language of Page - HTML element has a valid lang attribute — ${name}`, async ({ page }) => {
    // WCAG Criterion: 3.1.1 Language of Page (Level A)
    // Testing: The <html> element has a lang attribute identifying the primary page language
    // Pass Criteria: <html lang="xx"> exists with a valid 2-letter or BCP 47 language code
    // Fail Criteria: lang attribute is absent, empty, or uses an invalid language code

    await gotoAndWait(page, path);

    const failures: Array<{ element: string; reason: string; remediation: string }> = [];

    const langValue: string | null = await page.evaluate(() =>
      document.documentElement.getAttribute('lang'),
    );

    if (!langValue || langValue.trim() === '') {
      failures.push({
        element: '<html>',
        reason: 'The <html> element is missing the lang attribute or it is empty',
        remediation: 'Add a valid lang attribute to <html>: <html lang="en"> for English content',
      });
    } else {
      // Basic validation: lang should match BCP 47 pattern (2-letter code or xx-XX)
      const bcp47Pattern = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/;
      if (!bcp47Pattern.test(langValue)) {
        failures.push({
          element: `<html lang="${langValue}">`,
          reason: `lang attribute value "${langValue}" does not appear to be a valid BCP 47 language tag`,
          remediation:
            'Use a valid BCP 47 language tag, e.g., lang="en" (English), lang="en-US" (US English), lang="fr" (French)',
        });
      }
    }

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          f =>
            `❌ FAILURE at ${page.url()}\n` +
            `   Element: ${f.element}\n` +
            `   Reason:  ${f.reason}\n` +
            `   Fix:     ${f.remediation}`,
        )
        .join('\n\n');
      throw new Error(`WCAG 3.1.1 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 3.2.3 Consistent Navigation — Nav items appear in same order across pages
// ---------------------------------------------------------------------------
test('3.2.3 Consistent Navigation - Nav links appear in same order across pages', async ({ page }) => {
  // WCAG Criterion: 3.2.3 Consistent Navigation (Level AA)
  // Testing: Navigation links that appear on both Home and Cart pages are in the same order
  // Pass Criteria: Navigation link text order is identical across all pages
  // Fail Criteria: Navigation link order differs between pages

  await gotoAndWait(page, '/');
  const homeNavLinks: string[] = await page.locator('nav a').evaluateAll(
    (links) => links.map(link => (link as HTMLAnchorElement).innerText.trim()).filter(t => t !== ''),
  );

  await gotoAndWait(page, '/cart');
  const cartNavLinks: string[] = await page.locator('nav a').evaluateAll(
    (links) => links.map(link => (link as HTMLAnchorElement).innerText.trim()).filter(t => t !== ''),
  );

  // Find links that appear on both pages and check order
  const commonLinks = homeNavLinks.filter(link => cartNavLinks.includes(link));

  if (commonLinks.length === 0) {
    // No common links to compare — pass (navigation may be minimal)
    return;
  }

  const homeOrder = homeNavLinks.filter(link => commonLinks.includes(link));
  const cartOrder = cartNavLinks.filter(link => commonLinks.includes(link));

  const failures: Array<{ reason: string; remediation: string }> = [];

  for (let i = 0; i < homeOrder.length; i++) {
    if (homeOrder[i] !== cartOrder[i]) {
      failures.push({
        reason:
          `Navigation link order differs:\n` +
          `   Home order: [${homeOrder.join(', ')}]\n` +
          `   Cart order: [${cartOrder.join(', ')}]`,
        remediation:
          'Ensure the Navbar component renders navigation links in the same order on every page. ' +
          'Avoid conditionally reordering navigation items based on current page.',
      });
      break;
    }
  }

  if (failures.length > 0) {
    const errorReport = failures
      .map(
        f =>
          `❌ FAILURE — Navigation order inconsistency between pages\n` +
          `   Reason:  ${f.reason}\n` +
          `   Fix:     ${f.remediation}`,
      )
      .join('\n\n');
    throw new Error(`WCAG 3.2.3 VIOLATIONS FOUND:\n\n${errorReport}`);
  }
});

// ---------------------------------------------------------------------------
// 3.2.4 Consistent Identification — Same-function elements use consistent labels
// ---------------------------------------------------------------------------
test('3.2.4 Consistent Identification - Same-function elements use consistent labels across pages', async ({ page }) => {
  // WCAG Criterion: 3.2.4 Consistent Identification (Level AA)
  // Testing: Elements with the same function on multiple pages (e.g. the Cart icon/link)
  //          have the same accessible name on each page
  // Pass Criteria: Cart link/button has the same accessible name on Home and Cart pages
  // Fail Criteria: The same functional element has different labels on different pages

  const failures: Array<{ element: string; reason: string; remediation: string }> = [];

  // Check cart link/button accessible name consistency
  await gotoAndWait(page, '/');
  const homeCartLinks = await page.locator('a[href="/cart"], button[aria-label*="cart" i], a[aria-label*="cart" i]').evaluateAll(
    (els) => els.map(el => ({
      text: (el as HTMLElement).innerText.trim(),
      ariaLabel: el.getAttribute('aria-label') ?? '',
      title: el.getAttribute('title') ?? '',
    })),
  );

  await gotoAndWait(page, '/cart');
  const cartPageCartLinks = await page.locator('a[href="/cart"], button[aria-label*="cart" i], a[aria-label*="cart" i]').evaluateAll(
    (els) => els.map(el => ({
      text: (el as HTMLElement).innerText.trim(),
      ariaLabel: el.getAttribute('aria-label') ?? '',
      title: el.getAttribute('title') ?? '',
    })),
  );

  if (homeCartLinks.length > 0 && cartPageCartLinks.length > 0) {
    const homeLabel = homeCartLinks[0].ariaLabel || homeCartLinks[0].text || homeCartLinks[0].title;
    const cartLabel = cartPageCartLinks[0].ariaLabel || cartPageCartLinks[0].text || cartPageCartLinks[0].title;

    if (homeLabel && cartLabel && homeLabel.toLowerCase() !== cartLabel.toLowerCase()) {
      failures.push({
        element: 'Cart link/button',
        reason:
          `Cart element has different accessible names across pages:\n` +
          `   Home page: "${homeLabel}"\n` +
          `   Cart page: "${cartLabel}"`,
        remediation:
          'Ensure the cart navigation element uses the same aria-label or text on all pages. ' +
          'Use a shared Navbar component with consistent labelling.',
      });
    }
  }

  if (failures.length > 0) {
    const errorReport = failures
      .map(
        f =>
          `❌ FAILURE — ${f.element}\n` +
          `   Reason:  ${f.reason}\n` +
          `   Fix:     ${f.remediation}`,
      )
      .join('\n\n');
    throw new Error(`WCAG 3.2.4 VIOLATIONS FOUND:\n\n${errorReport}`);
  }
});

// ---------------------------------------------------------------------------
// 3.3.2 Labels or Instructions — Form inputs have descriptive labels
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`3.3.2 Labels or Instructions - All form inputs have descriptive labels — ${name}`, async ({ page }) => {
    // WCAG Criterion: 3.3.2 Labels or Instructions (Level A)
    // Testing: Every <input>, <select>, and <textarea> has an associated <label>,
    //          aria-label, or aria-labelledby providing descriptive identification
    // Pass Criteria: Every form control has a non-empty accessible name
    // Fail Criteria: Any form control lacks an associated label or accessible name

    await gotoAndWait(page, path);

    const inputs = await page.locator('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea').all();
    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    for (const [index, input] of inputs.entries()) {
      const id = await input.getAttribute('id');
      const tagName: string = await input.evaluate(e => e.tagName.toLowerCase());
      const inputType = await input.getAttribute('type') ?? 'text';
      const ariaLabel = await input.getAttribute('aria-label');
      const ariaLabelledBy = await input.getAttribute('aria-labelledby');
      const placeholder = await input.getAttribute('placeholder');
      const title = await input.getAttribute('title');

      // Check for associated <label> element
      let hasLabel = false;
      if (id) {
        const labelCount = await page.locator(`label[for="${id}"]`).count();
        hasLabel = labelCount > 0;
      }

      // Check for wrapping label
      const isWrappedInLabel: boolean = await input.evaluate((el) => {
        return !!el.closest('label');
      });

      const hasAccessibleName =
        hasLabel ||
        isWrappedInLabel ||
        (ariaLabel && ariaLabel.trim() !== '') ||
        ariaLabelledBy;

      if (!hasAccessibleName) {
        const html = await input.evaluate(e => e.outerHTML.slice(0, 150));
        const suggestion = id
          ? `Add <label for="${id}">Descriptive label</label> before the input`
          : `Add id to the input and a corresponding <label for="inputId">, or add aria-label="descriptive name"`;

        failures.push({
          element: html,
          position: `Input ${index + 1}: <${tagName} type="${inputType}">`,
          reason:
            `Form input has no associated label, aria-label, or aria-labelledby.` +
            (placeholder ? ` Note: placeholder="${placeholder}" is not a substitute for a label.` : ''),
          remediation: suggestion,
        });
      }
    }

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          f =>
            `❌ FAILURE at ${page.url()} — ${f.position}\n` +
            `   Reason:  ${f.reason}\n` +
            `   Element: ${f.element}\n` +
            `   Fix:     ${f.remediation}`,
        )
        .join('\n\n');
      throw new Error(`WCAG 3.3.2 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// Full axe-core Understandable rules scan
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`3.x Full axe-core scan for understandable rules — ${name}`, async ({ page }) => {
    // WCAG Criterion: 3.1.x through 3.3.x (Understandable category — Level A and AA)
    // Testing: Comprehensive automated axe-core scan for all understandable-category rules
    // Pass Criteria: Zero critical or serious violations found
    // Fail Criteria: Any violation detected by axe-core in the understandable category

    await gotoAndWait(page, path);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    // Filter to understandable WCAG criteria (3.x.x)
    const understandableViolations = accessibilityScanResults.violations.filter((v) =>
      v.tags.some((tag) => /wcag3\d{2}/.test(tag)),
    );

    if (understandableViolations.length > 0) {
      const errorReport = understandableViolations
        .map(
          (v) =>
            `❌ FAILURE at ${page.url()}\n` +
            `   Rule ID:     ${v.id}\n` +
            `   WCAG Tags:   ${v.tags.filter(t => t.startsWith('wcag')).join(', ')}\n` +
            `   Description: ${v.description}\n` +
            `   Impact:      ${v.impact}\n` +
            `   Affected elements (${v.nodes.length}):\n` +
            v.nodes
              .map(
                (n, i) =>
                  `     [${i + 1}] HTML:  ${n.html.slice(0, 200)}\n` +
                  `          Issue: ${n.failureSummary}\n` +
                  `          Help:  ${v.helpUrl}`,
              )
              .join('\n'),
        )
        .join('\n\n');
      throw new Error(
        `WCAG UNDERSTANDABLE (3.x.x) VIOLATIONS FOUND on ${name} page (${understandableViolations.length} rule(s) violated):\n\n${errorReport}`,
      );
    }
  });
}
