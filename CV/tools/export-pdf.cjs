/* Regenerate both PDFs after updating content.js. Requires npm install and a Playwright browser or Microsoft Edge. */
const { chromium } = require('@playwright/test');
const path = require('node:path');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
(async () => {
  let browser;
  try { browser = await chromium.launch({ headless: true }); }
  catch (error) {
    try { browser = await chromium.launch({ headless: true, channel: 'msedge' }); }
    catch { throw error; }
  }
  try {
    const output = path.resolve(__dirname, '../pdf');
    await fs.mkdir(output, { recursive: true });
    for (const lang of ['pt', 'en']) {
      const page = await browser.newPage();
      const url = pathToFileURL(path.resolve(__dirname, '../index.html'));
      url.search = new URLSearchParams({ lang, view: 'cv' }).toString();
      await page.goto(url.href);
      await page.locator('.ats-resume').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({ path: path.join(output, `Isaac_Lopes_CV_${lang.toUpperCase()}.pdf`), format: 'A4', preferCSSPageSize: true, printBackground: false, displayHeaderFooter: false, tagged: true, outline: true });
      await page.close();
      console.log(`Generated ${lang.toUpperCase()} PDF`);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
