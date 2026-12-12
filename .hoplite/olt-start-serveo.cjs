const fs = require('fs');
const { spawn } = require('child_process');
fs.mkdirSync('/tmp/olt-serveo', { recursive: true });
for (let i = 0; i < 9; i++) {
  setTimeout(() => {
    const path = `/tmp/olt-serveo/${i}.log`;
    if (fs.existsSync(path) && /serveousercontent\.com/.test(fs.readFileSync(path, 'utf8'))) return;
    const out = fs.openSync(path, 'w');
    const child = spawn('ssh', ['-o', 'StrictHostKeyChecking=no', '-o', 'ExitOnForwardFailure=yes', '-o', 'ServerAliveInterval=30', '-R', '80:localhost:19000', 'serveo.net'], { detached: true, stdio: ['ignore', out, out] });
    child.unref();
    fs.writeFileSync(`/tmp/olt-serveo/${i}.pid`, String(child.pid));
  }, i * 500);
}
setTimeout(() => {
  const urls = new Set();
  for (let i = 0; i < 9; i++) {
    const text = fs.existsSync(`/tmp/olt-serveo/${i}.log`) ? fs.readFileSync(`/tmp/olt-serveo/${i}.log`, 'utf8') : '';
    for (const match of text.matchAll(/https:\/\/[a-z0-9.-]+serveousercontent\.com/g)) urls.add(match[0]);
  }
  fs.writeFileSync('/tmp/olt-serveo-hosts.txt', [...urls].sort().join('\n') + '\n');
  console.log(`Serveo endpoints: ${urls.size}`);
}, 15000);
