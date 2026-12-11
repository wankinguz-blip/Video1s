// Simulates the admin bot: visit URL, type admin creds, submit, observe.
const puppeteer = require('/tmp/boxes-browser/node_modules/puppeteer-core');

(async () => {
  const target = process.argv[2];
  const browser = await puppeteer.launch({
    executablePath: '/usr/local/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  page.on('console', m => console.log('CONSOLE', m.type(), m.text().slice(0, 300)));
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 300)));
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:3000')) console.log('XREQ', r.method(), r.url()); });
  page.on('requestfailed', r => console.log('REQFAIL', r.url(), r.failure()?.errorText));
  await page.goto(target, { waitUntil: 'domcontentloaded' });
  await page.type('#username', process.env.ADMIN_USERNAME || 'admin_lab7');
  await page.type('#password', process.env.ADMIN_PASSWORD || 'Adm1nLab-P4ss-xyz9');
  await page.click('#login');
  await new Promise(r => setTimeout(r, 8000));
  console.log('FINAL_URL', page.url());
  console.log('FINAL_BODY', (await page.content()).slice(0, 600).replace(/\n/g, ' '));
  await browser.close();
})().catch(e => { console.error('BOT_ERR', e.message); process.exit(1); });
