import { Ticker, ArbitrageOpportunity } from '../types/index.js';

export class ArbitrageCalculator {
  private minProfitThreshold: number;
  private maxProfitThreshold: number;

  constructor(minProfitThreshold: number = 0.5, maxProfitThreshold: number = 10) {
    this.minProfitThreshold = minProfitThreshold;
    this.maxProfitThreshold = maxProfitThreshold;
  }

  public calculateArbitrageOpportunities(allTickers: Map<string, Ticker[]>): ArbitrageOpportunity[] {
    const opportunities: ArbitrageOpportunity[] = [];
    const symbolGroups = this.groupTickersBySymbol(allTickers);
    
    for (const [symbol, tickers] of symbolGroups) {
      if (tickers.length < 2) continue;
      
      const symbolOpportunities = this.findArbitrageForSymbol(symbol, tickers);
      opportunities.push(...symbolOpportunities);
    }

    return opportunities
      .filter(opp => opp.profitPercentage >= this.minProfitThreshold && opp.profitPercentage <= this.maxProfitThreshold)
      .sort((a, b) => b.profitPercentage - a.profitPercentage);
  }

  private groupTickersBySymbol(allTickers: Map<string, Ticker[]>): Map<string, Ticker[]> {
    const symbolGroups = new Map<string, Ticker[]>();
    for (const tickers of allTickers.values()) {
      for (const ticker of tickers) {
        if (!symbolGroups.has(ticker.symbol)) {
          symbolGroups.set(ticker.symbol, []);
        }
        symbolGroups.get(ticker.symbol)!.push(ticker);
      }
    }
    return symbolGroups;
  }

  private findArbitrageForSymbol(symbol: string, tickers: Ticker[]): ArbitrageOpportunity[] {
    const opportunities: ArbitrageOpportunity[] = [];

    for (let i = 0; i < tickers.length; i++) {
      for (let j = i + 1; j < tickers.length; j++) {
        const opp1 = this.calculateOpportunity(symbol, tickers[i], tickers[j]);
        const opp2 = this.calculateOpportunity(symbol, tickers[j], tickers[i]);

        if (opp1) opportunities.push(opp1);
        if (opp2) opportunities.push(opp2);
      }
    }

    return opportunities;
  }

  private calculateOpportunity(symbol: string, buyTicker: Ticker, sellTicker: Ticker): ArbitrageOpportunity | null {
    const buyPrice = buyTicker.ask;
    const sellPrice = sellTicker.bid;

    if (buyPrice >= sellPrice) return null;

    const profitAmount = sellPrice - buyPrice;
    const profitPercentage = (profitAmount / buyPrice) * 100;
    const volume = Math.min(buyTicker.volume || 0, sellTicker.volume || 0);

    return {
      symbol,
      buyExchange: buyTicker.exchange,
      sellExchange: sellTicker.exchange,
      buyPrice,
      sellPrice,
      profitPercentage,
      profitAmount,
      volume,
      timestamp: Math.max(buyTicker.timestamp, sellTicker.timestamp)
    };
  }
}
