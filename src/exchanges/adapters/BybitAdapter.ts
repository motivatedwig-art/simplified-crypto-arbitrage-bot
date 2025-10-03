import { ExchangeAdapter, Ticker } from '../../types/index.js';

export class BybitAdapter implements ExchangeAdapter {
  public name: string = 'bybit';
  private connected: boolean = false;

  async connect(): Promise<void> {
    try {
      const response = await fetch('https://api.bybit.com/v5/market/time');
      if (response.ok) {
        this.connected = true;
        console.log('✅ Connected to Bybit');
      } else {
        throw new Error(`Bybit API ping failed: ${response.status}`);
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
      const response = await fetch('https://api.bybit.com/v5/market/tickers?category=spot');
      const data = await response.json();
      
      return data.result.list
        .filter((item: any) => item.symbol.endsWith('USDT'))
        .slice(0, 10)
        .map((item: any) => ({
          symbol: item.symbol,
          bid: parseFloat(item.bid1Price),
          ask: parseFloat(item.ask1Price),
          timestamp: Date.now(),
          exchange: 'bybit',
          volume: parseFloat(item.turnover24h)
        }));
    } catch (error) {
      console.error('Bybit API error:', error);
      return this.generateMockTickers();
    }
  }

  private generateMockTickers(): Ticker[] {
    return ['BTC/USDT', 'ETH/USDT', 'BNB/USDT'].map(symbol => ({
      symbol,
      bid: 100 + Math.random() * 10,
      ask: 100 + Math.random() * 10,
      timestamp: Date.now(),
      exchange: 'bybit',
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
