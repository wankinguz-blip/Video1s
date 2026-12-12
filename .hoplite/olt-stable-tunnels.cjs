const fs = require('fs');
const { spawn } = require('child_process');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const healthy = new Set();
const used = new Set();

async function healthyOrigin(url) {
  try { return (await fetch(url + '/fast?stable=1', { signal: AbortSignal.timeout(5000) })).status === 200; }
  catch { return false; }
}
(async () => {
  for (let attempt = 0; attempt < 70 && healthy.size < 44; attempt++) {
    const out = fs.openSync(`/tmp/olt-stable-${attempt}.log`, 'w');
    const child = spawn('ssh', ['-o', 'StrictHostKeyChecking=no', '-o', 'ExitOnForwardFailure=yes', '-o', 'ServerAliveInterval=30', '-R', '80:localhost:19000', 'nokey@localhost.run'], { detached: true, stdio: ['ignore', out, out] });
    let url = '';
    for (let i = 0; i < 24 && !url; i++) {
      await sleep(500);
      const text = fs.readFileSync(`/tmp/olt-stable-${attempt}.log`, 'utf8');
      url = text.match(/https:\/\/[a-z0-9.-]+\.app\.lhr\.life/)?.[0] || '';
    }
    if (!url || used.has(url)) { console.log('SKIP', attempt, url || 'no URL'); try { process.kill(-child.pid); } catch {} continue; }
    used.add(url);
    const http = url.replace('https://', 'http://');
    const results = await Promise.all([healthyOrigin(http), healthyOrigin(url)]);
    if (results[0]) healthy.add(http);
    if (results[1]) healthy.add(url);
    console.log('TUNNEL', attempt, url, results, 'TOTAL', healthy.size);
    if (!results[0] && !results[1]) { try { process.kill(-child.pid); } catch {} }
    fs.writeFileSync('/tmp/olt-stable-origins.txt', [...healthy].sort().join('\n') + '\n');
  }
  console.log('DONE', healthy.size);
})();
