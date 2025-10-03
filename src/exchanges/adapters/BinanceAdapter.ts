import { ExchangeAdapter, Ticker } from '../../types/index.js';

export class BinanceAdapter implements ExchangeAdapter {
  public name: string = 'binance';
  private connected: boolean = false;

  async connect(): Promise<void> {
    try {
      const response = await fetch('https://api.binance.com/api/v3/ping');
      if (response.ok) {
        this.connected = true;
        console.log('✅ Connected to Binance');
      } else {
        throw new Error(`Binance API ping failed: ${response.status}`);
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
      const response = await fetch('https://api.binance.com/api/v3/ticker/24hr');
      const data = await response.json();
      
      return data
        .filter((item: any) => item.symbol.endsWith('USDT'))
        .slice(0, 10)
        .map((item: any) => ({
          symbol: item.symbol,
          bid: parseFloat(item.bidPrice),
          ask: parseFloat(item.askPrice),
          timestamp: Date.now(),
          exchange: 'binance',
          volume: parseFloat(item.volume)
        }));
    } catch (error) {
      console.error('Binance API error:', error);
      return this.generateMockTickers();
    }
  }

  private generateMockTickers(): Ticker[] {
    return ['BTC/USDT', 'ETH/USDT', 'BNB/USDT'].map(symbol => ({
      symbol,
      bid: 100 + Math.random() * 10,
      ask: 100 + Math.random() * 10,
      timestamp: Date.now(),
      exchange: 'binance',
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
