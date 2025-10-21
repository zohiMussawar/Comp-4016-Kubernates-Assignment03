// main-app/app.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser'); // not used; we'll parse manually
const url = require('url');

const DATA_FILE = '/data/saved.txt'; // will be on persistent volume
const PORT_MAIN = process.env.PORT_MAIN || 30000;
const PORT_BUSY = process.env.PORT_BUSY || 8080;

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  if (req.method === 'POST' && parsed.pathname === '/saveString') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const obj = JSON.parse(body);
        if (typeof obj.data !== 'string') throw new Error('data must be string');
        fs.mkdirSync('/data', { recursive: true });
        fs.writeFileSync(DATA_FILE, obj.data, 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.writeHead(400);
        res.end('bad request');
      }
    });
  } else if (req.method === 'GET' && parsed.pathname === '/getString') {
    if (fs.existsSync(DATA_FILE)) {
      const v = fs.readFileSync(DATA_FILE, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(v);
    } else {
      res.writeHead(404);
      res.end('not found');
    }
  } else {
    res.writeHead(404);
    res.end('not found');
  }
});

server.listen(PORT_MAIN, () => {
  console.log(`Main app listening on ${PORT_MAIN}`);
});

// Separate tiny HTTP server for /busywait on a different port so it won't interfere with save/get
const busyServer = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/busywait') {
    // spawn CPU busy worker in background
    // We'll do a CPU-bound calculation for ~180 seconds in a blocking worker so it consumes CPU
    const end = Date.now() + 180000; // 180s
    // A tight loop (this will consume CPU of the container)
    while (Date.now() < end) {
      // simple math to keep CPU busy
      Math.sqrt(Math.random() * Date.now());
    }
    res.writeHead(200);
    res.end('done busywait');
  } else {
    res.writeHead(404);
    res.end('not found');
  }
});

busyServer.listen(PORT_BUSY, () => {
  console.log(`Busy server listening on ${PORT_BUSY}`);
});
