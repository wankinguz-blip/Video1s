const http = require('http');
const fs = require('fs');
http.createServer((req, res) => {
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    const line = `${new Date().toISOString()} ${req.method} ${req.url} UA=${req.headers['user-agent'] || ''} REF=${req.headers['referer'] || ''} BODY=${body.slice(0, 500)}\n`;
    fs.appendFileSync('/tmp/boxes-lab/hits.log', line);
    res.writeHead(200, { 'Access-Control-Allow-Origin': '*' });
    res.end('ok');
  });
}).listen(8888, '127.0.0.1', () => console.log('receiver on 8888'));
