# Setup Guide

This guide provides detailed instructions for setting up and running the Gateway Proxy.

## Prerequisites

### Required Software

1. **Docker** (version 20.10 or higher)
   - [Install Docker](https://docs.docker.com/get-docker/)
   - Verify installation: `docker --version`

2. **Docker Compose** (version 2.0 or higher)
   - Usually included with Docker Desktop
   - Verify installation: `docker-compose --version`

### System Requirements

- **OS**: Linux, macOS, or Windows with Docker support
- **Memory**: Minimum 256MB RAM
- **Disk**: Minimum 100MB free space
- **Network**: Outbound internet access

## Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/duogxaolin/gateway-proxy.git
cd gateway-proxy
```

### Step 2: Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your preferred settings:

```bash
# Proxy Configuration
PROXY_PORT=8080
PROXY_TIMEOUT=30000
LOG_LEVEL=info

# Authentication (optional - leave empty to disable)
PROXY_USER=
PROXY_PASS=
```

### Step 3: Build the Docker Image

```bash
docker-compose build
```

Or manually:

```bash
docker build -t gateway-proxy .
```

## Configuration Guide

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PROXY_PORT` | 8080 | Internal port (container listens on this) |
| `PROXY_HOST` | 0.0.0.0 | Bind address (0.0.0.0 for all interfaces) |
| `PROXY_TIMEOUT` | 30000 | Request timeout in milliseconds |
| `LOG_LEVEL` | info | Log verbosity: error, warn, info, debug |
| `PROXY_USER` | (empty) | Basic Auth username |
| `PROXY_PASS` | (empty) | Basic Auth password |

### Authentication Setup

To enable authentication, set both `PROXY_USER` and `PROXY_PASS`:

```bash
PROXY_USER=admin
PROXY_PASS=your_secure_password
```

If either value is empty, authentication is disabled.

### Port Mapping

To expose the proxy on a different host port, modify `docker-compose.yml`:

```yaml
ports:
  - "3128:8080"  # Host port 3128 -> Container port 8080
```

## Running the Proxy

### Using Docker Compose (Recommended)

```bash
# Start in background
docker-compose up -d

# Start with logs visible
docker-compose up

# Rebuild and start
docker-compose up -d --build
```

### Using Docker Directly

```bash
# Basic run
docker run -d -p 8080:8080 --name gateway-proxy gateway-proxy

# With authentication
docker run -d -p 8080:8080 \
  -e PROXY_USER=admin \
  -e PROXY_PASS=secret \
  --name gateway-proxy gateway-proxy
```

### Verify the Proxy is Running

```bash
# Check container status
docker ps

# Check logs
docker-compose logs -f
# or
docker logs -f gateway-proxy
```

You should see output like:
```
[INFO] Proxy server running on 0.0.0.0:8080
[INFO] Timeout: 30000ms, Log level: info
[INFO] Authentication: disabled
```

## Testing the Proxy

### Test HTTP Requests

```bash
curl -x http://localhost:8080 http://httpbin.org/ip
```

### Test HTTPS Requests

```bash
curl -x http://localhost:8080 https://httpbin.org/ip
```

### Test with Authentication

```bash
curl -x http://admin:secret@localhost:8080 https://httpbin.org/ip
```

### Test from Applications

Set environment variables for your application:

```bash
export http_proxy=http://localhost:8080
export https_proxy=http://localhost:8080
export HTTP_PROXY=http://localhost:8080
export HTTPS_PROXY=http://localhost:8080
```

## Troubleshooting

### Container Won't Start

1. Check if port is already in use:
   ```bash
   netstat -an | grep 8080
   ```

2. Check Docker logs:
   ```bash
   docker-compose logs
   ```

3. Verify Docker is running:
   ```bash
   docker info
   ```

### Connection Refused

1. Verify container is running:
   ```bash
   docker ps | grep gateway-proxy
   ```

2. Check container health:
   ```bash
   docker inspect gateway-proxy | grep -A 10 Health
   ```

3. Test from inside container:
   ```bash
   docker exec -it gateway-proxy nc -z localhost 8080
   ```

### Authentication Failures

1. Verify credentials are set:
   ```bash
   docker exec gateway-proxy env | grep PROXY
   ```

2. Check logs for auth failures:
   ```bash
   docker-compose logs | grep "auth failed"
   ```

3. Ensure both PROXY_USER and PROXY_PASS are set

### Timeout Errors

1. Increase timeout value:
   ```bash
   PROXY_TIMEOUT=60000
   ```

2. Check target server accessibility:
   ```bash
   docker exec gateway-proxy nc -z -w5 target-host 443
   ```

### Debug Mode

Enable debug logging for more information:

```bash
LOG_LEVEL=debug docker-compose up
```

## Stopping the Proxy

```bash
# Using Docker Compose
docker-compose down

# Using Docker
docker stop gateway-proxy
docker rm gateway-proxy
```

