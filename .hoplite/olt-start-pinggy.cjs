const fs = require('fs');
const { spawn } = require('child_process');
fs.mkdirSync('/tmp/olt-pinggy', { recursive: true });
for (let i = 0; i < 40; i++) {
  setTimeout(() => {
    const path = `/tmp/olt-pinggy/${i}.log`;
    if (fs.existsSync(path) && /https:\/\/[a-z0-9.-]+\.run\.pinggy-free\.link/.test(fs.readFileSync(path, 'utf8'))) return;
    const out = fs.openSync(path, 'w');
    const child = spawn('ssh', ['-p', '443', '-o', 'StrictHostKeyChecking=no', '-o', 'ExitOnForwardFailure=yes', '-o', 'ServerAliveInterval=30', '-R0:localhost:19000', 'a.pinggy.io'], { detached: true, stdio: ['ignore', out, out] });
    child.unref();
    fs.writeFileSync(`/tmp/olt-pinggy/${i}.pid`, String(child.pid));
  }, i * 300);
}
setTimeout(() => {
  const urls = new Set();
  for (let i = 0; i < 40; i++) {
    const text = fs.existsSync(`/tmp/olt-pinggy/${i}.log`) ? fs.readFileSync(`/tmp/olt-pinggy/${i}.log`, 'utf8') : '';
    for (const match of text.matchAll(/https:\/\/[a-z0-9.-]+/g)) {
      if (/pinggy-free\.link/.test(match[0])) urls.add(match[0]);
    }
  }
  fs.writeFileSync('/tmp/olt-pinggy-hosts.txt', [...urls].sort().join('\n') + '\n');
  console.log(`Pinggy endpoints: ${urls.size}`);
}, 20000);
