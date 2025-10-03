import dotenv from 'dotenv';
import { CryptoArbitrageBot } from './bot/TelegramBot.js';
import { ExchangeManager } from './exchanges/ExchangeManager.js';
import { ArbitrageCalculator } from './arbitrage/ArbitrageCalculator.js';
import { DatabaseManager } from './database/Database.js';
import { WebAppServer } from './webapp/server.js';
import cron from 'node-cron';

dotenv.config();

class CryptoArbitrageApp {
  private bot: CryptoArbitrageBot;
  private exchangeManager: ExchangeManager;
  private arbitrageCalculator: ArbitrageCalculator;
  private db: DatabaseManager;
  private webAppServer: WebAppServer;

  constructor() {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) {
      throw new Error('TELEGRAM_BOT_TOKEN is required');
    }

    this.bot = new CryptoArbitrageBot(botToken);
    this.exchangeManager = ExchangeManager.getInstance();
    this.arbitrageCalculator = new ArbitrageCalculator(0.5, 10);
    this.db = DatabaseManager.getInstance();
    this.webAppServer = new WebAppServer();
  }

  public async start(): Promise<void> {
    try {
      console.log('🚀 Starting Simplified Crypto Arbitrage Bot...');

      await this.bot.start();
      await this.exchangeManager.initializeExchanges();
      await this.webAppServer.start(parseInt(process.env.PORT || '3000'));
      
      this.scheduleUpdates();
      await this.updateArbitrageData();

      console.log('✅ Simplified Crypto Arbitrage Bot is running!');
    } catch (error) {
      console.error('❌ Failed to start application:', error);
      process.exit(1);
    }
  }

  private scheduleUpdates(): void {
    cron.schedule('*/30 * * * * *', async () => {
      try {
        await this.updateArbitrageData();
      } catch (error) {
        console.error('Error in scheduled update:', error);
      }
    });
  }

  private async updateArbitrageData(): Promise<void> {
    try {
      await this.exchangeManager.updateAllTickers();
      const allTickers = this.exchangeManager.getAllTickers();
      const opportunities = this.arbitrageCalculator.calculateArbitrageOpportunities(allTickers);
      
      console.log(`🔍 Found ${opportunities.length} arbitrage opportunities`);
      await this.db.getArbitrageModel().insert(opportunities);

      if (opportunities.length > 0) {
        const topOpportunity = opportunities[0];
        console.log(`🏆 Top: ${topOpportunity.symbol} - ${topOpportunity.profitPercentage.toFixed(2)}% (${topOpportunity.buyExchange} → ${topOpportunity.sellExchange})`);
      }
    } catch (error) {
      console.error('Error updating arbitrage data:', error);
    }
  }
}

const app = new CryptoArbitrageApp();
app.start().catch(error => {
  console.error('Failed to start application:', error);
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log('Stopping bot...');
  process.exit(0);
});
