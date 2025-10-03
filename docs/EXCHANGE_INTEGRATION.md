# 🏦 Exchange Integration Guide

## Overview

This guide covers how to integrate additional exchanges, troubleshoot common API issues, and optimize exchange data collection.

## 📡 Adding New Exchanges

### Step 1: Create Exchange Adapter

Create a new adapter in `src/exchanges/adapters/NewExchangeAdapter.ts`:

```typescript
import { ExchangeAdapter, Ticker } from '../../types/index.js';

export class NewExchangeAdapter implements ExchangeAdapter {
  public name: string = 'newexchange';
  private connected: boolean = false;

  async connect(): Promise<void> {
    try {
      // Test API connectivity
      const response = await fetch('https://api.newexchange.com/ping');
      if (response.ok) {
        this.connected = true;
        console.log('✅ Connected to NewExchange');
      } else {
        throw new Error(`API ping failed: ${response.status}`);
      }
    } catch (error) {
      this.connected = false;
      throw error;
    }
  }

  async getTickers(): Promise<Ticker[]> {
    if (process.env.USE_MOCK_DATA === 'true') {
      return this.generateMockTickers();
    }

    if (!this.connected) {
      throw new Error('NewExchange is not connected');
    }

    try {
      const response = await fetch('https://api.newexchange.com/tickers');
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      return data.tickers
        .filter((item: any) => item.symbol.endsWith('USDT'))
        .slice(0, 10)
        .map((item: any) => ({
          symbol: item.symbol.replace('-', '/'),
          bid: parseFloat(item.bidPrice),
          ask: parseFloat(item.askPrice),
          timestamp: Date.now(),
          exchange: 'newexchange',
          volume: parseFloat(item.volume24h)
        }));
        
    } catch (error) {
      console.error('NewExchange API error:', error);
      return this.generateMockTickers();
    }
  }

  private generateMockTickers(): Ticker[] {
    return ['BTC/USDT', 'ETH/USDT', 'BNB/USDT'].map(symbol => ({
      symbol,
      bid: 100 + Math.random() * 10,
      ask: 100 + Math.random() * 10,
      timestamp: Date.now(),
      exchange: 'newexchange',
      volume: Math.random() * 1000000
    }));
  }

  disconnect(): void {
    this.connected = false;
  }

  isConnected(): boolean {
    return this.connected;
  }
}
```

### Step 2: Register in ExchangeManager

Update `src/exchanges/ExchangeManager.ts`:

```typescript
import { NewExchangeAdapter } from './adapters/NewExchangeAdapter.js';

export class ExchangeManager {
  // ... existing code ...

  private getExchangeConfigs(): ExchangeConfig[] {
    return [
      // ... existing exchanges ...
      {
        name: ExchangeName.NEWEXCHANGE,
        apiKey: process.env.NEWEXCHANGE_API_KEY || '',
        apiSecret: process.env.NEWEXCHANGE_API_SECRET || '',
        enableRateLimit: true,
        rateLimit: 100
      }
    ];
  }

  private createAdapter(config: ExchangeConfig): ExchangeAdapter {
    switch (config.name) {
      // ... existing cases ...
      case ExchangeName.NEWEXCHANGE:
        return new NewExchangeAdapter();
      default:
        throw new Error(`Unsupported exchange: ${config.name}`);
    }
  }
}
```

### Step 3: Update Types

Add to `src/types/index.ts`:

```typescript
export enum ExchangeName {
  BINANCE = 'binance',
  OKX = 'okx',
  BYBIT = 'bybit',
  NEWEXCHANGE = 'newexchange'  // Add new exchange
}
```

## 🔧 API Authentication

### Public Endpoints (No Authentication)

Most exchanges provide public endpoints for ticker data:

```typescript
// Example: Binance public tickers
const response = await fetch('https://api.binance.com/api/v3/ticker/24hr');
```

### Private Endpoints (API Keys Required)

For advanced features like order book data or authenticated endpoints:

