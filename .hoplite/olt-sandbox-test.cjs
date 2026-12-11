const http = require('http');
const puppeteer = require('/tmp/olt-tools/node_modules/puppeteer-core');
const seen = [];
const other = http.createServer((req, res) => { seen.push(req.url); res.end('ok'); }).listen(18181);
const main = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox");
  res.end('GIF89a\n<meta http-equiv="refresh" content="0;url=http://127.0.0.1:18181/nav">');
}).listen(18180);
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/local/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('console', m => console.log('CONSOLE:', m.text()));
  page.on('request', r => console.log('REQ:', r.url()));
  page.on('requestfailed', r => console.log('FAILED:', r.url(), r.failure()));
  await page.goto('http://127.0.0.1:18180/');
  await new Promise(r => setTimeout(r, 2000));
  console.log('URL:', page.url(), 'SEEN:', seen);
  await browser.close(); main.close(); other.close();
})();
