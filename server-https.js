const { createServer } = require('https');
const { parse } = require('url');
const next = require('next');
const fs = require('fs');
const path = require('path');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

// Generate self-signed certs if not exist
// Note: In production, you should use proper certificates
const httpsOptions = {
  key: fs.readFileSync(path.join(__dirname, 'certificates/key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'certificates/cert.pem')),
};

app.prepare().then(() => {
  createServer(httpsOptions, (req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  }).listen(3000, (err) => {
    if (err) throw err;
    console.log('> Ready on https://0.0.0.0:3000');
  });
});
