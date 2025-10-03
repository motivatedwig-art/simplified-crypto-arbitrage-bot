# 🚨 Common Issues & Solutions

Based on real-world usage patterns and issues encountered when running the simplified crypto arbitrage bot.

## 🔥 Critical Issues

### Issue #1: Bot Stops Responding After 24 Hours

**Symptoms**: 
- Bot works fine initially
- Stops responding to commands after running continuously
- Telegram API errors in logs

**Root Cause**: 
Telegram polling connections can timeout or get blocked by network providers.

**Solutions**:
```typescript
// Add connection health monitoring
class HealthMonitor {
  constructor(private bot: TelegramBot) {
    setInterval(() => this.checkHealth(), 300000); // Every 5 minutes
  }

  async checkHealth() {
    try {
      await this.bot.getMe();
      console.log('✅ Bot health check passed');
    } catch (error) {
      console.log('❌ Bot health check failed, restarting...');
      await this.restartBot();
    }
  }

  async restartBot() {
    this.bot.stopPolling();
    await new Promise(resolve => setTimeout(resolve, 5000));
    this.bot.startPolling();
  }
}
```

### Issue #2: Exchange APIs Return Empty Data

**Symptoms**:
- No arbitrage opportunities found
- Exchange status shows "connected" but no tickers
- Silent failures in exchange adapters

**Root Cause**: 
Many exchanges have changed their API endpoints or added new security measures.

**Solutions**:
```typescript
// Enhanced error logging and fallbacks
async getTickers(): Promise<Ticker[]> {
  try {
    const response = await fetch('https://api.binance.com/api/v3/ticker/24hr');
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data) || data.length === 0) {
      console.warn(`${this.name}: Received empty or invalid data`);
      return this.generateMockTickers();
    }
    
    console.log(`${this.name}: Received ${data.length} tickers`);
    return this.parseTickers(data);
    
  } catch (error) {
    console.error(`${this.name} API error:`, {
      message: error.message,
      url: this.getApiUrl(),
      timestamp: new Date().toISOString()
    });
    return this.generateMockTickers();
  }
}
```

### Issue #3: Database Gets Locked (SQLite)

**Symptoms**:
- "Database is locked" errors
- Application crashes during database writes
- Data corruption

**Root Cause**: 
Multiple processes trying to access the same SQLite file or unsafe concurrent access.

**Solutions**:
```typescript
// Database connection pooling and proper locking
import Database from 'better-sqlite3';

class SafeDatabaseManager {
  private db: Database.Database;
  
  constructor(path: string) {
    this.db = new Database(path, {
      timeout: 10000, // 10 second timeout
      verbose: process.env.DEBUG ? console.log : undefined
    });
    
    // Enable WAL mode for better concurrency
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('synchronous = NORMAL');
  }

  async transaction<T>(fn: () => T): Promise<T> {
    const stmt = this.db.transaction(fn);
    try {
      return stmt();
    } catch (error) {
      console.error('Database transaction failed:', error);
      throw error;
    }
  }
}
```

## 💡 Configuration Issues

### Issue #4: Environment Variables Not Loading

**Symptoms**:
- "TELEGRAM_BOT_TOKEN is required" error
- Default values being used instead of .env values
- Configuration not taking effect

**Solutions**:
```typescript
// Enhanced environment validation
import dotenv from 'dotenv';
import path from 'path';

class EnvironmentValidator {
  static validate() {
    // Load .env with custom path support
    const envPath = process.env.NODE_ENV === 'test' ? '.env.test' : '.env.local';
    dotenv.config({ path: path.resolve(process.cwd(), envPath) });
    
    const required = ['TELEGRAM_BOT_TOKEN'];
    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      console.error('❌ Missing required environment variables:');
      missing.forEach(key => console.error(`   - ${key}`));
      console.error('\n💡 Create a .env file with:');
      missing.forEach(key => console.error(`   ${key}=your_value_here`));
      process.exit(1);
    }
    
    console.log('✅ Environment variables validated');
  }
}
```

### Issue #5: Profit Threshold Too High

