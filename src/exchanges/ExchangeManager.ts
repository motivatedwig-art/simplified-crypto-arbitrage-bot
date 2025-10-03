import { ExchangeAdapter, Ticker } from '../types/index.js';
import { BinanceAdapter } from './adapters/BinanceAdapter.js';
import { OKXAdapter } from './adapters/OKXAdapter.js';
import { BybitAdapter } from './adapters/BybitAdapter.js';

export class ExchangeManager {
  private static instance: ExchangeManager;
  private adapters: Map<string, ExchangeAdapter> = new Map();
  private tickerCache: Map<string, Ticker[]> = new Map();

  private constructor() {}

  public static getInstance(): ExchangeManager {
    if (!ExchangeManager.instance) {
      ExchangeManager.instance = new ExchangeManager();
    }
    return ExchangeManager.instance;
  }

  public async initializeExchanges(): Promise<void> {
    const adapters = [
      new BinanceAdapter(),
      new OKXAdapter(),
      new BybitAdapter()
    ];

    for (const adapter of adapters) {
      try {
        await adapter.connect();
        this.adapters.set(adapter.name, adapter);
      } catch (error) {
        console.warn(`Failed to connect to ${adapter.name}:`, error);
      }
    }

    console.log(`Initialized ${this.adapters.size} exchanges`);
  }

  public async updateAllTickers(): Promise<void> {
    const promises: Promise<void>[] = [];

    for (const [name, adapter] of this.adapters) {
      if (adapter.isConnected()) {
        promises.push(this.updateExchangeTickers(name, adapter));
      }
    }

    await Promise.allSettled(promises);
  }

  private async updateExchangeTickers(name: string, adapter: ExchangeAdapter): Promise<void> {
    try {
      const tickers = await adapter.getTickers();
      this.tickerCache.set(name, tickers);
    } catch (error) {
      console.error(`Failed to update tickers for ${name}:`, error);
    }
  }

  public getAllTickers(): Map<string, Ticker[]> {
    return new Map(this.tickerCache);
  }

  public async disconnect(): Promise<void> {
    for (const [name, adapter] of this.adapters) {
      try {
        adapter.disconnect();
      } catch (error) {
        console.error(`Error disconnecting from ${name}:`, error);
      }
    }
    this.adapters.clear();
    this.tickerCache.clear();
  }
}
