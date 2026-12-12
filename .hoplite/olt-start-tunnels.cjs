const fs = require('fs');
const { spawn } = require('child_process');
fs.mkdirSync('/tmp/olt-tunnels', { recursive: true });
for (let i = 0; i < 43; i++) {
  const path = `/tmp/olt-tunnels/${i}.log`;
  if (fs.existsSync(path) && /https:\/\/[a-z0-9.-]+\.app\.lhr\.life/.test(fs.readFileSync(path, 'utf8'))) continue;
  const out = fs.openSync(path, 'w');
  const child = spawn('ssh', ['-o', 'StrictHostKeyChecking=no', '-o', 'ExitOnForwardFailure=yes', '-o', 'ServerAliveInterval=30', '-R', '80:localhost:19000', 'nokey@localhost.run'], { detached: true, stdio: ['ignore', out, out] });
  child.unref();
  fs.writeFileSync(`/tmp/olt-tunnels/${i}.pid`, String(child.pid));
}
setTimeout(() => {
  const urls = new Set();
  for (let i = 0; i < 43; i++) {
    const text = fs.existsSync(`/tmp/olt-tunnels/${i}.log`) ? fs.readFileSync(`/tmp/olt-tunnels/${i}.log`, 'utf8') : '';
    for (const match of text.matchAll(/https:\/\/[a-z0-9.-]+/g)) {
      if (!/localhost\.run|admin|docs/.test(match[0])) urls.add(match[0]);
    }
  }
  fs.writeFileSync('/tmp/olt-tunnel-hosts.txt', [...urls].sort().join('\n') + '\n');
  console.log(`Tunnel endpoints: ${urls.size}`);
}, 12000);