**Symptoms**:
- "No arbitrage opportunities found" 
- Bot finds opportunities but filters them all out
- Users complain about low activity

**Solutions**:
```typescript
// Dynamic profit threshold adjustment
class AdaptiveArbitrageCalculator {
  private minProfitThreshold: number;
  private adjustmentCount = 0;
  
  constructor(initialThreshold: number = 0.5) {
    this.minProfitThreshold = initialThreshold;
  }

  adjustThresholdForLowActivity(opportunitiesCount: number) {
    if (opportunitiesCount === 0 && this.adjustmentCount < 5) {
      const oldThreshold = this.minProfitThreshold;
      this.minProfitThreshold *= 0.8; // Reduce by 20%
      this.adjustmentCount++;
      
      console.log(`📉 Adjusted profit threshold: ${oldThreshold.toFixed(2)}% → ${this.minProfitThreshold.toFixed(2)}%`);
    }
  }

  resetThreshold() {
    this.minProfitThreshold = 0.5;
    this.adjustmentCount = 0;
  }
}
```

## 🌐 Network Issues

### Issue #6: Exchange API Timeouts

**Symptoms**:
- "Request timeout" errors
- Frequent connection failures
- Poor performance

**Solutions**:
```typescript
// Robust HTTP client with retries and timeouts
class RobustHttpClient {
  private retryConfig = {
    retries: 3,
    factor: 2,
    minTimeout: 1000,
    maxTimeout: 10000,
    randomize: true
  };

  async fetchWithRetry(url: string, options: RequestInit = {}): Promise<Response> {
    for (let attempt = 0; attempt <= this.retryConfig.retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        const response = await fetch(url, {
          ...options,
          signal: controller.signal
        });

        clearTimeout(timeoutId);
        return response;

      } catch (error) {
        if (attempt === this.retryConfig.retries) {
          throw new Error(`Max retries (${this.retryConfig.retries}) exceeded: ${error.message}`);
        }

        const delay = Math.min(
          this.retryConfig.minTimeout * Math.pow(this.retryConfig.factor, attempt),
          this.retryConfig.maxTimeout
        );

        console.log(`Attempt ${attempt + 1} failed, retrying in ${delay}ms: ${error.message}`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
}
```

### Issue #7: CORS Issues in Web App

**Symptoms**:
- Frontend can't connect to API
- Browser shows CORS errors
- Web interface not loading data

**Solutions**:
```typescript
// Enhanced CORS configuration
import cors from 'cors';

const corsOptions = {
  origin: function (origin: string, callback: Function) {
    const allowedOrigins = [
      process.env.WEBAPP_URL,
      'https://*.telegram.org',
      'http://localhost:3000',
      /^https:\/\/.*\.vercel\.app$/,
      /^https:\/\/.*\.railway\.app$/
    ];

    if (!origin || allowedOrigins.some(allowed => 
      typeof allowed === 'string' ? origin === allowed : allowed.test(origin)
    )) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
```

## 📱 Telegram Bot Issues

### Issue #8: Bot Commands Not Showing in Telegram

**Symptoms**:
- Commands don't appear in bot menu
- Users have to manually type /start
- Bot doesn't respond to button presses

**Solutions**:
```typescript
// Comprehensive bot setup
class EnhancedTelegramBot {
  async setupBot() {
    // Set commands menu
    await this.bot.setMyCommands([
      { command: 'start', description: '🚀 Start the bot' },
      { command: 'status', description: '📊 Check system status' },
      { command: 'top', description: '🏆 Show top opportunities' },
      { command: 'webapp', description: '🌐 Open web interface' },
      { command: 'help', description: '❓ Show help information' }
    ]);

    // Set bot description
    await this.bot.setMyDescription('Real-time crypto arbitrage opportunities');

    // Set commands scope
    await this.bot.setMyCommands([
      { command: 'start', description: '🚀 Start the bot' }
    ], {
      scope: {
        type: 'all_private_chats'
      }
    });

    console.log('✅ Bot configuration updated');
  }
}
```

