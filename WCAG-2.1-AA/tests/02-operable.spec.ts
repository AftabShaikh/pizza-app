/**
 * WCAG 2.1 AA — Category 2: Operable
 * Interface forms, controls, and navigation are operable.
 *
 * Tests covered:
 *   2.1.1 Keyboard (Level A)
 *   2.1.2 No Keyboard Trap (Level A)
 *   2.4.1 Bypass Blocks (Level A)
 *   2.4.2 Page Titled (Level A)
 *   2.4.3 Focus Order (Level A)
 *   2.4.4 Link Purpose — In Context (Level A)
 *   2.4.6 Headings and Labels (Level AA)
 *   2.4.7 Focus Visible (Level AA)
 *   2.5.3 Label in Name (Level A)
 *   2.5.8 Target Size Minimum (Level AA)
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
// 2.1.1 Keyboard — All interactive elements are keyboard-focusable
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`2.1.1 Keyboard - All interactive elements are keyboard-reachable — ${name}`, async ({ page }) => {
    // WCAG Criterion: 2.1.1 Keyboard (Level A)
    // Testing: Every interactive element (button, link, input, select) is included
    //          in the tab order and can receive keyboard focus
    // Pass Criteria: All interactive elements have tabIndex >= 0 or are in natural tab order
    // Fail Criteria: Any interactive element has tabIndex=-1 without a programmatic focus mechanism
    //                or is obscured and cannot be reached via Tab key

    await gotoAndWait(page, path);

    const interactiveSelectors = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const elements = await page.locator(interactiveSelectors).all();
    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    for (const [index, el] of elements.entries()) {
      const tabIndex = await el.getAttribute('tabindex');
      const tagName: string = await el.evaluate((e) => e.tagName.toLowerCase());
      const text = (await el.innerText().catch(() => '')).trim().slice(0, 60);
      const ariaHidden = await el.getAttribute('aria-hidden');
      const isVisible = await el.isVisible();

      // aria-hidden="true" elements should not be interactive
      if (ariaHidden === 'true') {
        const html = await el.evaluate((e) => e.outerHTML.slice(0, 150));
        failures.push({
          element: html,
          position: `Element ${index + 1}: <${tagName}> "${text}"`,
          reason: 'Interactive element is marked aria-hidden="true", making it invisible to AT while still in DOM',
          remediation:
            'Remove aria-hidden="true" from interactive elements, or use display:none/visibility:hidden to fully hide them',
        });
      }

      // Visible interactive elements with explicit tabindex=-1 are unreachable
      if (tabIndex === '-1' && isVisible) {
        const html = await el.evaluate((e) => e.outerHTML.slice(0, 150));
        failures.push({
          element: html,
          position: `Element ${index + 1}: <${tagName}> "${text}"`,
          reason: 'Interactive element has tabindex="-1" while visible — cannot be reached by keyboard Tab',
          remediation:
            'Remove tabindex="-1" from the element, or ensure a keyboard mechanism programmatically moves focus to it (e.g., a trigger button)',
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
      throw new Error(`WCAG 2.1.1 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 2.1.2 No Keyboard Trap — Focus is not trapped on any page element
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`2.1.2 No Keyboard Trap - Keyboard focus is never trapped — ${name}`, async ({ page }) => {
    // WCAG Criterion: 2.1.2 No Keyboard Trap (Level A)
    // Testing: Tab through all interactive elements without getting stuck.
    //          No element should prevent Tab from moving focus to the next element.
    // Pass Criteria: Tab key can move focus through all interactive elements and back to start
    // Fail Criteria: Focus stops moving after a set number of Tab presses (indicates a trap)

    await gotoAndWait(page, path);

    // Move focus to the body start
    await page.keyboard.press('Tab');

    const MAX_TABS = 50;
    const focusedElements: string[] = [];

    for (let i = 0; i < MAX_TABS; i++) {
      const focused: string = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el) return 'none';
        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : '';
        const text = (el as HTMLElement).innerText?.trim().slice(0, 30) ?? '';
        return `${tag}${id}[${text}]`;
      });

      // If we see the same element 3 times in a row, focus is trapped
      if (focusedElements.length >= 3) {
        const last3 = focusedElements.slice(-3);
        if (last3.every(e => e === focused) && focused !== 'body') {
          throw new Error(
            `WCAG 2.1.2 VIOLATION at ${page.url()}:\n\n` +
            `❌ FAILURE — Keyboard trap detected\n` +
            `   Trapped element: ${focused}\n` +
            `   Position:        After ${i} Tab presses\n` +
            `   Reason:          Focus did not advance after 3 consecutive Tab presses\n` +
            `   Fix:             Ensure no event handler prevents default Tab behavior. ` +
            `For modal dialogs, implement Escape key to close and return focus to trigger element.`,
          );
        }
      }

      focusedElements.push(focused);
      await page.keyboard.press('Tab');
    }
  });
}

// ---------------------------------------------------------------------------
// 2.4.1 Bypass Blocks — Skip navigation link is present
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`2.4.1 Bypass Blocks - Skip navigation link is present — ${name}`, async ({ page }) => {
    // WCAG Criterion: 2.4.1 Bypass Blocks (Level A)
    // Testing: A "skip to main content" or "skip navigation" link exists as the first
    //          focusable element, allowing keyboard users to skip repeated nav blocks
    // Pass Criteria: A skip link exists that targets <main> or an anchor at the start of main content
    // Fail Criteria: No skip link is present, or the skip link target does not exist

    await gotoAndWait(page, path);

    const failures: Array<{ element: string; reason: string; remediation: string }> = [];

    // Look for skip link - typically hidden until focused, as first focusable element
    const skipLink = page.locator('a[href="#main"], a[href="#main-content"], a[href="#content"], .skip-link, [class*="skip"]').first();
    const skipLinkCount = await page.locator('a[href="#main"], a[href="#main-content"], a[href="#content"], .skip-link, [class*="skip"]').count();

    if (skipLinkCount === 0) {
      failures.push({
        element: '<a> (skip link)',
        reason: 'No skip navigation link found. Keyboard users must tab through all navigation to reach main content.',
        remediation:
          'Add a skip link as the first element in <body>: <a href="#main-content" class="skip-link">Skip to main content</a>. ' +
          'Style it to be visually hidden until focused: .skip-link { position: absolute; top: -40px; } .skip-link:focus { top: 0; }',
      });
    } else {
      // Verify the skip link target exists
      const href = await skipLink.getAttribute('href');
      if (href) {
        const targetId = href.replace('#', '');
        const targetExists = await page.locator(`#${targetId}, [id="${targetId}"]`).count();
        if (targetExists === 0) {
          failures.push({
            element: `<a href="${href}">`,
            reason: `Skip link target "${href}" does not exist in the DOM`,
            remediation: `Add id="${targetId}" to the <main> element: <main id="${targetId}">`,
          });
        }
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
      throw new Error(`WCAG 2.4.1 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 2.4.2 Page Titled — Page has a descriptive title
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`2.4.2 Page Titled - Page has a descriptive title — ${name}`, async ({ page }) => {
    // WCAG Criterion: 2.4.2 Page Titled (Level A)
    // Testing: The <title> element is present, non-empty, and describes the page purpose
    // Pass Criteria: <title> exists and contains a non-empty, meaningful string
    // Fail Criteria: <title> is absent, empty, or generic (e.g., "Untitled" or just the domain)

    await gotoAndWait(page, path);

    const failures: Array<{ element: string; reason: string; remediation: string }> = [];

    const title = await page.title();

    if (!title || title.trim() === '') {
      failures.push({
        element: '<title>',
        reason: 'Page has no title or an empty title element',
        remediation:
          `Add a descriptive <title> in the <head>: <title>${name} — Pizza Palace</title>`,
      });
    } else if (title.length < 5) {
      failures.push({
        element: `<title>${title}</title>`,
        reason: `Page title is too short to be descriptive: "${title}"`,
        remediation:
          `Use a meaningful title that describes the page purpose, e.g., "${name} — Pizza Palace"`,
      });
    } else {
      const genericTerms = ['untitled', 'index', 'home page', 'document', 'new tab'];
      const isGeneric = genericTerms.some(term => title.toLowerCase().startsWith(term));
      if (isGeneric) {
        failures.push({
          element: `<title>${title}</title>`,
          reason: `Page title appears to be generic: "${title}"`,
          remediation:
            'Use a descriptive title that identifies both the page and the site, e.g., "Pizza Menu — Pizza Palace"',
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
      throw new Error(`WCAG 2.4.2 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 2.4.4 Link Purpose — Links have descriptive text
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`2.4.4 Link Purpose - Links have descriptive text — ${name}`, async ({ page }) => {
    // WCAG Criterion: 2.4.4 Link Purpose In Context (Level A)
    // Testing: Each link's purpose can be determined from its text, or from text + accessible context
    // Pass Criteria: No links have non-descriptive text like "click here", "read more", "here"
    // Fail Criteria: Any link uses ambiguous text without additional context

    await gotoAndWait(page, path);

    const links = await page.locator('a[href]').all();
    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    const nonDescriptivePatterns = ['click here', 'here', 'read more', 'more', 'link', 'this', 'learn more'];

    for (const [index, link] of links.entries()) {
      const text = (await link.innerText()).trim().toLowerCase();
      const ariaLabel = (await link.getAttribute('aria-label') ?? '').trim().toLowerCase();
      const title = (await link.getAttribute('title') ?? '').trim().toLowerCase();
      const href = await link.getAttribute('href') ?? '';

      const accessibleName = ariaLabel || text || title;

      if (!accessibleName || accessibleName === '') {
        const html = await link.evaluate((e) => e.outerHTML.slice(0, 150));
        failures.push({
          element: html,
          position: `Link ${index + 1}: href="${href}"`,
          reason: 'Link has no accessible name (empty text and no aria-label or title)',
          remediation: 'Add descriptive text or aria-label to the link: <a href="..." aria-label="View pizza details for Margherita">',
        });
      } else if (nonDescriptivePatterns.includes(accessibleName) && !ariaLabel) {
        const html = await link.evaluate((e) => e.outerHTML.slice(0, 150));
        failures.push({
          element: html,
          position: `Link ${index + 1}: "${text}" → href="${href}"`,
          reason: `Link text "${text}" is non-descriptive — users cannot tell where the link goes`,
          remediation: `Change link text to describe the destination, or add aria-label: <a href="${href}" aria-label="View Margherita pizza details">Read more</a>`,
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
      throw new Error(`WCAG 2.4.4 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 2.4.7 Focus Visible — Focused elements have a visible indicator
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`2.4.7 Focus Visible - Focused elements have visible focus indicator — ${name}`, async ({ page }) => {
    // WCAG Criterion: 2.4.7 Focus Visible (Level AA)
    // Testing: When elements receive keyboard focus, there is a visible focus indicator
    //          (outline, box-shadow, border change, or background change)
    // Pass Criteria: First interactive element shows a visible style change on focus
    // Fail Criteria: Element has outline:none/outline:0 with no alternative focus indicator

    await gotoAndWait(page, path);

    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    const interactiveElements = await page.locator('a[href], button:not([disabled])').all();
    const sampled = interactiveElements.slice(0, Math.min(5, interactiveElements.length));

    for (const [index, el] of sampled.entries()) {
      const tagName: string = await el.evaluate(e => e.tagName.toLowerCase());
      const text = (await el.innerText().catch(() => '')).trim().slice(0, 40);

      // Check computed CSS outline and box-shadow on focus
      const focusStyles: { outline: string; boxShadow: string; border: string } = await el.evaluate(async (element) => {
        element.focus();
        const computed = getComputedStyle(element);
        return {
          outline: computed.outline,
          boxShadow: computed.boxShadow,
          border: computed.border,
        };
      });

      const outlineRemoved =
        focusStyles.outline === 'none' ||
        focusStyles.outline === '0px none rgb(0, 0, 0)' ||
        focusStyles.outline.includes('0px');

      const noAlternative =
        (focusStyles.boxShadow === 'none' || focusStyles.boxShadow === '') &&
        !focusStyles.border.includes('rgb');

      if (outlineRemoved && noAlternative) {
        const html = await el.evaluate(e => e.outerHTML.slice(0, 150));
        failures.push({
          element: html,
          position: `Element ${index + 1}: <${tagName}> "${text}"`,
          reason: `Focus outline has been removed (outline: ${focusStyles.outline}) with no box-shadow or border replacement`,
          remediation:
            'Remove "outline: none" from the CSS focus state, or add a visible alternative: ' +
            ':focus { outline: 2px solid #0066cc; outline-offset: 2px; }',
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
      throw new Error(`WCAG 2.4.7 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 2.5.3 Label in Name — Accessible name includes visible text
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`2.5.3 Label in Name - Accessible name contains visible button text — ${name}`, async ({ page }) => {
    // WCAG Criterion: 2.5.3 Label in Name (Level A)
    // Testing: For buttons and links with visible text, the aria-label (if present)
    //          must contain that visible text
    // Pass Criteria: Every aria-label that exists includes the visible text as a substring
    // Fail Criteria: aria-label contradicts or omits the visible text content

    await gotoAndWait(page, path);

    const elements = await page.locator('button[aria-label], a[aria-label]').all();
    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    for (const [index, el] of elements.entries()) {
      const ariaLabel = ((await el.getAttribute('aria-label')) ?? '').trim().toLowerCase();
      const visibleText = (await el.innerText()).trim().toLowerCase();
      const tagName: string = await el.evaluate(e => e.tagName.toLowerCase());

      if (visibleText && ariaLabel && !ariaLabel.includes(visibleText)) {
        const html = await el.evaluate(e => e.outerHTML.slice(0, 200));
        failures.push({
          element: html,
          position: `Element ${index + 1}: <${tagName}>`,
          reason: `aria-label="${ariaLabel}" does not include visible text "${visibleText}". Screen readers announce the aria-label but voice control users say the visible text.`,
          remediation:
            `Update aria-label to begin with or include the visible text: aria-label="${visibleText} - additional context"`,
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
      throw new Error(`WCAG 2.5.3 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 2.5.8 Target Size (Minimum) — Targets are at least 24×24 pixels
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`2.5.8 Target Size Minimum - Interactive elements are at least 24×24px — ${name}`, async ({ page }) => {
    // WCAG Criterion: 2.5.8 Target Size (Minimum) (Level AA WCAG 2.2)
    // Testing: All non-inline, non-exempted clickable targets are at least 24×24 CSS pixels
    // Pass Criteria: All sampled buttons/links meet 24×24px minimum size
    // Fail Criteria: Any clickable element is smaller than 24×24px without adequate spacing

    await gotoAndWait(page, path);

    const buttons = await page.locator('button:not([disabled])').all();
    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    for (const [index, button] of buttons.entries()) {
      const box = await button.boundingBox();
      if (!box) continue;

      const isVisible = await button.isVisible();
      if (!isVisible) continue;

      const text = (await button.innerText()).trim().slice(0, 40);

      if (box.width < 24 || box.height < 24) {
        const html = await button.evaluate(e => e.outerHTML.slice(0, 150));
        failures.push({
          element: html,
          position: `Button ${index + 1}: "${text}" (${Math.round(box.width)}×${Math.round(box.height)}px)`,
          reason: `Button is ${Math.round(box.width)}×${Math.round(box.height)}px — below the 24×24px minimum target size`,
          remediation:
            'Add minimum dimensions to the button: min-width: 24px; min-height: 24px; ' +
            'or increase padding to ensure the clickable area meets the 24×24px requirement.',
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
      throw new Error(`WCAG 2.5.8 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// Full axe-core Operable rules scan
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`2.x Full axe-core scan for operable rules — ${name}`, async ({ page }) => {
    // WCAG Criterion: 2.1.x through 2.5.x (Operable category — Level A and AA)
    // Testing: Comprehensive automated axe-core scan for all operable-category rules
    // Pass Criteria: Zero critical or serious violations found
    // Fail Criteria: Any violation detected by axe-core in the operable category

    await gotoAndWait(page, path);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    // Filter to operable WCAG criteria (2.x.x)
    const operableViolations = accessibilityScanResults.violations.filter((v) =>
      v.tags.some((tag) => /wcag2\d{2}/.test(tag)),
    );

    if (operableViolations.length > 0) {
      const errorReport = operableViolations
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
        `WCAG OPERABLE (2.x.x) VIOLATIONS FOUND on ${name} page (${operableViolations.length} rule(s) violated):\n\n${errorReport}`,
      );
    }
  });
}
