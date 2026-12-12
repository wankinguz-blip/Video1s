const fs = require('fs');
(async () => {
  const tokens = [];
  let next = 0;
  async function worker() {
    while (next < 85) {
      const i = next++;
      const response = await fetch('https://webhook.site/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeout: 30, default_status: 200, default_content: 'x', default_content_type: 'text/plain', cors: true }),
      });
      const token = await response.json();
      if (!token.uuid) throw new Error(`Token ${i} failed: ${JSON.stringify(token)}`);
      await fetch(`https://webhook.site/token/${token.uuid}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeout: 30, default_status: 200, default_content: 'x', default_content_type: 'text/plain', cors: true }),
      });
      tokens.push(token.uuid);
      console.log('TOKEN', i, tokens.length);
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  fs.writeFileSync('/tmp/olt-delay-tokens.txt', tokens.join('\n') + '\n');
  console.log('CREATED', tokens.length);
})();