```typescript
class AuthenticatedExchangeAdapter {
  private apiKey: string;
  private apiSecret: string;

  constructor(config: ExchangeConfig) {
    this.apiKey = config.apiKey;
    this.apiSecret = config.apiSecret;
  }

  async fetchWithAuth(url: string, method: string = 'GET'): Promise<Response> {
    const signature = this.generateSignature(url, method);
    const headers = {
      'X-API-KEY': this.apiKey,
      'X-SIGNATURE': signature,
      'Content-Type': 'application/json'
    };

    return fetch(url, { method, headers });
  }

  private generateSignature(url: string, method: string): string {
    // Implementation depends on exchange
    // Usually HMAC-SHA256 with secret key
    return crypto.createHmac('sha256', this.apiSecret)
      .update(url + method)
      .digest('hex');
  }
}
```

## 🚨 Common API Issues

### 1. Rate Limiting

**Problem**: "429 Too Many Requests" errors

**Solutions**:
```typescript
class RateLimitedAdapter {
  private requestCount = 0;
  private resetTime = 0;

  async requestWithRateLimit<T>(fn: () => Promise<T>): Promise<T> {
    if (this.requestCount >= this.rateLimit && Date.now() < this.resetTime) {
      const delay = this.resetTime - Date.now();
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    return fn().then(result => {
      this.requestCount++;
      if (this.requestCount >= this.rateLimit) {
        this.resetTime = Date.now() + 60000; // 1 minute
        this.requestCount = 0;
      }
      return result;
    });
  }
}
```

### 2. Network Timeouts

**Problem**: Requests hanging or timing out

**Solutions**:
```typescript
async function fetchWithTimeout(url: string, timeout: number = 10000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, { 
      signal: controller.signal 
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}
```

### 3. Data Format Variations

**Problem**: Different exchanges return different data formats

**Solutions**:
```typescript
interface ExchangeDataParser {
  symbol: (raw: any) => string;
  bid: (raw: any) => number;
  ask: (raw: any) => number;
  volume: (raw: any) => number;
}

const parsers: Record<string, ExchangeDataParser> = {
  binance: {
    symbol: (d: any) => d.symbol,
    bid: (d: any) => parseFloat(d.bidPrice),
    ask: (d: any) => parseFloat(d.askPrice),
    volume: (d: any) => parseFloat(d.volume)
  },
  okx: {
    symbol: (d: any) => d.instId.replace('-', '/'),
    bid: (d: any) => parseFloat(d.bidPx),
    ask: (d: any) => parseFloat(d.askPx),
    volume: (d: any) => parseFloat(d.vol24h)
  },
  bybit: {
    symbol: (d: any) => d.symbol.replace('USDT', '/USDT'),
    bid: (d: any) => parseFloat(d.bid1Price),
    ask: (d: any) => parseFloat(d.ask1Price),
    volume: (d: any) => parseFloat(d.volume24h)
  }
};
```

### 4. Price Data Validation

**Problem**: Invalid or unrealistic price data

**Solutions**:
```typescript
function validatePriceData(tickers: Ticker[]): Ticker[] {
  return tickers.filter(ticker => {
    // Basic validation checks
    return ticker.bid > 0 &&
           ticker.ask > 0 &&
           ticker.ask >= ticker.bid &&
           ticker.volume >= 0 &&
           ticker.timestamp > (Date.now() - 86400000); // Max 24h old
  });
}
```

## 📊 Performance Optimization

### 1. Concurrent Requests

```typescript
async function fetchAllExchanges(exchanges: ExchangeAdapter[]): Promise<Map<string, Ticker[]>> {
  const promises = exchanges.map(async (exchange) => {
    try {
      const tickers = await exchange.getTickers();
      return { exchange: exchange.name, tickers };
    } catch (error) {
      console.error(`${exchange.name} failed:`, error);
      return { exchange: exchange.name, tickers: [] };
    }
  });

  const results = await Promise.allSettled(promises);
  const tickerMap = new Map();

  results.forEach(result => {
    if (result.status === 'fulfilled') {
      tickerMap.set(result.value.exchange, result.value.tickers);
    }
  });

  return tickerMap;
}
```

### 2. Caching Strategy