### Issue #9: Message Flood Protection

**Symptoms**:
- Bot gets rate limited by Telegram
- Users receive "Message flooding" error
- Bot stops responding

**Solutions**:
```typescript
// Rate limiting and flood protection
class RateLimitedBot {
  private messageQueue: Array<{chatId: number, text: string, delay: number}> = [];
  private isProcessing = false;
  
  async sendMessage(chatId: number, text: string, options: any = {}) {
    this.messageQueue.push({ chatId, text, options });
    this.processQueue();
  }

  private async processQueue() {
    if (this.isProcessing || this.messageQueue.length === 0) return;
    
    this.isProcessing = true;
    
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift()!;
      
      try {
        await this.bot.sendMessage(message.chatId, message.text, message.options);
        
        // Minimum delay between messages
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        if (error.message.includes('flood')) {
          // Wait longer for flood protection
          await new Promise(resolve => setTimeout(resolve, 5000));
          this.messageQueue.unshift(message); // Re-queue the message
          break;
        }
        
        console.error('Failed to send message:', error);
      }
    }
    
    this.isProcessing = false;
  }
}
```

## 🔧 Performance Issues

### Issue #10: Memory Leaks

**Symptoms**:
- Memory usage grows over time
- Application eventually crashes
- Poor performance after extended running

**Solutions**:
```typescript
// Memory monitoring and cleanup
class MemoryManager {
  private cleanupInterval: NodeJS.Timeout;

  startMonitoring() {
    this.cleanupInterval = setInterval(() => {
      this.performCleanup();
      this.logMemoryUsage();
    }, 60000); // Every minute
  }

  private performCleanup() {
    // Force garbage collection if available
    if (global.gc) {
      global.gc();
    }

    // Remove old cached data
    if (Math.random() < 0.1) { // 10% chance
      this.clearOldCache();
    }
  }

  private logMemoryUsage() {
    const usage = process.memoryUsage();
    const memoryUsedMB = Math.round(usage.heapUsed / 1024 / 1024);
    
    if (memoryUsedMB > 500) {
      console.warn(`⚠️ High memory usage: ${memoryUsedMB}MB`);
    }
  }

  stop() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }
}
```

## 🛠️ Diagnostic Tools

### Quick Diagnostic Script

Create `diagnose.js`:

```javascript
#!/usr/bin/env node

async function diagnose() {
  console.log('🔍 Crypto Arbitrage Bot Diagnostic Tool\n');

  // Check environment
  console.log('📋 Environment Check:');
  console.log(`  Node.js: ${process.version}`);
  console.log(`  NODE_ENV: ${process.env.NODE_ENV || 'not set'}`);
  console.log(`  Platform: ${process.platform}`);
  console.log(`  Memory: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`);

  // Check dependencies
  console.log('\n📦 Dependencies Check:');
  try {
    require('dotenv');
    console.log('  ✅ dotenv');
  } catch (e) {
    console.log('  ❌ dotenv');
  }

  // Check environment variables
  console.log('\n🔑 Environment Variables:');
  const required = ['TELEGRAM_BOT_TOKEN'];
  required.forEach(key => {
    console.log(`  ${key}: ${process.env[key] ? '✅ Set' : '❌ Missing'}`);
  });

  // Test network connectivity
  console.log('\n🌐 Network Connectivity:');
  try {
    const response = await fetch('https://api.binance.com/api/v3/ping');
    console.log('  ✅ Binance API');
  } catch (e) {
    console.log('  ❌ Binance API');
  }

  console.log('\n✅ Diagnostic complete');
}

diagnose().catch(console.error);
```

### Issue Reporting Template

When reporting issues, include:

```
## Issue Report

**Environment**:
- Node.js version: 
- Operating System: 
- Bot version: 

**Problem Description**:
- What happened?
- What did you expect to happen?
- When did this occur?

**Steps to Reproduce**:
1. 
2. 
3. 

**Logs**:
```
[paste relevant logs]
```

**Additional Info**:
- Have you tried restarting?
- Are you using mock data?
- Which exchanges are enabled?
```
