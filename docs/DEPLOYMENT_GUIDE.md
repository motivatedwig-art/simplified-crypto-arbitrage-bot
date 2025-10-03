# 🚀 Deployment Guide

## 📦 Quick Deploy Options

### 1. Railway Deployment (Recommended)
Railway provides instant deployments with automatic builds.

#### Setup Steps:
1. **Connect Repository**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli
   
   # Login
   railway login
   
   # Deploy
   railway deploy
   ```

2. **Environment Variables**
   ```env
   TELEGRAM_BOT_TOKEN=your_bot_token
   PORT=3000
   NODE_ENV=production
   USE_MOCK_DATA=false
   ```

3. **Railway Configuration** (`railway.tomal`):
   ```toml
   [build]
   builder = "NIXPACKS"
   
   [deploy]
   startCommand = "npm start"
   healthcheckPath = "/api/health"
   
   [env]
   PORT = "3000"
   ```

### 2. Vercel Deployment

#### Step-by-step:
1. **Prepare for Vercel**
   ```bash
   # Install Vercel CLI
   npm install -g vercel
   
   # Deploy
   vercel --prod
   ```

2. **Vercel Configuration** (`vercel.json`):
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "dist/index.js",
         "use": "@vercel/node",
         "config": {
           "includeFiles": ["dist/**"]
         }
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "/dist/$1"
       }
     ],
     "env": {
       "NODE_ENV": "production"
     }
   }
   ```

### 3. Docker Deployment

#### Dockerfile:
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application<｜tool▁calls▁begin｜>J
RUN npm run build

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

# Start the application
CMD ["npm", "start"]
```

#### Docker Compose (`docker-compose.yml`):
```yaml
version: '3.8'

services:
  crypto-arbitrage:
    build: .
    ports:
      - "3000:3000"
    environment:
      - TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}
      - NODE_ENV=production
      - USE_MOCK_DATA=false
    volumes:
      - ./database.sqlite:/app/database.sqlite
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

#### Build and Run:
```bash
# Build image
docker build -t crypto-arbitrage .

# Run container
docker run -p 3000:3000 --env-file .env crypto-arbitrage

# Or with compose
docker-compose up -d
```

### 4. Heroku Deployment

#### Steps:
1. **Create Procfile**:
   ```
   web: npm start
   ```

2. **Install Heroku CLI**:
   ```bash
   # Install client
   curl https://cli-assets.heroku.com/install.sh | sh
   
   # Login
   heroku login
   
   #.Create app
   heroku create your-app-name
   
   # Set environment variables
   heroku config:set TELEGRAM_BOT_TOKEN=your_token
   heroku config:set NODE_ENV=production
   
   # Deploy
   git push heroku main
   ```

3. **Heroku Configuration** (`app.json`):
   ```json
   {
     "name": "Crypto Arbitrage Bot",
     "description": "Real-time cryptocurrency arbitrage detection",
     "repository": "https://github.com/motivatedwig-art/simplified-crypto-arbitrage-bot",
     "keywords": ["crypto", "arbitrage", "telegram", "bot"],
     "env": {
       "TELEGRAM_BOT_TOKEN": {
         "description": "Telegram bot token",
         "required": true
       },
       "PORT": {
         "description": "Port number",
         "value": "3000"
       }
     },
     "buildpacks": [
       {
         "url": "heroku/nodejs"
       }
     ]
   }
   ```

## 🔧 Environment Configuration

### Production Environment Variables
```env
# Required
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
NODE_ENV=production

# Optional
PORT=3000
WEBAPP_URL=https://your-domain.com
MIN_PROFIT_THRESHOLD=0.5
MAX_PROFIT_THRESHOLD=10
UPDATE_INTERVAL=30000

# Database
DATABASE_PATH=/data/database.sqlite

# Exchange APIs (optional)
BINANCE_API_KEY=your_key
BINANCE_API_SECRET=your_secret
OKX_API_KEY=your_key
OKX_API_SECRET=your_secret
BYBIT_API_KEY=your_key
BYBIT_API_SECRET=your_secret

# Development
USE_MOCK_DATA=false
DEBUG=false
LOG_LEVEL=info
```

