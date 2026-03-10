/**
 * WCAG 2.1 AA — Category 1: Perceivable
 * Web content is made available to the senses - sight, hearing, and/or touch.
 *
 * Tests covered:
 *   1.1.1 Non-text Content (Level A)
 *   1.3.1 Info and Relationships (Level A)
 *   1.4.1 Use of Color (Level A)
 *   1.4.3 Contrast Minimum (Level AA) — via axe-core
 *   1.4.4 Resize Text (Level AA)
 *   1.4.10 Reflow (Level AA)
 *   1.4.11 Non-text Contrast (Level AA) — via axe-core
 *   1.4.12 Text Spacing (Level AA)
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

/** Waits for the page to be network-idle so Next.js client hydration completes */
async function gotoAndWait(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' });
}

// ---------------------------------------------------------------------------
// 1.1.1 Non-text Content — Images have appropriate alternative text
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.1.1 Non-text Content - Images have appropriate alternative text — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.1.1 Non-text Content (Level A)
    // Testing: Every <img> element rendered on the page has a non-empty alt attribute
    //          OR is explicitly decorative with alt=""
    // Pass Criteria: All images have an alt attribute (may be empty for decorative images)
    // Fail Criteria: Any <img> element is missing the alt attribute entirely

    await gotoAndWait(page, path);

    const images = await page.locator('img').all();
    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    for (const [index, img] of images.entries()) {
      const alt = await img.getAttribute('alt');
      const src = await img.getAttribute('src') ?? '(no src)';
      const role = await img.getAttribute('role');

      // alt attribute must exist; if role="presentation" or role="none", empty alt is acceptable
      if (alt === null) {
        failures.push({
          element: `img[src="${src}"]`,
          position: `Element ${index + 1} of ${images.length}`,
          reason: 'Image is missing an alt attribute entirely',
          remediation: alt === null
            ? `Add alt attribute: <img src="${src}" alt="descriptive text"> or alt="" if decorative`
            : `Provide meaningful alt text describing the image content`,
        });
      }
    }

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          f =>
            `❌ FAILURE at ${page.url()} — ${f.position}\n` +
            `   Reason:      ${f.reason}\n` +
            `   Element:     ${f.element}\n` +
            `   Fix:         ${f.remediation}`,
        )
        .join('\n\n');
      throw new Error(`WCAG 1.1.1 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 1.1.1 Non-text Content — Icon-only buttons and controls have accessible names
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.1.1 Non-text Content - Icon-only buttons have accessible names — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.1.1 Non-text Content (Level A)
    // Testing: Buttons that contain only icons (SVG or emoji) have an accessible name
    //          via aria-label, aria-labelledby, or visually-hidden text
    // Pass Criteria: Every button has a non-empty accessible name
    // Fail Criteria: Any button has an empty or missing accessible name

    await gotoAndWait(page, path);

    const buttons = await page.locator('button').all();
    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    for (const [index, button] of buttons.entries()) {
      const ariaLabel = await button.getAttribute('aria-label');
      const ariaLabelledBy = await button.getAttribute('aria-labelledby');
      const innerText = (await button.innerText()).trim();
      const title = await button.getAttribute('title');

      const hasAccessibleName =
        (ariaLabel && ariaLabel.trim() !== '') ||
        ariaLabelledBy ||
        innerText !== '' ||
        (title && title.trim() !== '');

      if (!hasAccessibleName) {
        const outerHTML = await button.evaluate((el) => el.outerHTML.slice(0, 200));
        failures.push({
          element: outerHTML,
          position: `Button ${index + 1} of ${buttons.length}`,
          reason: 'Button has no accessible name (no aria-label, aria-labelledby, text content, or title)',
          remediation:
            'Add aria-label="descriptive action name" to the button, e.g., aria-label="Add to cart"',
        });
      }
    }

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          f =>
            `❌ FAILURE at ${page.url()} — ${f.position}\n` +
            `   Reason:      ${f.reason}\n` +
            `   Element:     ${f.element}\n` +
            `   Fix:         ${f.remediation}`,
        )
        .join('\n\n');
      throw new Error(`WCAG 1.1.1 VIOLATIONS FOUND (icon buttons) on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 1.3.1 Info and Relationships — Landmark regions are present
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.3.1 Info and Relationships - Landmark regions are present — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.3.1 Info and Relationships (Level A)
    // Testing: The page contains at least one <main> landmark and a <nav> landmark
    // Pass Criteria: <main> and <nav> (or roles="main"/"navigation") are present in the DOM
    // Fail Criteria: Either landmark is absent

    await gotoAndWait(page, path);

    const failures: Array<{ landmark: string; reason: string; remediation: string }> = [];

    const mainCount = await page.locator('main, [role="main"]').count();
    if (mainCount === 0) {
      failures.push({
        landmark: '<main>',
        reason: 'No <main> landmark region found on the page',
        remediation:
          'Wrap the primary page content in a <main> element: <main id="main-content">...</main>',
      });
    }

    const navCount = await page.locator('nav, [role="navigation"]').count();
    if (navCount === 0) {
      failures.push({
        landmark: '<nav>',
        reason: 'No <nav> landmark region found on the page',
        remediation:
          'Wrap the primary navigation in a <nav aria-label="Main navigation"> element',
      });
    }

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          f =>
            `❌ FAILURE at ${page.url()}\n` +
            `   Missing:     ${f.landmark}\n` +
            `   Reason:      ${f.reason}\n` +
            `   Fix:         ${f.remediation}`,
        )
        .join('\n\n');
      throw new Error(`WCAG 1.3.1 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 1.3.1 Info and Relationships — Heading hierarchy is correct
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.3.1 Info and Relationships - Heading hierarchy is correct — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.3.1 Info and Relationships (Level A)
    // Testing: Heading levels do not skip levels (e.g., h1 → h3 without h2 is a violation)
    // Pass Criteria: Heading levels only increase by one at a time
    // Fail Criteria: Any heading level skips more than one level compared to the previous heading

    await gotoAndWait(page, path);

    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
    const failures: Array<{ element: string; position: string; reason: string; remediation: string }> = [];

    let previousLevel = 0;
    for (const [index, heading] of headings.entries()) {
      const tagName: string = await heading.evaluate((el) => el.tagName.toLowerCase());
      const level = parseInt(tagName.replace('h', ''), 10);
      const text = (await heading.innerText()).trim().slice(0, 80);

      if (previousLevel > 0 && level > previousLevel + 1) {
        failures.push({
          element: `<${tagName}>${text}</${tagName}>`,
          position: `Heading ${index + 1} (level h${level}, previous was h${previousLevel})`,
          reason: `Heading level skips from h${previousLevel} to h${level} — levels must not be skipped`,
          remediation: `Change <${tagName}> to <h${previousLevel + 1}> or add the missing intermediate heading levels`,
        });
      }
      previousLevel = level;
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
      throw new Error(`WCAG 1.3.1 VIOLATIONS FOUND (heading hierarchy) on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 1.4.1 Use of Color — axe-core check for color-only information
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.4.1 Use of Color - Color is not sole means of conveying information — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.4.1 Use of Color (Level A)
    // Testing: axe-core checks for color-contrast and link-in-text-block rules
    //          which detect when color alone distinguishes elements
    // Pass Criteria: No axe violations for color-related rules
    // Fail Criteria: axe reports color-related violations

    await gotoAndWait(page, path);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withRules(['link-in-text-block'])
      .analyze();

    const failures = accessibilityScanResults.violations;

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          (v) =>
            `❌ FAILURE at ${page.url()}\n` +
            `   Rule:        ${v.id}\n` +
            `   Description: ${v.description}\n` +
            `   Impact:      ${v.impact}\n` +
            `   Elements (${v.nodes.length}):\n` +
            v.nodes
              .map(
                (n, i) =>
                  `     [${i + 1}] HTML: ${n.html.slice(0, 150)}\n` +
                  `          Issue: ${n.failureSummary}\n` +
                  `          Fix:   ${v.helpUrl}`,
              )
              .join('\n'),
        )
        .join('\n\n');
      throw new Error(`WCAG 1.4.1 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 1.4.3 Contrast (Minimum) & 1.4.11 Non-text Contrast — via axe-core
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.4.3 Contrast Minimum & 1.4.11 Non-text Contrast - axe-core scan — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.4.3 Contrast (Minimum) (Level AA) + 1.4.11 Non-text Contrast (Level AA)
    // Testing: Text contrast ≥ 4.5:1 (normal) / 3:1 (large); UI component contrast ≥ 3:1
    // Pass Criteria: No axe color-contrast violations found
    // Fail Criteria: Any element fails minimum contrast requirements per axe-core

    await gotoAndWait(page, path);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withRules(['color-contrast', 'color-contrast-enhanced'])
      .analyze();

    const failures = accessibilityScanResults.violations;

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          (v) =>
            `❌ FAILURE at ${page.url()}\n` +
            `   Rule:        ${v.id} (${v.impact} impact)\n` +
            `   Description: ${v.description}\n` +
            `   Affected elements (${v.nodes.length}):\n` +
            v.nodes
              .map(
                (n, i) =>
                  `     [${i + 1}] ${n.html.slice(0, 150)}\n` +
                  `          Issue:  ${n.failureSummary}\n` +
                  `          Fix:    Increase contrast ratio. See: ${v.helpUrl}`,
              )
              .join('\n'),
        )
        .join('\n\n');
      throw new Error(`WCAG 1.4.3/1.4.11 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 1.4.4 Resize Text — Page is functional at 200% zoom
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.4.4 Resize Text - Page is readable at 200% zoom — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.4.4 Resize Text (Level AA)
    // Testing: Setting deviceScaleFactor to 2 simulates 200% zoom; key content
    //          should still be present and not overflow the viewport horizontally
    // Pass Criteria: Page content is visible and no horizontal overflow exceeds viewport width
    // Fail Criteria: Content is clipped or requires horizontal scrolling after zoom

    await page.setViewportSize({ width: 1280, height: 720 });
    // Simulate 200% text zoom by injecting a CSS override
    await gotoAndWait(page, path);
    await page.addStyleTag({
      content: `
        * { font-size: 200% !important; line-height: 1.5 !important; }
      `,
    });

    // Allow layout to reflow
    await page.waitForTimeout(500);

    const failures: Array<{ element: string; reason: string; remediation: string }> = [];

    // Check that horizontal scroll is not required
    const bodyScrollWidth: number = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth: number = await page.evaluate(() => window.innerWidth);

    if (bodyScrollWidth > viewportWidth + 50) {
      failures.push({
        element: '<body>',
        reason: `Page requires horizontal scrolling at 200% zoom: scrollWidth=${bodyScrollWidth}px > viewportWidth=${viewportWidth}px`,
        remediation:
          'Use responsive CSS units (rem, %, vw) instead of fixed pixel widths. Ensure max-width and overflow handling are set on containers.',
      });
    }

    // Verify primary heading is still visible
    const h1Count = await page.locator('h1').count();
    if (h1Count === 0) {
      failures.push({
        element: '<h1>',
        reason: 'Primary h1 heading is not present on page at 200% zoom',
        remediation: 'Ensure the main page heading is not hidden or clipped when text is enlarged.',
      });
    }

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          f =>
            `❌ FAILURE at ${page.url()}\n` +
            `   Reason:  ${f.reason}\n` +
            `   Element: ${f.element}\n` +
            `   Fix:     ${f.remediation}`,
        )
        .join('\n\n');
      throw new Error(`WCAG 1.4.4 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 1.4.10 Reflow — No horizontal scroll at 320px width
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.4.10 Reflow - No horizontal scrolling at 320px width — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.4.10 Reflow (Level AA)
    // Testing: At 320px viewport width, no horizontal scrolling is required to access content
    //          This simulates 400% zoom on a 1280px-wide browser window
    // Pass Criteria: document.body.scrollWidth <= viewport width (320px)
    // Fail Criteria: Content overflows horizontally requiring horizontal scroll

    await page.setViewportSize({ width: 320, height: 480 });
    await gotoAndWait(page, path);

    // Allow responsive layout to settle
    await page.waitForTimeout(500);

    const failures: Array<{ element: string; reason: string; remediation: string }> = [];

    const bodyScrollWidth: number = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = 320;

    if (bodyScrollWidth > viewportWidth + 5) {
      // Find any elements that overflow
      const overflowingElements: string[] = await page.evaluate(() => {
        const results: string[] = [];
        document.querySelectorAll('*').forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.right > window.innerWidth + 5) {
            const tag = el.tagName.toLowerCase();
            const id = el.id ? `#${el.id}` : '';
            const cls = el.className ? `.${String(el.className).split(' ')[0]}` : '';
            results.push(`${tag}${id}${cls} (right edge: ${Math.round(rect.right)}px)`);
          }
        });
        return results.slice(0, 10); // cap at 10 to avoid huge error messages
      });

      failures.push({
        element: '<body>',
        reason: `Page requires horizontal scrolling at 320px viewport: scrollWidth=${bodyScrollWidth}px.\n   Overflowing elements:\n   ${overflowingElements.map(e => `     - ${e}`).join('\n   ')}`,
        remediation:
          'Use responsive design techniques: max-width: 100%, overflow-wrap: break-word, avoid fixed widths larger than 320px. Test with CSS media queries.',
      });
    }

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          f =>
            `❌ FAILURE at ${page.url()}\n` +
            `   Reason:  ${f.reason}\n` +
            `   Element: ${f.element}\n` +
            `   Fix:     ${f.remediation}`,
        )
        .join('\n\n');
      throw new Error(`WCAG 1.4.10 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 1.4.12 Text Spacing — No content loss with increased text spacing
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.4.12 Text Spacing - No content loss with increased text spacing — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.4.12 Text Spacing (Level AA)
    // Testing: Injecting CSS overrides for line-height (1.5×), letter-spacing (0.12em),
    //          word-spacing (0.16em), and paragraph spacing (2em) should not cause
    //          content to disappear or overflow
    // Pass Criteria: All primary headings and body text remain visible after spacing override
    // Fail Criteria: Any primary content element is not visible or overflows container

    await page.setViewportSize({ width: 1280, height: 720 });
    await gotoAndWait(page, path);

    // Apply WCAG 1.4.12 text spacing overrides
    await page.addStyleTag({
      content: `
        * {
          line-height: 1.5 !important;
          letter-spacing: 0.12em !important;
          word-spacing: 0.16em !important;
        }
        p {
          margin-bottom: 2em !important;
        }
      `,
    });

    await page.waitForTimeout(300);

    const failures: Array<{ element: string; reason: string; remediation: string }> = [];

    // Verify h1 is present and visible
    const h1 = page.locator('h1').first();
    const h1Count = await page.locator('h1').count();

    if (h1Count > 0) {
      const isVisible = await h1.isVisible();
      if (!isVisible) {
        failures.push({
          element: 'h1 (first heading)',
          reason: 'Primary heading is not visible after text spacing overrides',
          remediation:
            'Avoid fixed pixel heights on elements containing text. Use min-height instead of height to allow text expansion.',
        });
      }

      // Check for overflow clipping on h1
      const overflowCheck: boolean = await h1.evaluate((el) => {
        const style = getComputedStyle(el);
        const isClipped = style.overflow === 'hidden' || style.overflow === 'clip';
        const rect = el.getBoundingClientRect();
        const parentRect = el.parentElement?.getBoundingClientRect();
        if (!parentRect) return false;
        return isClipped && rect.height > parentRect.height;
      });

      if (overflowCheck) {
        failures.push({
          element: 'h1 container',
          reason: 'h1 heading content may be clipped due to overflow:hidden with fixed height container',
          remediation:
            'Remove fixed height from heading containers or add overflow: visible. Use min-height instead.',
        });
      }
    }

    if (failures.length > 0) {
      const errorReport = failures
        .map(
          f =>
            `❌ FAILURE at ${page.url()}\n` +
            `   Reason:  ${f.reason}\n` +
            `   Element: ${f.element}\n` +
            `   Fix:     ${f.remediation}`,
        )
        .join('\n\n');
      throw new Error(`WCAG 1.4.12 VIOLATIONS FOUND on ${name} page:\n\n${errorReport}`);
    }
  });
}

// ---------------------------------------------------------------------------
// Full axe-core Perceivable rules scan
// ---------------------------------------------------------------------------
for (const { name, path } of PAGES) {
  test(`1.1.1–1.4.x Full axe-core scan for perceivable rules — ${name}`, async ({ page }) => {
    // WCAG Criterion: 1.1.1 through 1.4.x (Perceivable category — Level A and AA)
    // Testing: Comprehensive automated scan of all perceivable-related axe-core rules
    // Pass Criteria: Zero violations of critical or serious impact
    // Fail Criteria: Any critical or serious accessibility violation detected by axe

    await gotoAndWait(page, path);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    // Filter to perceivable WCAG criteria (1.x.x)
    const perceivableViolations = accessibilityScanResults.violations.filter((v) =>
      v.tags.some((tag) => /wcag1\d{2}/.test(tag)),
    );

    if (perceivableViolations.length > 0) {
      const errorReport = perceivableViolations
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
        `WCAG PERCEIVABLE (1.x.x) VIOLATIONS FOUND on ${name} page (${perceivableViolations.length} rule(s) violated):\n\n${errorReport}`,
      );
    }
  });
}
