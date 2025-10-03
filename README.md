# Simplified Crypto Arbitrage Bot

A streamlined version of the crypto arbitrage detection system with core functionality only.

## Features

- 🔍 Real-time arbitrage detection
- 🏪 Support for 3 major exchanges (Binance, OKX, Bybit)
- 🤖 Basic Telegram bot commands
- 📱 Simple web interface
- 💾 SQLite database

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Set up environment:
```bash
cp .env.example .env
# Edit .env with your Telegram bot token
```

3. Start the bot:
```bash
npm run dev
```

## Bot Commands

- `/start` - Welcome message
- `/status` - System snapshot
- `/top` - Top opportunities
- `/webapp` - Web interface URL

## Simplified Features

- **Exchanges**: Reduced from 8 to 3 core exchanges
- **Database**: Simple SQLite instead of PostgreSQL
- **UI**: Minimal React components
- **Bot**: Essential commands only
- **Dependencies**: Core packages only (removed i18n, complex styling, etc.)

## Project Structure

```
simplified-repo/
├── src/
│   ├── arbitrage/           # Arbitrage calculation engine
│   ├── bot/                 # Telegram bot
│   ├── database/            # SQLite database models
│   ├── exchanges/           # Exchange adapters (3 exchanges)
│   ├── webapp/              # Web server
│   ├── types/               # TypeScript types
│   ├── index.ts             # Main application entry
│   └── ReactApp.tsx         # React frontend
├── public/
│   └── index.html           # HTML template
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
├── vite.config.ts           # Vite config
└── README.md                # This file
```

## Environment Variables

Create a `.env` file:

```env
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
WEBAPP_URL=http://localhost:3000
PORT=3000
USE_MOCK_DATA=false
```

## Getting Started with Telegram Bot

1. Create a Bot with [@BotFather](https://t.me/botfather)
2. Get your bot token
3. Add it to your `.env` file
4. Run `npm run dev`

## API Endpoints

- `GET /api/opportunities` - Get arbitrage opportunities
- `GET /api/health` - Health check
- `GET /` - Web interface

## Development

- **Backend**: `npm run dev` - starts with `tsx watch`
- **Production**: `npm run build && npm start`

## Reduced from Original

This simplified version maintains the core arbitrage functionality while reducing:

- **Exchange Count**: 8 → 3 exchanges
- **Complex Bot Features**: Full command set → 4 essential commands
- **Database**: PostgreSQL → SQLite
- **UI Complexity**: Multiple screens/components → Single page
- **Dependencies**: 50+ → ~15 core packages
- **Internationalization**: English/Russian → English only
- **Complex UI Components**: Styled components → Basic HTML/CSS

## License

MIT License

## Support

For questions about this simplified version, refer to the original repository documentation.
