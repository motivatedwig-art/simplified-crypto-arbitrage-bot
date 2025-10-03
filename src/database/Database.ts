import sqlite3 from 'sqlite3';
const { Database: SQLiteDB } = sqlite3;

export class DatabaseManager {
  private static instance: DatabaseManager;
  private db: sqlite3.Database;
  private arbitrageModel: ArbitrageModel;

  private constructor() {
    this.db = new SQLiteDB('./database.sqlite');
    this.arbitrageModel = new ArbitrageModel(this.db);
  }

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  public async init(): Promise<void> {
    await this.arbitrageModel.createTable();
    console.log('✅ Database initialized');
  }

  public getArbitrageModel(): ArbitrageModel {
    return this.arbitrageModel;
  }

  public async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

class ArbitrageModel {
  constructor(private db: sqlite3.Database) {}

  async createTable(): Promise<void> {
    return new Promise((resolve, reject) => {
      const sql = `
        CREATE TABLE IF NOT EXISTS arbitrage_opportunities (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          symbol TEXT NOT NULL,
          buy_exchange TEXT NOT NULL,
          sell_exchange TEXT NOT NULL,
          buy_price REAL NOT NULL,
          sell_price REAL NOT NULL,
          profit_percentage REAL NOT NULL,
          profit_amount REAL NOT NULL,
          volume REAL NOT NULL,
          timestamp INTEGER NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `;
      this.db.run(sql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async insert(opportunities: any[]): Promise<void> {
    if (opportunities.length === 0) return;
    
    const sql = `
      INSERT INTO arbitrage_opportunities 
      (symbol, buy_exchange, sell_exchange, buy_price, sell_price, profit_percentage, profit_amount, volume, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    for (const opp of opportunities) {
      this.db.run(sql, [
        opp.symbol,
        opp.buyExchange,
        opp.sellExchange,
        opp.buyPrice,
        opp.sellPrice,
        opp.profitPercentage,
        opp.profitAmount,
        opp.volume,
        opp.timestamp
      ], (err) => {
        if (err) console.error('Database insert error:', err);
      });
    }
  }

  async getRecentOpportunities(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT * FROM arbitrage_opportunities 
        WHERE timestamp > ? 
        ORDER BY profit_percentage DESC 
        LIMIT 50
      `;
      const thirtyMinutesAgo = Date.now() - (30 * 60 * 1000);
      
      this.db.all(sql, [thirtyMinutesAgo], (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }
}
