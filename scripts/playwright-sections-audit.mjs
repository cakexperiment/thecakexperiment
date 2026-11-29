import { chromium } from 'playwright';

const VIEWPORTS = [
  { name: 'oneplus-nord-360', width: 360, height: 800 },
  { name: 'oneplus-nord-412', width: 412, height: 915 },
];

const PAGES = ['/', '/shop', '/courses', '/gift-hampers', '/about', '/signin'];

async function runTextAudit() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(10000);

  let totalChecks = 0;
  let passed = 0;
  let failed = 0;

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    console.log(`\n=== Viewport: ${vp.name} (${vp.width}x${vp.height}) ===`);

    for (const route of PAGES) {
      await page.goto(`http://127.0.0.1:5173${route}`, { waitUntil: 'load' });
      await page.waitForTimeout(400);

      const issues = await page.evaluate((vw) => {
        const results = [];
        const seen = new Set();

        function addIssue(category, label, detail) {
          const key = `${category}|${label}|${detail}`;
          if (!seen.has(key)) {
            seen.add(key);
            results.push({ category, label, detail });
          }
        }

        function tagFor(el) {
          const cls =
            el.className && typeof el.className === 'string'
              ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
              : '';
          return el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + cls;
        }

        const textEls = Array.from(
          document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, button, label, li')
        );

        for (const el of textEls) {
          const s = window.getComputedStyle(el);
          if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') continue;

          // Skip elements inside intentionally clipped/scrollable carousels/marquees
          let p = el.parentElement;
          let inClipped = false;
          while (p && p !== document.body && p !== document.documentElement) {
            const ps = window.getComputedStyle(p);
            if (ps.overflowX === 'auto' || ps.overflowX === 'scroll' || ps.overflowX === 'hidden' || ps.overflowX === 'clip') {
              inClipped = true;
              break;
            }
            p = p.parentElement;
          }
          if (inClipped) continue;

          const text = (el.innerText || '').replace(/\s+/g, ' ').trim();
          if (!text) continue;

          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;

          const snippet = text.slice(0, 30);

          // 1. Text element extends beyond viewport
          if (r.right > vw + 2 || r.left < -2) {
            addIssue('TEXT_OVERFLOW', `${tagFor(el)} ("${snippet}")`, `exceeds viewport (${Math.round(r.left)}..${Math.round(r.right)}px vs ${vw}px)`);
          }

          // 2. Text clipped inside its own box
          if ((s.overflowX === 'hidden' || s.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 4) {
            addIssue('TEXT_CLIPPED_X', `${tagFor(el)} ("${snippet}")`, `scrollWidth ${el.scrollWidth}px > clientWidth ${el.clientWidth}px`);
          }

          // 3. Unreadable tiny font size (< 10px)
          const fs = parseFloat(s.fontSize);
          if (fs > 0 && fs < 10) {
            addIssue('TINY_FONT', `${tagFor(el)} ("${snippet}")`, `fontSize is ${fs}px (< 10px)`);
          }
        }

        return results;
      }, vp.width);

      totalChecks++;
      if (issues.length === 0) {
        passed++;
        console.log(`  ✓ PASS: ${route} — all text & letters fit cleanly`);
      } else {
        failed++;
        console.log(`  ✗ FAIL: ${route} — ${issues.length} text issue(s):`);
        for (const iss of issues.slice(0, 12)) {
          console.log(`      - [${iss.category}] ${iss.label}: ${iss.detail}`);
        }
        if (issues.length > 12) {
          console.log(`      ... and ${issues.length - 12} more`);
        }
      }
    }
  }

  await browser.close();
  console.log(`\n=== TEXT/LETTER AUDIT SUMMARY: ${passed} passed, ${failed} failed (total route checks: ${totalChecks}) ===`);
  if (failed > 0) process.exit(1);
}

runTextAudit().catch((err) => {
  console.error(err);
  process.exit(1);
});
