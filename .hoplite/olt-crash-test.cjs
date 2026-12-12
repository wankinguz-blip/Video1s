const fs = require('fs');
const http = require('http');
const puppeteer = require('/tmp/olt-tools/node_modules/puppeteer-core');
const HELPDESK = 'http://helpdesk.tessera.test';
const sid = fs.readFileSync('/tmp/olt-local-cookies.txt', 'utf8').split('\n').find(x => x.includes('tessera_sid')).split('\t').pop();
const token = fs.readFileSync('/tmp/olt-local-settings.html', 'utf8').match(/<code class="token">([^<]+)/)[1];
const password = require('child_process').execFileSync('redis-cli', ['get', 'bootstrap:admin_password'], { encoding: 'utf8' }).trim();
function setTheme(value) { return new Promise((resolve, reject) => { const r = http.request(HELPDESK + '/api/v1/theme', { method: 'PUT', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }, res => { res.resume(); res.on('end', resolve); }); r.on('error', reject); r.end(JSON.stringify({ primary: value })); }); }
(async () => {
  await setTheme('red;&:not(:has([value^="0"])){background:linear-gradient(in display-p3,red,blue);');
  const browser = await puppeteer.launch({ executablePath: '/usr/local/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
  const admin = await browser.newPage(); await admin.goto(HELPDESK + '/login');
  await admin.type('input[name=username]', 'admin'); await admin.type('input[name=password]', password);
  await Promise.all([admin.waitForNavigation(), admin.click('button[type=submit]')]);
  await admin.setCookie({ name: 'tessera_sid', value: sid, domain: '.tessera.test', path: '/theme.css', url: 'http://files.tessera.test:8081/' });
  const page = await browser.newPage();
  page.on('error', e => console.log('PAGE CRASH', e.message));
  page.on('console', m => console.log('CONSOLE', m.text()));
  await page.goto(HELPDESK + '/settings', { waitUntil: 'domcontentloaded' }).catch(e => console.log('NAV ERROR', e.message));
  await new Promise(r => setTimeout(r, 2500));
  console.log('URL', page.url(), 'CLOSED', page.isClosed());
  await browser.close();
})();
