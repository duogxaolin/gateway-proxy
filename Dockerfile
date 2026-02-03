FROM node:18-alpine

WORKDIR /app

COPY package.json ./

RUN npm install --production

COPY src/ ./src/

ENV PROXY_PORT=8080
ENV PROXY_HOST=0.0.0.0
ENV PROXY_TIMEOUT=30000
ENV LOG_LEVEL=info

EXPOSE 8080

USER node

CMD ["npm", "start"]

