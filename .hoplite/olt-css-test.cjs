const http = require('http');
const puppeteer = require('/tmp/olt-tools/node_modules/puppeteer-core');
const seen = [];
const other = http.createServer((req, res) => { seen.push(req.url); res.end('x'); }).listen(18081);
const main = http.createServer((req, res) => {
  if (req.url === '/redirect') {
    res.writeHead(302, { Location: 'http://127.0.0.1:18081/redirected' });
    return res.end();
  }
  if (req.url === '/theme.css') {
    res.setHeader('Content-Type', 'text/css');
    res.end(`.topbar { background-color: red; &:has(input[name="_csrf"][value^="a"]) { background-image: url("http://127.0.0.1:18081/same-host-port"); border-image-source: url("/redirect") } }\n`);
  } else {
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'");
    res.setHeader('Content-Type', 'text/html');
    res.end('<meta name="x" content="abc"><div class="topbar"><input type="hidden" name="_csrf" value="abc"></div><link rel="stylesheet" href="/theme.css">');
  }
}).listen(18080);
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/local/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('console', m => console.log('CONSOLE:', m.text()));
  page.on('request', r => console.log('REQ:', r.url()));
  page.on('requestfailed', r => console.log('FAILED:', r.url(), r.failure()));
  await page.goto('http://127.0.0.1:18080/');
  await new Promise(r => setTimeout(r, 2000));
  console.log('SEEN:', seen);
  console.log('CSS:', await page.evaluate(() => [...document.styleSheets[0].cssRules].map(r => r.cssText)));
  await browser.close(); main.close(); other.close();
})();
