const fs = require('fs');
const hosts = fs.readFileSync('/tmp/olt-all-hosts.txt', 'utf8').trim().split('\n').filter(x => x.includes('lhr.life') || x.includes('pinggy-free'));
const origins = [...new Set(hosts.flatMap(x => [x.replace('https://', 'http://'), x]))];
(async () => {
  const healthy = [];
  await Promise.all(origins.map(async origin => {
    try {
      const response = await fetch(origin + '/fast?health=1', { signal: AbortSignal.timeout(8000) });
      if (response.status === 200) { healthy.push(origin); return; }
      console.log('BAD', response.status, origin);
    } catch (e) { console.log('FAIL', origin, e.cause?.code || e.name); }
  }));
  healthy.sort();
  fs.writeFileSync('/tmp/olt-healthy-origins.txt', healthy.join('\n') + '\n');
  console.log('HEALTHY', healthy.length);
})();
