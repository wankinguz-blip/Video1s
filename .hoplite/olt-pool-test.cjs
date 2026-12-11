const puppeteer = require('/tmp/olt-tools/node_modules/puppeteer-core');
const fs = require('fs');
const customerSid = fs.readFileSync('/tmp/olt-local-cookies.txt', 'utf8').split('\n').find(x => x.includes('tessera_sid')).split('\t').pop();
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/local/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setCookie({ name: 'tessera_sid', value: customerSid, domain: 'helpdesk.tessera.test', path: '/', url: 'http://helpdesk.tessera.test:8080/' });
  page.on('request', r => console.log('REQ', r.url()));
  page.on('requestfinished', r => console.log('DONE', r.url()));
  page.on('requestfailed', r => console.log('FAIL', r.url(), r.failure()));
  await page.goto('http://files.tessera.test:8081/');
  const result = await page.evaluate(async () => {
    const start = performance.now();
    const blockers = [];
    for (let i = 0; i < 5; i++) blockers.push(fetch(`http://helpdesk.tessera.test:8080/api/live/poll?timeout=4000&i=${i}`, { mode: 'no-cors', credentials: 'include' }).catch(() => {}));
    await new Promise(r => setTimeout(r, 500));
    await fetch('http://helpdesk.tessera.test:8080/api/live/poll?timeout=0', { mode: 'no-cors', credentials: 'include' }).catch(() => {});
    const elapsed = performance.now() - start;
    await Promise.all(blockers);
    return Math.round(elapsed);
  });
  console.log('ELAPSED', result);
  await browser.close();
})();
