import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { DatabaseManager } from '../database/Database.js';

export class WebAppServer {
  private app: express.Application;
  private server: any;
  private db: DatabaseManager;

  constructor() {
    this.app = express();
    this.db = DatabaseManager.getInstance();
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static('dist'));
  }

  private setupRoutes(): void {
    this.app.get('/', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });

    this.app.get('/api/opportunities', async (req, res) => {
      try {
        const opportunities = await this.db.getArbitrageModel().getRecentOpportunities();
        res.json({ success: true, data: opportunities });
      } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to fetch data' });
      }
    });

    this.app.get('/api/health', (req, res) => {
      res.json({ status: 'OK', timestamp: Date.now() });
    });
  }

  public start(port: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.server = this.app.listen(port, () => {
        console.log(`🌐 Web server running on port ${port}`);
        resolve();
      });
      this.server.on('error', reject);
    });
  }

  public stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => resolve());
      } else {
        resolve();
      }
    });
  }
}
