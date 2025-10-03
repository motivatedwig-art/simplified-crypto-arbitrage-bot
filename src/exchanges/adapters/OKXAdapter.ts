import { ExchangeAdapter, Ticker } from '../../types/index.js';

export class OKXAdapter implements ExchangeAdapter {
  public name: string = 'okx';
  private connected: boolean = false;

  async connect(): Promise<void> {
    try {
      const response = await fetch('https://www.okx.com/api/v5/public/time');
      if (response.ok) {
        this.connected = true;
        console.log('✅ Connected to OKX');
      } else {
        throw new Error(`OKX API ping failed: ${response.status}`);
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

    try {
      const response = await fetch('https://www.okx.com/api/v5/market/tickers?instType=SPOT');
      const data = await response.json();
      
      return data.data
        .filter((item: any) => item.instId.endsWith('-USDT'))
        .slice(0, 10)
        .map((item: any) => ({
          symbol: item.instId.replace('-', '/'),
          bid: parseFloat(item.bidPx),
          ask: parseFloat(item.askPx),
          timestamp: Date.now(),
          exchange: 'okx',
          volume: parseFloat(item.volCcy24h)
        }));
    } catch (error) {
      console.error('OKX API error:', error);
      return this.generateMockTickers();
    }
  }

  private generateMockTickers(): Ticker[] {
    return ['BTC/USDT', 'ETH/USDT', 'BNB/USDT'].map(symbol => ({
      symbol,
      bid: 100 + Math.random() * 10,
      ask: 100 + Math.random() * 10,
      timestamp: Date.now(),
      exchange: 'okx',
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
