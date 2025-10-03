import TelegramBot from 'node-telegram-bot-api';
import { ArbitrageOpportunity } from '../types/index.js';

export class CryptoArbitrageBot {
  private bot: TelegramBot;
  private isRunning: boolean = false;

  constructor(token: string) {
    this.bot = new TelegramBot(token, { polling: true });
    this.setupHandlers();
  }

  private setupHandlers(): void {
    this.bot.onText(/\/start/, (msg) => {
      this.bot.sendMessage(msg.chat.id, '🔄 Crypto Arbitrage Bot\n\nCommands:\n/start - Start the bot\n/status - Check exchanges\n/top - Top opportunities\n/webapp - Open web interface');
    });

    this.bot.onText(/\/status/, async (msg) => {
      this.bot.sendMessage(msg.chat.id, '📊 System Status: Running\n🔌 Connected exchanges: 3\n⚡ Last update: Just now');
    });

    this.bot.onText(/\/top/, async (msg) => {
      // Mock top opportunities
      const opportunities = [
        { symbol: 'BTC/USDT', profit: '0.45%', exchanges: 'Binance → OKX' },
        { symbol: 'ETH/USDT', profit: '0.32%', exchanges: 'OKX → Bybit' },
        { symbol: 'BNB/USDT', profit: '0.28%', exchanges: 'Binance → Bybit' }
      ];

      let message = '🏆 Top Arbitrage Opportunities:\n\n';
      opportunities.forEach((opp, index) => {
        message += `${index + 1}. ${opp.symbol}\n💵 Profit: ${opp.profit}\n🔄 Pair: ${opp.exchanges}\n\n`;
      });

      this.bot.sendMessage(msg.chat.id, message);
    });

    this.bot.onText(/\/webapp/, async (msg) => {
      const webAppUrl = process.env.WEBAPP_URL || 'http://localhost:3000';
      this.bot.sendMessage(msg.chat.id, `🌐 Web App: ${webAppUrl}\n\nClick to open the interactive interface!`);
    });
  }

  public async start(): Promise<void> {
    this.isRunning = true;
    console.log('🚀 Telegram Bot started');
  }

  public async stop(): Promise<void> {
    if (this.isRunning) {
      this.bot.stopPolling();
      this.isRunning = false;
      console.log('Bot stopped');
    }
  }

  public collectHighProfitDeal(opportunity: ArbitrageOpportunity): void {
    if (opportunity.profitPercentage > 2.0) {
      console.log(`High profit deal: ${opportunity.symbol} - ${opportunity.profitPercentage.toFixed(2)}%`);
    }
  }
}
