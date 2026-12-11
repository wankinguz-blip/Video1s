const http = require('http');
const fs = require('fs');
const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  fs.appendFileSync('/tmp/olt-delay-requests.log', `${Date.now()} ${req.headers.host} ${req.url}\n`);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  if (url.pathname === '/block') {
    res.setHeader('Content-Type', 'image/gif');
    setTimeout(() => { res.end(pixel); }, 70_000);
    return;
  }
  res.setHeader('Content-Type', 'image/gif');
  res.end(pixel);
}
for (let port = 19000; port <= 19045; port++) http.createServer(handler).listen(port);
