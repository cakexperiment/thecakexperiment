import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const VIEWPORTS = [
  { name: 'mobile-320x568', width: 320, height: 568, dpr: 2 },
  { name: 'mobile-360x640', width: 360, height: 640, dpr: 2 },
  { name: 'mobile-360x800', width: 360, height: 800, dpr: 3 },
  { name: 'mobile-375x812', width: 375, height: 812, dpr: 3 },
  { name: 'mobile-390x844', width: 390, height: 844, dpr: 3 },
  { name: 'mobile-393x873', width: 393, height: 873, dpr: 2.75 },
  { name: 'oneplus-nord-ce4-lite-portrait', width: 412, height: 915, dpr: 2.625, isMobile: true },
  { name: 'oneplus-nord-ce4-lite-landscape', width: 915, height: 412, dpr: 2.625, isMobile: true },
  { name: 'mobile-430x932', width: 430, height: 932, dpr: 3 },
  { name: 'tablet-600x960', width: 600, height: 960, dpr: 2 },
  { name: 'tablet-768x1024', width: 768, height: 1024, dpr: 2 },
  { name: 'tablet-800x1280', width: 800, height: 1280, dpr: 2 },
  { name: 'tablet-834x1194', width: 834, height: 1194, dpr: 2 },
  { name: 'tablet-1024x1366', width: 1024, height: 1366, dpr: 2 },
  { name: 'desktop-1024x768', width: 1024, height: 768, dpr: 1 },
  { name: 'desktop-1280x720', width: 1280, height: 720, dpr: 1 },
  { name: 'desktop-1366x768', width: 1366, height: 768, dpr: 1 },
  { name: 'desktop-1440x900', width: 1440, height: 900, dpr: 1 },
  { name: 'desktop-1536x864', width: 1536, height: 864, dpr: 1 },
  { name: 'desktop-1920x1080', width: 1920, height: 1080, dpr: 1 },
  { name: 'desktop-2560x1440', width: 2560, height: 1440, dpr: 1 },
];

const PUBLIC_ROUTES = [
  '/',
  '/gift-hampers',
  '/shop',
  '/courses',
  '/signin',
  '/signup',
  '/forgot-password',
  '/terms-and-conditions',
  '/privacy-policy',
  '/refund-policy',
  '/shipping-policy',
  '/contact',
];
const STUDENT_ROUTES = ['/learn', '/my-courses', '/my-learning', '/wishlist', '/profile', '/my-purchases', '/cart'];
const ADMIN_ROUTES = [
  '/admin',
  '/admin/products',
  '/admin/courses',
  '/admin/courses/new',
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

const BASE_URL = 'http://127.0.0.1:5173';
const REPORT_PATH = path.resolve('test-results/master-qa-report.json');
fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });

