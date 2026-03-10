/**
 * WCAG 2.1 AA — Category 4: Robust
 * Content must be robust enough to be interpreted by a wide variety of user agents,
 * including assistive technologies.
 *
 * Tests covered:
 *   4.1.2 Name, Role, Value (Level A)
 *   4.1.3 Status Messages (Level AA)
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
// 4.1.2 Name, Role, Value — Full axe-core scan
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`4.1.2 Name Role Value - axe-core full accessibility scan — ${name}`, async ({ page }) => {
    // WCAG Criterion: 4.1.2 Name, Role, Value (Level A)
    // Testing: All interactive UI components have accessible names, roles, and
    //          values/states that can be programmatically determined by assistive technologies
    // Pass Criteria: Zero axe-core violations related to name/role/value rules
    // Fail Criteria: Any element lacks a required accessible name, misuses ARIA roles,
    //                or has inaccessible state information

    await gotoAndWait(page, path);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const violations = accessibilityScanResults.violations;

    if (violations.length > 0) {
      const errorReport = violations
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
        `WCAG 4.1.2 VIOLATIONS FOUND on ${name} page (${violations.length} rule(s) violated):\n\n${errorReport}`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// 4.1.2 Name, Role, Value — Interactive elements have accessible names
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`4.1.2 Name Role Value - Interactive elements have accessible names — ${name}`, async ({ page }) => {
    // WCAG Criterion: 4.1.2 Name, Role, Value (Level A)
    // Testing: All buttons, links, and form controls have non-empty accessible names
    //          that can be computed by assistive technologies
    // Pass Criteria: Every sampled interactive element has a non-empty accessible name
    // Fail Criteria: Any interactive element has an empty or missing accessible name

    await gotoAndWait(page, path);

    const interactiveElements = await page.locator('button, a[href], input, select, textarea').all();
    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    for (const [index, el] of interactiveElements.entries()) {
      const tagName: string = await el.evaluate(e => e.tagName.toLowerCase());
      const inputType = tagName === 'input' ? (await el.getAttribute('type') ?? 'text') : null;

      // Skip hidden/submit/image inputs
      if (inputType && ['hidden', 'submit', 'button', 'reset', 'image'].includes(inputType)) {
        continue;
      }

      // Compute accessible name
      const ariaLabel = (await el.getAttribute('aria-label') ?? '').trim();
      const ariaLabelledBy = await el.getAttribute('aria-labelledby');
      const innerText = (await el.innerText().catch(() => '')).trim();
      const title = (await el.getAttribute('title') ?? '').trim();
      const altText = tagName === 'input' ? (await el.getAttribute('alt') ?? '').trim() : '';
      const placeholder = tagName === 'input' ? (await el.getAttribute('placeholder') ?? '').trim() : '';
      const value = tagName === 'input' ? (await el.getAttribute('value') ?? '').trim() : '';

      const accessibleName =
        ariaLabel ||
        ariaLabelledBy ||
        innerText ||
        altText ||
        title ||
        (inputType === 'submit' ? value : '') ||
        placeholder; // placeholder is last resort

      if (!accessibleName) {
        const isVisible = await el.isVisible();
        if (!isVisible) continue; // Skip hidden elements

        const html = await el.evaluate(e => e.outerHTML.slice(0, 150));
        failures.push({
          element: html,
          position: `Element ${index + 1}: <${tagName}${inputType ? ` type="${inputType}"` : ''}>`,
          reason: 'Interactive element has no computable accessible name (no aria-label, aria-labelledby, text content, alt, or title)',
          remediation: [
            `For buttons: add visible text content or aria-label="descriptive action"`,
            `For links: add descriptive link text or aria-label="destination description"`,
            `For inputs: add <label for="id"> or aria-label="field description"`,
          ].join('; '),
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
      throw new Error(`WCAG 4.1.2 VIOLATIONS FOUND (accessible names) on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 4.1.2 Name, Role, Value — ARIA roles are used correctly
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`4.1.2 Name Role Value - ARIA roles are valid and used correctly — ${name}`, async ({ page }) => {
    // WCAG Criterion: 4.1.2 Name, Role, Value (Level A)
    // Testing: ARIA roles assigned to elements are valid WAI-ARIA roles and are used
    //          on appropriate host elements (not conflicting with native semantics)
    // Pass Criteria: No elements have invalid ARIA role values or mismatched host elements
    // Fail Criteria: Any element has an invalid role or a role that conflicts with native HTML

    await gotoAndWait(page, path);

    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    // Valid WAI-ARIA roles (subset of most common)
    const validRoles = new Set([
      'alert', 'alertdialog', 'application', 'article', 'banner', 'button',
      'cell', 'checkbox', 'columnheader', 'combobox', 'complementary',
      'contentinfo', 'definition', 'dialog', 'directory', 'document',
      'feed', 'figure', 'form', 'grid', 'gridcell', 'group', 'heading',
      'img', 'link', 'list', 'listbox', 'listitem', 'log', 'main',
      'marquee', 'math', 'menu', 'menubar', 'menuitem', 'menuitemcheckbox',
      'menuitemradio', 'navigation', 'none', 'note', 'option', 'presentation',
      'progressbar', 'radio', 'radiogroup', 'region', 'row', 'rowgroup',
      'rowheader', 'scrollbar', 'search', 'searchbox', 'separator', 'slider',
      'spinbutton', 'status', 'switch', 'tab', 'table', 'tablist', 'tabpanel',
      'term', 'textbox', 'timer', 'toolbar', 'tooltip', 'tree', 'treegrid',
      'treeitem',
    ]);

    const elementsWithRole = await page.locator('[role]').all();

    for (const [index, el] of elementsWithRole.entries()) {
      const role = (await el.getAttribute('role') ?? '').trim().toLowerCase();
      const tagName: string = await el.evaluate(e => e.tagName.toLowerCase());

      if (!validRoles.has(role)) {
        const html = await el.evaluate(e => e.outerHTML.slice(0, 150));
        failures.push({
          element: html,
          position: `Element ${index + 1}: <${tagName} role="${role}">`,
          reason: `"${role}" is not a valid WAI-ARIA role`,
          remediation: `Replace role="${role}" with a valid WAI-ARIA role. See https://www.w3.org/TR/wai-aria/#role_definitions`,
        });
      }

      // Check for roles that conflict with native semantics
      const conflictingRoles: Record<string, string[]> = {
        'a': ['button'], // <a role="button"> should be <button>
        'button': ['link'], // <button role="link"> should be <a>
      };

      if (conflictingRoles[tagName]?.includes(role)) {
        const html = await el.evaluate(e => e.outerHTML.slice(0, 150));
        failures.push({
          element: html,
          position: `Element ${index + 1}: <${tagName} role="${role}">`,
          reason: `Assigning role="${role}" to a <${tagName}> overrides its native semantics and may cause AT confusion`,
          remediation: role === 'button'
            ? `Replace <${tagName} role="button"> with a <button> element`
            : `Replace <${tagName} role="link"> with an <a href="..."> element`,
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
      throw new Error(`WCAG 4.1.2 VIOLATIONS FOUND (ARIA roles) on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 4.1.3 Status Messages — Dynamic status updates use ARIA live regions
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`4.1.3 Status Messages - Dynamic status updates use ARIA live regions — ${name}`, async ({ page }) => {
    // WCAG Criterion: 4.1.3 Status Messages (Level AA)
    // Testing: Success, error, and status messages that appear without a focus change
    //          are announced to assistive technologies via aria-live or role="status"/"alert"
    // Pass Criteria: Live region containers are present in the DOM; any dynamically injected
    //                status message is inside a live region element
    // Fail Criteria: Status messages are injected into the DOM without a live region wrapper

    await gotoAndWait(page, path);

    const failures: Array<{ element: string; reason: string; remediation: string }> = [];

    // Check for presence of live region containers
    const liveRegions = await page.locator('[aria-live], [role="status"], [role="alert"], [role="log"]').all();

    // If no live regions exist at all, that's only a problem if there are dynamic updates
    // We check for elements that look like notification/toast containers without live regions
    const potentialStatusContainers = await page.locator(
      '[class*="toast"], [class*="notification"], [class*="alert"], [class*="status"], [class*="message"], [class*="error"]',
    ).all();

    for (const [index, container] of potentialStatusContainers.entries()) {
      const ariaLive = await container.getAttribute('aria-live');
      const role = await container.getAttribute('role');
      const isWrappedInLiveRegion: boolean = await container.evaluate((el) => {
        let current: Element | null = el;
        while (current) {
          if (
            current.getAttribute('aria-live') ||
            current.getAttribute('role') === 'status' ||
            current.getAttribute('role') === 'alert' ||
            current.getAttribute('role') === 'log'
          ) {
            return true;
          }
          current = current.parentElement;
        }
        return false;
      });

      if (!ariaLive && !role && !isWrappedInLiveRegion) {
        const html = await container.evaluate(e => e.outerHTML.slice(0, 150));
        const classList: string = await container.evaluate(e => e.className);
        failures.push({
          element: html,
          reason:
            `Element with class "${classList}" appears to be a status/notification container but lacks aria-live attribute or role="status"/"alert"`,
          remediation:
            'Add aria-live="polite" for non-urgent status messages: <div aria-live="polite" role="status">...\n' +
            'Use aria-live="assertive" with role="alert" for urgent error messages.',
        });
      }
    }

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          (f, i) =>
            `❌ FAILURE at ${page.url()} — Potential status container ${i + 1}\n` +
            `   Reason:  ${f.reason}\n` +
            `   Element: ${f.element}\n` +
            `   Fix:     ${f.remediation}`,
        )
        .join('\n\n');
      throw new Error(`WCAG 4.1.3 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// Full axe-core Robust rules scan
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`4.x Full axe-core scan for robust rules — ${name}`, async ({ page }) => {
    // WCAG Criterion: 4.1.x (Robust category — Level A and AA)
    // Testing: Comprehensive automated axe-core scan for all robust-category rules
    // Pass Criteria: Zero critical or serious violations found
    // Fail Criteria: Any violation detected by axe-core in the robust category

    await gotoAndWait(page, path);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    // Filter to robust WCAG criteria (4.x.x)
    const robustViolations = accessibilityScanResults.violations.filter((v) =>
      v.tags.some((tag) => /wcag4\d{2}/.test(tag)),
    );

    if (robustViolations.length > 0) {
      const errorReport = robustViolations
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
        `WCAG ROBUST (4.x.x) VIOLATIONS FOUND on ${name} page (${robustViolations.length} rule(s) violated):\n\n${errorReport}`,
      );
    }
  });
}