### Staging Environment
```env
NODE_ENV=staging
USE_MOCK_DATA=true
DEBUG=true
LOG_LEVEL=debug
```

## 📊 Monitoring and Health Checks

### Health Check Endpoint
```typescript
// Health check implementation
app.get('/api/health', async (req, res) => {
  const health = {
    status: 'OK',
    timestamp: Date.now(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    exchanges: await getExchangeStatus(),
    database: await checkDatabase()
  };
  
  res.json(health);
});
```

### Monitoring Setup
```javascript
// Monitoring configuration
const monitoring = {
  // Uptime monitoring
  uptime: process.uptime(),
  
  // Memory usage
  memory: () => {
    const usage = process.memoryUsage();
    return {
      rss: Math.round(usage.rss / 1024 / 1024),
      heapUsed: Math.round(usage.heapUsed / 1024 / 1024),
      heapTotal: Math.round(usage.heapTotal / 1024 / 1024)
    };
  },
  
  // Exchange status
  exchanges: () => {
    return exchangeManager.getConnectivityStatus();
  }
};
```

### Logging Configuration
```typescript
// Production logging
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'crypto-arbitrage-bot' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console()
  ]
});
```

## 🔒 Security Considerations

### Environment Security
```typescript
// Security middleware
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);
```

### Database Security
```typescript
// Database security measures
const dbSecurity = {
  // Connection string encryption
  connectionString: process.env.PG_CONNECTION_STRING,
  
  // Query sanitization
  sanitizeQuery: (query: string) => {
    return query.replace(/[';]/g, '');
  },
  
  // Backup configuration
  backup: {
    interval: 'daily',
    retention: '7days',
    location: '/backups/'
  }
};
```

## 📱 Telegram Bot Setup

### Bot Commands Registration
```typescript
// Telegram bot setup commands
const commands = [
  { command: 'start', description: 'Start the bot' },
  { command: 'status', description: 'Check system status' },
  { command: 'top', description: 'Show top opportunities' },
  { command: 'webapp', description: 'Open web interface' },
  { command: 'health', description: 'System health check' },
  { command: 'version', description: 'Bot version info' }
];

// Register commands
await bot.setMyCommands(commands);
```

### Webhook vs Polling
```typescript
// For production, use webhooks instead of polling
if (process.env.NODE_ENV === 'production') {
  const webhookUrl = process.env.WEBHOOK_URL || `${process.env.WEBAPP_URL}/api/webhook`;
  await bot.setWebHook(webhookUrl);
  
  // Handle webhooks
  app.post('/api/webhook', (req, res) => {
    bot.processUpdate(req.body);
    res.sendStatus(200);
  });
}
```

## 📈 Performance Optimization

### Production Build Optimization
```json
// package.json scripts for production
{
  "scripts": {
    "build": "npm run build:backend && npm run build:frontend",
    "build:backend": "tsc -p tsconfig.json",
    "build:frontend": "vite build",
    "start": "node dist/index.js",
    "dev": "tsx watch src/index.ts",
    "production": "NODE_ENV=production npm start",
    "pm2": "pm2 start ecosystem.config.js"
  }
}
```

### PM2 Configuration (`ecosystem.config.js`):
```javascript
module.exports = {
  apps: [{
    name: 'crypto-arbitrage-bot',
    script: 'dist/index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

## 🧪 Testing Deployment

### Pre-deployment Testing
```bash
# Test scripts
npm test
npm run test:integration
npm run test:e2e

# Security scan
npm audit
```

### Post-deployment Verification
```bash
# Health checks
curl https://your-domain.com/api/health
curl https://your-domain.com/api/opportunities

# Bot testing
# Send /start command to your bot
# Verify web interface loads correctly
```

### Rollback Procedures
```bash
# Quick rollback with Railway
railway rollback

# Docker rollback
docker-compose down
docker-compose up -d previous-version

# Git rollback
git revert HEAD
git push origin main
```