async function auditPage(page, route, vpWidth) {
  await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load' });
  // Scroll through page to trigger lazy-loaded images and reveal animations
  await page.evaluate(async () => {
    window.scrollTo(0, document.body.scrollHeight / 2);
    await new Promise((r) => setTimeout(r, 150));
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 250));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);

  return page.evaluate((vw) => {
    const overflowIssues = [];
    const brokenImages = [];
    const a11yIssues = [];

    // 1. Broken images (skip lazy images that are still loading off-screen)
    for (const img of Array.from(document.querySelectorAll('img'))) {
      const s = window.getComputedStyle(img);
      if (s.display === 'none' || s.visibility === 'hidden') continue;
      if (img.complete && img.naturalWidth === 0) {
        brokenImages.push(img.getAttribute('src') || 'unknown-src');
      }
      if (!img.hasAttribute('alt')) {
        a11yIssues.push(`img missing alt: ${img.getAttribute('src') || 'unknown'}`);
      }
    }

    // 2. Overflowing sections/buttons/inputs/headings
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
      if (r.right > vw + 2 || r.left < -2) {
        const label = (el.innerText || el.getAttribute('aria-label') || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 30);
        overflowIssues.push(`${el.tagName.toLowerCase()}("${label}"): ${Math.round(r.left)}..${Math.round(r.right)}px vs ${vw}px`);
      }
    }

    // 3. Buttons without accessible name
    for (const btn of Array.from(document.querySelectorAll('button'))) {
      const s = window.getComputedStyle(btn);
      if (s.display === 'none' || s.visibility === 'hidden') continue;
      const name = (btn.innerText || btn.getAttribute('aria-label') || btn.getAttribute('title') || '').trim();
      if (!name) {
        a11yIssues.push(`button without accessible name: ${btn.className || 'no-class'}`);
      }
    }

    return {
      overflowIssues: [...new Set(overflowIssues)].slice(0, 10),
      brokenImages: [...new Set(brokenImages)].slice(0, 10),
      a11yIssues: [...new Set(a11yIssues)].slice(0, 10),
    };
  }, vpWidth);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const summary = {
    viewportsTested: VIEWPORTS.length,
    routesTested: PUBLIC_ROUTES.length + STUDENT_ROUTES.length + ADMIN_ROUTES.length,
    totalRouteChecks: 0,
    passedChecks: 0,
    failedChecks: 0,
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
    functionalTests: [],
    routeFailures: [],
  };

  // Functional tests on desktop & mobile
  {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') summary.consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => summary.pageErrors.push(e.message));

    // 1. Mobile drawer
    await page.goto(`${BASE_URL}/`, { waitUntil: 'load' });
    await page.click('.mobile-menu-btn');
    const drawerVisible = await page.locator('.mobile-nav-drawer').first().isVisible().catch(() => false);
    summary.functionalTests.push({ name: 'Mobile drawer opens', passed: drawerVisible });
    await page.keyboard.press('Escape');

    // 2. Courses search
    await page.goto(`${BASE_URL}/courses`, { waitUntil: 'load' });
    const searchInput = page.locator('input[type="search"], input[placeholder*="Search" i]').first();
    const hasSearch = await searchInput.isVisible().catch(() => false);
    if (hasSearch) {
      await searchInput.fill('cake');
    }
    summary.functionalTests.push({ name: 'Courses search input works', passed: hasSearch });

    // 3. SignIn empty form validation
    await page.goto(`${BASE_URL}/signin`, { waitUntil: 'load' });
    await page.click('button[type="submit"]');
    const validationVisible = await page.getByText('Please provide both email and password.').isVisible().catch(() => false);
    summary.functionalTests.push({ name: 'SignIn empty validation shows error', passed: validationVisible });

    await ctx.close();
  }

  // Matrix audit: run all viewports on public routes, and key viewports on student/admin routes
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.dpr || 1,
      isMobile: !!vp.isMobile,
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    page.on('requestfailed', (req) => summary.failedRequests.push(`${req.url()} (${req.failure()?.errorText})`));

    for (const route of PUBLIC_ROUTES) {
      summary.totalRouteChecks++;
      const res = await auditPage(page, route, vp.width);
      if (res.overflowIssues.length === 0 && res.brokenImages.length === 0) {
        summary.passedChecks++;
      } else {
        summary.failedChecks++;
        summary.routeFailures.push({ viewport: vp.name, route, ...res });
      }
    }

    // For OnePlus Nord CE4 Lite (portrait & landscape), mobile-360x800, tablet-768x1024, desktop-1280x720: also audit student & admin routes
    if (['oneplus-nord-ce4-lite-portrait', 'oneplus-nord-ce4-lite-landscape', 'mobile-360x800', 'tablet-768x1024', 'desktop-1280x720'].includes(vp.name)) {
      await page.goto(`${BASE_URL}/signin`, { waitUntil: 'load' });
      await page.fill('input[type="email"]', 'admin@cakexperiment.demo');
      await page.fill('input[type="password"]', 'Admin@12345');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(700);

      for (const route of [...STUDENT_ROUTES, ...ADMIN_ROUTES]) {
        summary.totalRouteChecks++;
        const res = await auditPage(page, route, vp.width);
        if (res.overflowIssues.length === 0 && res.brokenImages.length === 0) {
          summary.passedChecks++;
        } else {
          summary.failedChecks++;
          summary.routeFailures.push({ viewport: vp.name, route, ...res });
        }
      }
    }

    await ctx.close();
  }

  await browser.close();
  fs.writeFileSync(REPORT_PATH, JSON.stringify(summary, null, 2));
  console.log(`QA COMPLETE: ${summary.passedChecks}/${summary.totalRouteChecks} route checks passed, ${summary.failedChecks} failed.`);
  console.log(`Functional tests: ${summary.functionalTests.filter((t) => t.passed).length}/${summary.functionalTests.length} passed.`);
  console.log(`Console errors: ${summary.consoleErrors.length}, Page errors: ${summary.pageErrors.length}, Failed requests: ${summary.failedRequests.length}`);
  if (summary.failedChecks > 0) {
    console.log('Sample failures:', JSON.stringify(summary.routeFailures.slice(0, 5), null, 2));
    process.exit(1);
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
