# 📡 API Documentation

## Exchange APIs Integration

### 🔗 Supported Exchange APIs

#### Binance API
```typescript
// Base URL: https://api.binance.com/api/v3
// Public endpoints (no API key required)
GET /ping                              // Test connectivity
GET /ticker/24hr                       // 24hr ticker price/statistics
GET /exchangeInfo                       // Exchange info

// Data format example:
{
  "symbol": "BTCUSDT",
  "priceChange": "162.80",
  "priceChangePercent": "0.3847",
  "weightedAvgPrice": "42343.65",
  "prevClosePrice": "42380.50",
  "lastPrice": "42543.30",
  "lastQty": "0.00000000",
  "bidPrice": "42543.30",
  "bidQty": "0.00000000",
  "askPrice": "42543.40",
  "askQty": "25.00000000",
  "openPrice": "42380.50",
  "highPrice": "44643.25",
  "lowPrice": "40294.60",
  "volume": "10237.85",
  "quoteVolume": "433693235.72",
  "openTime": 1623067200000,
  "closeTime": 1623153599999,
  "firstId": 123456789,
  "lastId": 987654321,
  "count": 123456
}
```

#### OKX API
```typescript
// Base URL: https://www.okx.com/api/v5/
// Public endpoints
GET /public/time                         // Server time
GET /market/tickers?instType=SPOT        // Spot trading pairs

// Data format example:
{
  "code": "0",
  "msg": "",
  "data": [
    {
      "instType": "SPOT",
      "instId": "BTC-USDT",
      "last": "42543.3",
      "lastSz": "0.00000001",
      "askPx": "42543.4",
      "askSz": "25",
      "bidPx": "42543.3",
      "bidSz": "5",
      "high24h": "44643.25",
      "low24h": "40294.60",
      "ts": "1623153600000",
      "volCcy24h": "433693235.72",
      "vol24h": "10237.85",
      "vwap24h": "42343.65"
    }
  ]
}
```

#### Bybit API
```typescript
// Base URL: https://api.bybit.com/
// Public endpoints
GET /v5/market/time                       // Server time
GET /v5/market/tickers?category=spot      // Spot tickers

// Data format example:
{
  "retCode": 0,
  "retMsg": "OK",
  "result": {
    "list": [
      {
        "symbol": "BTCUSDT",
        "bid1Price": "42543.3",
        "bid1Size": "0.00000001",
        "ask1Price": "42543.4",
        "ask1Size": "25",
        "lastPrice": "42543.3",
        "prevPrice24h": "42380.5",
        "price24hPcnt": "0.003847",
        "highPrice24h": "44643.25",
        "lowPrice24h": "40294.60",
        "turnover24h": "433693235.72",
        "volume24h": "10237.85",
        "nextFundingTime": "1623168000000",
        "fundingRate": "0.0001"
      }
    ]
  },
  "time": "1623153600000"
}
```

## 🔄 Internal API Endpoints

### Express Server Routes

#### GET /api/opportunities
Returns recent arbitrage opportunities

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "symbol": "BTC/USDT",
      "buyExchange": "Binance",
      "sellExchange": "OKX",
      "buyPrice": "42543.30",
      "sellPrice": "42560.50",
      "profitPercentage": "0.04",
      "profitAmount": "17.2",
      "volume": "1000.5",
      "timestamp": "1623153600000"
    }
  ]
}
```

#### GET /api/health
Health check endpoint

**Response:**
```json
{
  "status": "OK",
  "timestamp": 1623153600000
}
```

#### GET /
Serves the React application

## 📊 Data Models

### Ticker Interface
```typescript
interface Ticker {
  symbol: string;           // Trading pair (e.g., "BTC/USDT")
  bid: number;             // Best bid price
  ask: number;             // Best ask price
  timestamp: number;        // Unix timestamp
  exchange: string;        // Exchange identifier
  volume?: number;          // 24h trading volume (optional)
}
```

### ArbitrageOpportunity Interface
```typescript
interface ArbitrageOpportunity {
  symbol: string;           // Trading pair
  buyExchange: string;     // Exchange to buy from
  sellExchange: string;    // Exchange to sell to
  buyPrice: number;        // Buy price
  sellPrice: number;       // Sell price
  profitPercentage: number; // Profit percentage
  profitAmount: number;    // Absolute profit amount
  volume: number;          // Available volume
  timestamp: number;       // Discovery timestamp
}
```

## ⚡ WebSocket Integration (Future Enhancement)

### Real-time Price Updates
```typescript
// Binance WebSocket example
const ws = new WebSocket('wss://stream.binance.com:9443/ws/btcusdt@ticker');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Real-time price:', data.c);
};
```

### Connection Management
```typescript
class WebSocketManager {
  private connections: Map<string, WebSocket> = new Map();
  
