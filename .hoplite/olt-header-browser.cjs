const puppeteer = require('/tmp/olt-tools/node_modules/puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/local/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('console', m => console.log('CONSOLE:', m.text()));
  page.on('pageerror', e => console.log('PAGEERROR:', e.message));
  page.on('requestfailed', r => console.log('FAILED:', r.url(), r.failure()));
  const response = await page.goto('http://127.0.0.1:18281/c58d958b9b72f3ec270409a674fe9cbc/p%0D%0A%0D%0A.html');
  await new Promise(r => setTimeout(r, 1000));
  console.log('STATUS:', response.status(), 'TITLE:', await page.title());
  console.log('CONTENT:', await page.content());
  await browser.close();
})();
