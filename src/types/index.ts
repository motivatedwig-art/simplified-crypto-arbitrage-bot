export interface Ticker {
  symbol: string;
  bid: number;
  ask: number;
  timestamp: number;
  exchange: string;
  volume?: number;
}

export interface ArbitrageOpportunity {
  symbol: string;
  buyExchange: string;
  sellExchange: string;
  buyPrice: number;
  sellPrice: number;
  profitPercentage: number;
  profitAmount: number;
  volume: number;
  timestamp: number;
}

export interface ExchangeAdapter {
  name: string;
  connect(): Promise<void>;
  getTickers(): Promise<Ticker[]>;
  disconnect(): void;
  isConnected(): boolean;
}

export interface User {
  id: string;
  telegramId: number;
  username?: string;
  createdAt: number;
}
