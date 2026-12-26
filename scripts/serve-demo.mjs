import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const root = path.join(process.cwd(), 'dist-demo');
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'ob';
const basePath = (process.env.BASE_PATH || `/${repoName}/`).replace(/\/?$/, '/');
const port = Number(process.env.DEMO_PORT ?? 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

function send(res, status, body, type) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function safeJoin(rel) {
  const file = path.normalize(path.join(root, rel));
  if (!file.startsWith(root)) return null;
  return file;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${port}`);
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === basePath.slice(0, -1)) {
    res.writeHead(302, { Location: basePath });
    res.end();
    return;
  }
  if (!pathname.startsWith(basePath) && pathname !== basePath.slice(0, -1)) {
    send(res, 404, 'Not found', 'text/plain; charset=utf-8');
    return;
  }
  let rel = pathname.slice(basePath.length);
  if (!rel || rel.endsWith('/')) rel = `${rel}index.html`;
  let file = safeJoin(rel);
  if (file && fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    file = path.join(file, 'index.html');
  }
  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    const notFound = path.join(root, '404.html');
    if (fs.existsSync(notFound)) {
      send(res, 404, fs.readFileSync(notFound), 'text/html; charset=utf-8');
      return;
    }
    send(res, 404, 'Not found', 'text/plain; charset=utf-8');
    return;
  }
  const ext = path.extname(file).toLowerCase();
  send(res, 200, fs.readFileSync(file), TYPES[ext] ?? 'application/octet-stream');
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Demo server http://127.0.0.1:${port}${basePath}`);
});
