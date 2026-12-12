const puppeteer = require('/tmp/olt-tools/node_modules/puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/tmp/olt-browsers/chrome/linux-133.0.6943.53/chrome-linux64/chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage(); await page.goto('http://a.localhost:19000/fast');
  const result = await page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const controllers = [];
    function block(url) { const c = new AbortController(); controllers.push(c); fetch(url, { mode: 'no-cors', signal: c.signal }).catch(() => {}); return c; }
    let n = 0;
    for (let i = 0; i < 43; i++) for (let j = 0; j < 6 && n < 255; j++, n++) block(`http://${i.toString(36)}.localhost:19000/block?i=${n}`);
    await sleep(1000);
    const last = block('http://17.localhost:19000/block?last=1&ms=2000');
    await sleep(1000);
    const start = performance.now(); last.abort();
    await fetch('http://probe.localhost:19000/fast?release=1', { mode: 'no-cors', priority: 'high' }).catch(() => {});
    const elapsed = performance.now() - start;
    for (const c of controllers) c.abort();
    return Math.round(elapsed);
  });
  console.log('RELEASE MS', result);
  await browser.close();
})();
