# Gateway Proxy

A lightweight HTTP/HTTPS proxy gateway running on Docker.

## Overview

This proxy server acts as an intermediate gateway to forward API requests, helping to bypass network restrictions. It supports both HTTP and HTTPS (via CONNECT tunneling) protocols.

## Quick Start

```bash
# Build and run with docker-compose
docker-compose up -d

# Or build and run manually
docker build -t gateway-proxy .
docker run -d -p 8080:8080 gateway-proxy
```

## Configuration

Configure via environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| PROXY_PORT | 8080 | Port the proxy listens on |
| PROXY_HOST | 0.0.0.0 | Host address to bind |
| PROXY_TIMEOUT | 30000 | Request timeout in milliseconds |
| LOG_LEVEL | info | Logging level (error, warn, info, debug) |
| PROXY_USER | (empty) | Username for Basic Auth (optional) |
| PROXY_PASS | (empty) | Password for Basic Auth (optional) |

Copy `.env.example` to `.env` and modify as needed.

## Authentication

The proxy supports optional Basic Authentication. To enable it, set both `PROXY_USER` and `PROXY_PASS` environment variables. If either is empty, authentication is disabled.

```bash
# Enable authentication
PROXY_USER=myuser
PROXY_PASS=mypassword
```

## Usage

Configure your application to use the proxy:

```bash
# Without authentication
export http_proxy=http://localhost:8080
export https_proxy=http://localhost:8080

# With authentication
export http_proxy=http://myuser:mypassword@localhost:8080
export https_proxy=http://myuser:mypassword@localhost:8080

# Test with curl
curl -x http://localhost:8080 http://httpbin.org/ip
curl -x http://myuser:mypassword@localhost:8080 https://httpbin.org/ip
```

## Architecture

```
Client -> Gateway Proxy (Docker) -> Target API Server
```

### HTTP Requests
The proxy receives HTTP requests and forwards them to the target server, relaying the response back to the client.

### HTTPS Requests
For HTTPS, the proxy uses the HTTP CONNECT method to establish a TCP tunnel. The client then performs TLS handshake directly with the target server through this tunnel.

## Health Check

The container includes a health check that verifies the proxy is listening on port 8080.

## Stopping

```bash
docker-compose down
```

