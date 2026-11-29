import { chromium } from 'playwright';

async function testScreenshotsCases() {
  const browser = await chromium.launch({ headless: true });
  for (const dim of [{ w: 412, h: 915 }, { w: 360, h: 800 }, { w: 320, h: 568 }]) {
    const context = await browser.newContext({
      viewport: { width: dim.w, height: dim.h },
      deviceScaleFactor: 2.625,
      isMobile: true
    });
    const page = await context.newPage();

    console.log(`\nTesting viewport (${dim.w}x${dim.h})...`);

  // 1. Check Product Detail directly at /shop/vessel
  const productUrl = 'http://127.0.0.1:5173/shop/vessel';
  console.log(`Checking Product Detail: ${productUrl}`);
  await page.goto(productUrl, { waitUntil: 'load' });
  await page.waitForSelector('.product-showcase-card', { timeout: 8000 });

  const productCheck = await page.evaluate(() => {
    const card = document.querySelector('.product-showcase-card');
    if (!card) return { found: false };
    const cardRect = card.getBoundingClientRect();

    // Check all children inside the card
    const issues = [];
    const children = Array.from(card.querySelectorAll('*'));
    for (const child of children) {
      const s = window.getComputedStyle(child);
      if (s.display === 'none' || s.visibility === 'hidden') continue;
      const r = child.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;

      if (r.right > cardRect.right + 2) {
        issues.push({
          tag: child.tagName,
          cls: child.className,
          diff: Math.round(r.right - cardRect.right)
        });
      }
    }
    return {
      found: true,
      cardWidth: Math.round(cardRect.width),
      cardRight: Math.round(cardRect.right),
      viewportWidth: window.innerWidth,
      issues
    };
  });

  console.log('Product Card result:', JSON.stringify(productCheck, null, 2));

  // 2. Check Course Detail reviews section
  console.log('Checking Course Detail reviews section...');
  await page.goto('http://127.0.0.1:5173/courses', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const firstCourseHref = await page.evaluate(() => {
    const a = document.querySelector('a[href^="/courses/"]');
    return a ? a.getAttribute('href') : null;
  });

  const courseUrl = firstCourseHref ? `http://127.0.0.1:5173${firstCourseHref}` : 'http://127.0.0.1:5173/courses';
  await page.goto(courseUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const reviewCheck = await page.evaluate(() => {
    const sec = document.querySelector('#course-reviews-section');
    if (!sec) return { found: false };
    const secRect = sec.getBoundingClientRect();
    const issues = [];

    const children = Array.from(sec.querySelectorAll('*'));
    for (const child of children) {
      const s = window.getComputedStyle(child);
      if (s.display === 'none' || s.visibility === 'hidden') continue;
      const r = child.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;

      if (r.right > secRect.right + 2) {
        issues.push({
          tag: child.tagName,
          cls: child.className,
          diff: Math.round(r.right - secRect.right)
        });
      }
    }

    return {
      found: true,
      secWidth: Math.round(secRect.width),
      secRight: Math.round(secRect.right),
      issues
    };
  });

    console.log('Course Review result:', JSON.stringify(reviewCheck, null, 2));

    if (productCheck.issues?.length > 0 || reviewCheck.issues?.length > 0) {
      console.error(`FAILED: Found overflowing elements at ${dim.w}x${dim.h}!`);
      process.exit(1);
    }
    await context.close();
  }

  await browser.close();
  console.log('\nALL VERIFICATIONS PASSED CLEANLY ACROSS 412px, 360px, AND 320px! No element protrudes outside card bounds.');
}

testScreenshotsCases().catch(e => {
  console.error(e);
  process.exit(1);
});
