# ---- Build/runtime image ----
FROM node:18-alpine

WORKDIR /usr/src/app

# Install dependencies first (better layer caching)
COPY package.json ./
RUN npm install --omit=dev

# Copy application code
COPY . .

# ECS/ALB will route traffic to this port (matches PORT env below)
ENV PORT=80
EXPOSE 80

# Basic container healthcheck (optional but useful)
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:80/health || exit 1

CMD ["node", "app.js"]
