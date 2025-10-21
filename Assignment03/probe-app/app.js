// probe-app/app.js
const http = require('http');
const PORT = process.env.PORT || 30010;
const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/isAlive') {
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end('true');
  } else {
    res.writeHead(404);
    res.end('not found');
  }
});
server.listen(PORT, () => console.log(`probe listening ${PORT}`));