  async connect(exchange: string, symbols: string[]) {
    // Implementation for real-time connections
  }
  
  disconnect(exchange: string) {
    // Clean disconnect
  }
}
```

## 🔐 API Key Management

### Environment Variables
```env
# Exchange API Keys (Optional - public data works without)
BINANCE_API_KEY=your_binance_api_key
BINANCE_API_SECRET=your_binance_secret

OKX_API_KEY=your_okx_api_key
OKX_API_SECRET=your_okx_secret
OKX_PASSPHRASE=your_okx_passphrase

BYBIT_API_KEY=your_bybit_api_key
BYBIT_API_SECRET=your_bybit_secret
```

### API Rate Limits
- **Binance**: 1200 requests per minute
- **OKX**: 100 requests per 2 seconds
- **Bybit**: 120 requests per minute

### Error Handling
```typescript
class APIError extends Error {
  constructor(
    public exchange: string,
    public code: number,
    public message: string,
    public retryAfter?: number
  ) {
    super(`[${exchange}] ${code}: ${message}`);
  }
}
```

## 📈 Performance Optimization

### Caching Strategy
```typescript
class PriceCache {
  private cache = new Map<string, {data: Ticker[], timestamp: number}>();
  private ttl = 30000; // 30 seconds
  
  get(key: string): Ticker[] | null {
    const item = this.cache.get(key);
    if (!item || Date.now() - item.timestamp > this.ttl) {
      return null;
    }
    return item.data;
  }
  
  set(key: string, data: Ticker[]) {
    this.cache.set(key, { data, timestamp: Date.now() });
  }
}
```

### Request Batching
```typescript
class RequestBatcher {
  private pending: Promise<any>[] = [];
  
  async batch<T>(requests: Promise<T>[]): Promise<T[]> {
    return Promise.allSettled(requests)
      .then(results => 
        results.map(result => 
          result.status === 'fulfilled' ? result.value : null
        )
      );
  }
}
```

## 🧪 Testing APIs

### Mock Data Generation
```typescript
function generateMockTicker(symbol: string, exchange: string): Ticker {
  const basePrice = 40000 + Math.random() * 10000;
  const spread = 0.001;
  
  return {
    symbol,
    bid: basePrice * (1 - spread),
    ask: basePrice * (1 + spread),
    timestamp: Date.now(),
    exchange,
    volume: Math.random() * 1000000
  };
}
```

### API Testing Suite
```bash
# Test individual APIs
npm run test:binance
npm run test:okx
npm run test:bybit

# Load testing
npm run test:load
```

## 📱 Frontend Integration

### React Hooks
```typescript
// Custom hook for real-time data
function useArbitrageData() {
  const [data, setData] = useState<ArbitrageOpportunity[]>([]);
  
  useEffect(() => {
    const interval = setInterval(async () => {
      const response = await fetch('/api/opportunities');
      const result = await response.json();
      if (result.success) {
        setData(result.data);
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);
  
  return data;
}
```

### Error Boundary
```typescript
class APIErrorBoundary extends React.Component {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true };
  }
  
  render() {
    if (this.state.hasError) {
      return <div>API Error: Data could not be loaded</div>;
    }
    return this.props.children;
  }
}
```
