const http = require('http');
const https = require('https');
const net = require('net');
const url = require('url');

const config = {
  port: parseInt(process.env.PROXY_PORT || '8080', 10),
  host: process.env.PROXY_HOST || '0.0.0.0',
  timeout: parseInt(process.env.PROXY_TIMEOUT || '30000', 10),
  logLevel: process.env.LOG_LEVEL || 'info'
};

const log = (level, message) => {
  const levels = { error: 0, warn: 1, info: 2, debug: 3 };
  if (levels[level] <= levels[config.logLevel]) {
    console.log(`[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}`);
  }
};

const server = http.createServer((clientReq, clientRes) => {
  const targetUrl = url.parse(clientReq.url);
  const options = {
    hostname: targetUrl.hostname,
    port: targetUrl.port || 80,
    path: targetUrl.path,
    method: clientReq.method,
    headers: clientReq.headers,
    timeout: config.timeout
  };

  delete options.headers['proxy-connection'];
  options.headers['host'] = targetUrl.host;

  log('info', `HTTP ${clientReq.method} ${clientReq.url}`);

  const proxyReq = http.request(options, (proxyRes) => {
    clientRes.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(clientRes);
  });

  proxyReq.on('error', (err) => {
    log('error', `HTTP proxy error: ${err.message}`);
    clientRes.writeHead(502, { 'Content-Type': 'text/plain' });
    clientRes.end('Bad Gateway');
  });

  proxyReq.on('timeout', () => {
    log('warn', `HTTP request timeout: ${clientReq.url}`);
    proxyReq.destroy();
    clientRes.writeHead(504, { 'Content-Type': 'text/plain' });
    clientRes.end('Gateway Timeout');
  });

  clientReq.pipe(proxyReq);
});

server.on('connect', (req, clientSocket, head) => {
  const [hostname, port] = req.url.split(':');
  const targetPort = parseInt(port, 10) || 443;

  log('info', `HTTPS CONNECT ${hostname}:${targetPort}`);

  const serverSocket = net.connect(targetPort, hostname, () => {
    clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
    serverSocket.write(head);
    serverSocket.pipe(clientSocket);
    clientSocket.pipe(serverSocket);
  });

  serverSocket.setTimeout(config.timeout);

  serverSocket.on('error', (err) => {
    log('error', `HTTPS tunnel error: ${err.message}`);
    clientSocket.end('HTTP/1.1 502 Bad Gateway\r\n\r\n');
  });

  serverSocket.on('timeout', () => {
    log('warn', `HTTPS tunnel timeout: ${hostname}:${targetPort}`);
    serverSocket.destroy();
    clientSocket.end('HTTP/1.1 504 Gateway Timeout\r\n\r\n');
  });

  clientSocket.on('error', (err) => {
    log('debug', `Client socket error: ${err.message}`);
    serverSocket.destroy();
  });
});

server.on('error', (err) => {
  log('error', `Server error: ${err.message}`);
});

server.listen(config.port, config.host, () => {
  log('info', `Proxy server running on ${config.host}:${config.port}`);
  log('info', `Timeout: ${config.timeout}ms, Log level: ${config.logLevel}`);
});

process.on('SIGTERM', () => {
  log('info', 'Received SIGTERM, shutting down gracefully');
  server.close(() => {
    log('info', 'Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  log('info', 'Received SIGINT, shutting down gracefully');
  server.close(() => {
    log('info', 'Server closed');
    process.exit(0);
  });
});