```typescript
class ExchangeCache {
  private cache = new Map<string, { data: Ticker[], timestamp: number }>();
  private ttl = 30000; // 30 seconds

  get(exchange: string): Ticker[] | null {
    const cached = this.cache.get(exchange);
    if (!cached || Date.now() - cached.timestamp > this.ttl) {
      return null;
    }
    return cached.data;
  }

  set(exchange: string, data: Ticker[]): void {
    this.cache.set(exchange, {
      data,
      timestamp: Date.now()
    });
  }

  clear(): void {
    this.cache.clear();
  }
}
```

### 3. Error Recovery

```typescript
class RobustExchangeAdapter {
  private retryCount = 0;
  private maxRetries = 3;

  async getTickersWithRetry(): Promise<Ticker[]> {
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await this.getTickers();
      } catch (error) {
        if (attempt === this.maxRetries) {
          console.error(`All ${this.maxRetries} attempts failed for ${this.name}`);
          return this.generateMockTickers();
        }
        
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        console.log(`Attempt ${attempt + 1} failed, retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    return [];
  }
}
```

## 🧪 Testing Exchange Integration

### Unit Tests

```typescript
import { NewExchangeAdapter } from './NewExchangeAdapter.js';

describe('NewExchangeAdapter', () => {
  let adapter: NewExchangeAdapter;

  beforeEach(() => {
    adapter = new NewExchangeAdapter();
  });

  test('should parse ticker data correctly', async () => {
    // Mock API response
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        tickers: [
          {
            symbol: 'BTC-USDT',
            bidPrice: '42500.00',
            askPrice: '42501.00',
            volume24h: '1000'
          }
        ]
      })
    });

    const tickers = await adapter.getTickers();
    
    expect(tickers).toHaveLength(1);
    expect(tickers[0].symbol).toBe('BTC/USDT');
    expect(tickers[0].bid).toBe(42500);
    expect(tickers[0].ask).toBe(42501);
  });

  test('should handle API errors gracefully', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('API Error'));

    const tickers = await adapter.getTickers();
    
    expect(tickers).toBeTruthy();
    expect(tickers).toHaveLength(3); // Mock data length
  });
});
```

### Integration Tests

```bash
# Run exchange-specific tests
npm run test:exchanges

# Test specific exchange
npm run test:exchange -- --exchange=newexchange

# Performance benchmark
npm run test:performance
```

## 📋 Exchange Comparison

| Exchange | Public API | Rate Limit | Features | Documentation |
|----------|------------|------------|----------|---------------|
| Binance | ✅ | 1200/min | Spot, Futures | [docs.binance.us](https://docs.binance.us/) |
| OKX | ✅ | 20/sec | Spot, Derivatives | [okx.com/api-docs](https://www.okx.com/docs-v5/en/) |
| Bybit | ✅ | 120/min | Spot, Derivatives | [bybit.com/docs](https://bybit-exchange.github.io/docs/) |
| KuCoin | ✅ | 30/sec | Spot, Futures | [docs.kucoin.com](https://docs.kucoin.com/) |
| Gate.io | ✅ | 100/sec | Spot, Futures | [gate.io/api-docs](https://www.gate.io/docs/developers/apiv4/) |
| MEXC | ✅ | 10/sec | Spot, Futures | [mexcdevelop.github.io](https://mexcdevelop.github.io/apidocs/) |

## 🔗 Useful Resources

### Exchange APIs
- [Binance API Docs](https://binance-docs.github.io/apidocuments/)
- [OKX API Docs](https://www.okx.com/docs-v5/en/)
- [Bybit API Docs](https://bybit-exchange.github.io/docs/)

### Testing Tools
- [Postman Collections](https://www.postman.com/) for API testing
- [Curl commands](https://curl.se/) for command-line testing
- [Exchange API Status Pages](https://status.binance.com/) for monitoring

### Community
- [Exchange Developer Discord](https://discord.gg/trading-bots)
- [GitHub Issues](https://github.com/motivatedwig-art/simplified-crypto-arbitrage-bot/issues)
- [Telegram Group](t.me/crypto_arbitrage_devs)
