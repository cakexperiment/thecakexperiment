import { chromium } from 'playwright';

const VIEWPORTS = [
  { name: 'oneplus-nord-360', width: 360, height: 800 },
  { name: 'oneplus-nord-412', width: 412, height: 915 },
];

const PUBLIC_PAGES = ['/', '/shop', '/courses', '/gift-hampers', '/about', '/signin', '/cart', '/track-order'];
const AUTH_PAGES = [
  '/learn',
  '/my-courses',
  '/my-learning',
  '/profile',
  '/my-purchases',
  '/admin',
  '/admin/courses',
  '/admin/categories',
  '/admin/videos',
  '/admin/users',
  '/admin/orders',
  '/admin/product-orders',
  '/admin/hamper-orders',
  '/admin/payments',
  '/admin/reviews',
  '/admin/settings',
];

async function checkRoute(page, route, vw) {
  await page.goto(`http://127.0.0.1:5173${route}`, { waitUntil: 'load' });
  await page.waitForTimeout(350);

  return page.evaluate((width) => {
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

    const els = Array.from(document.querySelectorAll('section, header, footer, button, a, input, select, table, h1, h2, h3'));
    for (const el of els) {
      const s = window.getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') continue;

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

      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;

      if (r.right > width + 2 || r.left < -2) {
        const label = (el.innerText || el.getAttribute('aria-label') || tagFor(el)).replace(/\s+/g, ' ').trim().slice(0, 28);
        addIssue(el.tagName, `${tagFor(el)} ("${label}")`, `exceeds viewport (${Math.round(r.left)}..${Math.round(r.right)}px vs ${width}px)`);
      }
    }
    return results;
  }, vw);
}

async function runFullAudit() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(10000);

  let passed = 0;
  let failed = 0;

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    console.log(`\n=== Viewport: ${vp.name} (${vp.width}x${vp.height}) ===`);

    for (const route of PUBLIC_PAGES) {
      const issues = await checkRoute(page, route, vp.width);
      if (issues.length === 0) {
        passed++;
        console.log(`  ✓ PASS: ${route}`);
      } else {
        failed++;
        console.log(`  ✗ FAIL: ${route} (${issues.length} issues)`);
        for (const iss of issues.slice(0, 5)) console.log(`      - [${iss.category}] ${iss.label}: ${iss.detail}`);
      }
    }

    // Sign in as admin to test /learn/* and /admin/*
    await page.goto('http://127.0.0.1:5173/signin', { waitUntil: 'load' });
    await page.fill('input[type="email"]', 'admin@cakexperiment.demo');
    await page.fill('input[type="password"]', 'Admin@12345');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);

    for (const route of AUTH_PAGES) {
      const issues = await checkRoute(page, route, vp.width);
      if (issues.length === 0) {
        passed++;
        console.log(`  ✓ PASS: ${route}`);
      } else {
        failed++;
        console.log(`  ✗ FAIL: ${route} (${issues.length} issues)`);
        for (const iss of issues.slice(0, 5)) console.log(`      - [${iss.category}] ${iss.label}: ${iss.detail}`);
      }
    }
  }

  await browser.close();
  console.log(`\n=== FULL SITE AUDIT: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

runFullAudit().catch((err) => {
  console.error(err);
  process.exit(1);
});
