# Build context is apps/agent-worker, after `bun run build` wrote dist/.
FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl ripgrep git && rm -rf /var/lib/apt/lists/*
ARG DOLPHIN_AGENT_VERSION
ARG DOLPHIN_AGENT_SHA256
RUN curl -fsSL -o /tmp/dolphinagent.tar.gz "https://github.com/Nicoo01x/dolphin-agent/releases/download/v${DOLPHIN_AGENT_VERSION}/dolphinagent-${DOLPHIN_AGENT_VERSION}-linux-x64.tar.gz" \
 && echo "${DOLPHIN_AGENT_SHA256}  /tmp/dolphinagent.tar.gz" | sha256sum -c - \
 && tar -xzf /tmp/dolphinagent.tar.gz -C /opt && rm /tmp/dolphinagent.tar.gz \
 && /opt/dolphinagent/dolphinagent --version
WORKDIR /app
COPY container/package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY dist ./dist
ENV NODE_ENV=production DOLPHIN_AGENT_BIN=/opt/dolphinagent/dolphinagent AGENT_WORK_ROOT=/tmp/agent-sessions PORT=8080
USER node
CMD ["node", "dist/main.js"]
