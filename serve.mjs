import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 5602);
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.jpg':'image/jpeg', '.png':'image/png', '.gif':'image/gif', '.mp4':'video/mp4', '.webp':'image/webp', '.pdf':'application/pdf' };
const files = new Set(['/index.html', '/styles.css', '/content.js', '/main.js', '/motion.js', '/sections.js', '/sw.js']);

http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const asset = /^\/(assets|porunga)\/[\w./-]+$/.test(pathname) && !pathname.includes('..');
    if (!files.has(pathname) && !asset) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    const content = await readFile(join(root, pathname));
    response.writeHead(200, { 'Content-Type':types[extname(pathname)] || 'application/octet-stream', 'Cache-Control':'no-store' });
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Portfolio preview http://127.0.0.1:${port}`);
});
