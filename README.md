# Gateway Proxy

A lightweight, Docker-based HTTP/HTTPS proxy gateway designed to forward API requests and help bypass network restrictions.

## Features

- **HTTP/HTTPS Proxy Support** - Handles both HTTP requests and HTTPS tunneling (CONNECT method)
- **Optional Authentication** - Basic Auth support with configurable username/password
- **Docker Ready** - Runs in a lightweight Alpine-based container
- **Easy Configuration** - All settings via environment variables
- **Health Checks** - Built-in container health monitoring
- **Graceful Shutdown** - Proper handling of SIGTERM/SIGINT signals
- **Configurable Timeouts** - Adjustable request timeout settings
- **Logging Levels** - Configurable log verbosity (error, warn, info, debug)

## Quick Start

```bash
# Clone the repository
git clone https://github.com/duogxaolin/gateway-proxy.git
cd gateway-proxy

# Start with Docker Compose
docker-compose up -d

# Or build and run manually
docker build -t gateway-proxy .
docker run -d -p 8080:8080 gateway-proxy
```

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `PROXY_PORT` | 8080 | Port the proxy listens on |
| `PROXY_HOST` | 0.0.0.0 | Host address to bind |
| `PROXY_TIMEOUT` | 30000 | Request timeout in milliseconds |
| `LOG_LEVEL` | info | Logging level (error, warn, info, debug) |
| `PROXY_USER` | (empty) | Username for Basic Auth (optional) |
| `PROXY_PASS` | (empty) | Password for Basic Auth (optional) |

Copy `.env.example` to `.env` and modify as needed:

```bash
cp .env.example .env
```

## Usage Examples

### Without Authentication

```bash
# Set proxy environment variables
export http_proxy=http://localhost:8080
export https_proxy=http://localhost:8080

# Test with curl
curl -x http://localhost:8080 http://httpbin.org/ip
curl -x http://localhost:8080 https://httpbin.org/ip
```

### With Authentication

First, enable authentication by setting environment variables:

```bash
# In .env file or docker-compose environment
PROXY_USER=myuser
PROXY_PASS=mypassword
```

Then use the proxy with credentials:

```bash
# Set proxy with credentials
export http_proxy=http://myuser:mypassword@localhost:8080
export https_proxy=http://myuser:mypassword@localhost:8080

# Test with curl
curl -x http://myuser:mypassword@localhost:8080 https://httpbin.org/ip
```

## Docker Commands

```bash
# Build the image
docker build -t gateway-proxy .

# Run with default settings
docker run -d -p 8080:8080 --name gateway-proxy gateway-proxy

# Run with custom configuration
docker run -d -p 3128:8080 \
  -e PROXY_TIMEOUT=60000 \
  -e LOG_LEVEL=debug \
  -e PROXY_USER=admin \
  -e PROXY_PASS=secret \
  --name gateway-proxy gateway-proxy

# View logs
docker logs -f gateway-proxy

# Stop the proxy
docker stop gateway-proxy

# Remove the container
docker rm gateway-proxy
```

### Docker Compose

```bash
# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down

# Rebuild and start
docker-compose up -d --build
```

## Architecture

```
Client Request -> Gateway Proxy (Docker) -> Target API Server
                       |
                  [Auth Check]
                  [Logging]
                  [Timeout Handling]
```

- **HTTP Requests**: The proxy forwards HTTP requests directly to the target server
- **HTTPS Requests**: Uses HTTP CONNECT to establish a TCP tunnel for secure connections

## Documentation

- [Setup Guide](docs/SETUP.md) - Detailed installation and configuration instructions
- [API Documentation](docs/README.md) - Technical reference

## License

MIT

