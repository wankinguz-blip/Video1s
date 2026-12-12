const http = require('http');
const puppeteer = require('/tmp/olt-tools/node_modules/puppeteer-core');
const a = http.createServer((req, res) => res.end('<body id="secret">flag_test</body>')).listen(18080);
const b = http.createServer((req, res) => res.end('<body>attacker</body>')).listen(18081);
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/local/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.goto('http://helpdesk.tessera.test:18081/');
  const result = await page.evaluate(async () => {
    document.domain = 'helpdesk.tessera.test';
    const w = window.open('http://helpdesk.tessera.test:18080/');
    await new Promise(r => setTimeout(r, 500));
    try { return { readable: true, text: w.document.body.innerText, domain: w.document.domain }; }
    catch (e) { return { readable: false, error: e.message }; }
  });
  console.log(result);
  await browser.close(); a.close(); b.close();
})();
