import http from 'http';
import fs from 'fs';
import path from 'path';
import { Config, HandoffItem } from './types';
import { DataAggregator } from './engine';
import { getCache } from './db';
import { getTTSController } from './display/tts';

let ttsEnabled = true;

export function startServer(config: Config): void {
  const { host, port } = config;

  const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    const url = req.url || '';

    try {
      // GET / - serve index.html
      if (req.method === 'GET' && (url === '/' || url === '/index.html')) {
        const indexPath = path.join(__dirname, '../web/index.html');
        const content = fs.readFileSync(indexPath, 'utf-8');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(content);
        return;
      }

      // GET /api/handoff-items - return current shift items
      if (req.method === 'GET' && url === '/api/handoff-items') {
        const aggregator = new DataAggregator();
        aggregator.getItems(config.department, config.shiftType).then((items) => {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ items, ttsEnabled }));
        }).catch((error) => {
          console.error('[Server] 获取交班项目失败:', error);
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Internal error' }));
        });
        return;
      }

      // GET /api/shift-history - return historical shifts
      if (req.method === 'GET' && url === '/api/shift-history') {
        const cache = getCache();
        const history = cache.getShiftHistory(config.department);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ history }));
        return;
      }

      // POST /api/mark-read - mark item as read
      if (req.method === 'POST' && url === '/api/mark-read') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
          try {
            const { itemId } = JSON.parse(body);
            const cache = getCache();
            cache.markAsRead(itemId);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true }));
          } catch (error) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Invalid request' }));
          }
        });
        return;
      }

      // GET /api/stats - return statistics
      if (req.method === 'GET' && url === '/api/stats') {
        const aggregator = new DataAggregator();
        aggregator.getItems(config.department, config.shiftType).then((items) => {
          const stats = aggregator.getStats(items);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(stats));
        });
        return;
      }

      // GET /api/tts-status - return TTS status
      if (req.method === 'GET' && url === '/api/tts-status') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ttsEnabled }));
        return;
      }

      // POST /api/tts-toggle - toggle TTS
      if (req.method === 'POST' && url === '/api/tts-toggle') {
        ttsEnabled = !ttsEnabled;
        console.log(`[Server] TTS切换为: ${ttsEnabled ? '开启' : '静音'}`);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ttsEnabled }));
        return;
      }

      // Serve static files from web/
      if (req.method === 'GET' && url.startsWith('/')) {
        const filePath = path.join(__dirname, '../web', url.split('?')[0]);
        if (fs.existsSync(filePath)) {
          const ext = path.extname(filePath);
          const contentType = getContentType(ext);
          const content = fs.readFileSync(filePath);
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(content);
          return;
        }
      }

      // 404
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
    } catch (error) {
      console.error('[Server] 请求处理错误:', error);
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal Server Error');
    }
  });

  server.listen(port, host, () => {
    console.log(`[Server] 服务已启动: http://${host}:${port}`);
    console.log(`[Server] 打开浏览器访问: http://localhost:${port}`);
  });
}

function getContentType(ext: string): string {
  const types: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml'
  };
  return types[ext] || 'application/octet-stream';
}