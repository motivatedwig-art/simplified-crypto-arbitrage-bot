# 🔧 Troubleshooting Guide

## Common Issues and Solutions

### 🚨 Exchange Connection Issues

#### Problem: "Failed to connect to [Exchange]"
**Solutions:**
1. **API Rate Limiting**: Wait 1-2 minutes before retrying
2. **Network Issues**: Check internet connection
3. **API Endpoint Changes**: Update exchange adapter URLs
4. **Certificate Issues**: Update Node.js SSL certificates

```bash
# Test network connectivity
curl -s https://api.binance.com/api/v3/ping
curl -s https://www.okx.com/api/v5/public/time
curl -s https://api.bybit.com/v5/market/time
```

#### Problem: "Invalid API Response"
**Solutions:**
- Check if exchange is under maintenance
- Verify API endpoint changes
- Update API parsing logic in adapters

### 🤖 Telegram Bot Issues

#### Problem: "TELEGRAM_BOT_TOKEN is required"
**Solutions:**
1. Create bot token with [@BotFather](https://t.me/botfather)
2. Add token to `.env` file:
```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
```
3. Restart the application

#### Problem: "Bot doesn't respond to commands"
**Solutions:**
- Verify bot token is correct
- Check if bot is running (look for "Telegram Bot started" message)
- Test token manually: `curl https://api.telegram.org/bot<TOKEN>/getMe`

### 💾 Database Issues

#### Problem: "Cannot connect to SQLite database"
**Solutions:**
1. Check file permissions
2. Ensure directory is writable
3. Initialize database manually:
```bash
sqlite3 database.sqlite ".tables"
RECURRING EVENTS
```

#### Problem: "Database locked" error
**Solutions:**
- Stop all running instances
- Delete `database.sqlite-wal` and `database.sqlite-shm` files
- Restart application

### 🌐 Web Server Issues

#### Problem: "Port already in use"
**Solutions:**
- Change port in `.env`: `PORT=3001`
- Kill existing process: `lsof -ti:3000 | xargs kill`
- Use different port for development

#### Problem: "CORS errors in web interface"
**Solutions:**
- Check `WEBAPP_URL` in `.env`
- Verify domain matches your deployment
- Enable CORS for specific domains in `server.ts`

### 🔄 Arbitrage Issues

#### Problem: "No arbitrage opportunities found"
**Solutions:**
1. **Check Mock Data**: Set `USE_MOCK_DATA=true` for testing
2. **Verify Exchange Status**: Check if exchanges are online
3. **Lower Profit Threshold**: Reduce `MIN_PROFIT_THRESHOLD` in code
4. **Check Symbols**: Ensure exchanges have same trading pairs

```typescript
// Lower profit threshold in ArbitrageCalculator.ts
constructor(minProfitThreshold: number = 0.1, maxProfitThreshold: number = 10)
```

#### Problem: "Unrealistic profit percentages (>100%)"
**Solutions:**
- Usually indicates mock data or API parsing errors
- Check price data: `console.log(tickers)` in adapter
- Verify symbol format across exchanges

### 🔐 Security Issues

#### Problem: "Environment variables exposed"
**Solutions:**
- Never commit `.env` to git
- Use `process.env.NODE_ENV` for conditional logic
- Rotate API keys regularly

#### Problem: "API keys not working"
**Solutions:**
- Verify key permissions (spot trading required)
- Check IP whitelist settings on exchanges
- Test with public endpoints first

### ⚡ Performance Issues

#### Problem: "Slow startup"
**Solutions:**
- Reduce exchange count in `ExchangeManager.ts`
- Use mock data for development: `USE_MOCK_DATA=true`
- Implement caching: Store last successful rates

#### Problem: "High memory usage"
**Solutions:**
- Clear old arbitrage data: database cleanup
- Limit ticker caching period
- Implement memory-efficient streaming

## 🛠️ Debug Commands

### Check System Status
```bash
# Verify Node.js version
node --version

# Check environment variables
printenv | grep TELEGRAM_BOT_TOKEN

# Test database
sqlite3 database.sqlite "SELECT COUNT(*) FROM arbitrage_opportunities;"

# Check network connectivity
ping api.binance.com
```

### Manual Testing
```bash
# Test individual exchange
curl "https://api.binance.com/api/v3/ticker/24hr" | jq '.[0:3]'

# Test Telegram API
curl "https://api.telegram.org/bot<YOUR_TOKEN>/getMe"

# Test web server
curl http://localhost:3000/api/health
```

### Development Tools
```bash
# Enable debug mode
DEBUG=* npm run dev

# Run with mock data
USE_MOCK_DATA=true npm run dev

# Clear database
rm database.sqlue* && npm run dev
```

### Common Log Patterns

#### Startup Success:
```
🚀 Starting Simplified Crypto Arbitrage Bot...
✅ Connected to Binance
✅ Connected to OKX  
✅ Connected to Bybit
✅ Database initialized
🚀 Telegram Bot started
🌐 Web server running on port 3000
✅ Simplified Crypto Arbitrage Bot is running!
```

#### Startup Issues:
```
❌ Failed to start application: TELEGRAM_BOT_TOKEN is required
❌ Failed to connect to Binance: fetch is not defined
⚠️ Failed to connect to OKX, will continue without it
```

## 🆘 Emergency Procedures

### Rollback to Mock Data
```bash
# Quick fix: Use mock data only
echo "USE_MOCK_DATA=true" >> .env
npm restart
```

### Reset Database
```bash
# Nuclear option: Reset everything
rm database.sqlue*
npm run dev
```

### Contact Information
- **GitHub Issues**: Report bugs at repository issue tracker
- **Exchange Support**: Contact customer support for API issues
- **Telegram**: Use [@BotFather](https://t.me/botfather) for bot issues

## 📊 Monitoring and Maintenance

### Health Checks
- **Exchange Status**: Check `/api/health` endpoint
- **Database Size**: Monitor `database.sqlue` file size
- **Memory Usage**: Track Node.js memory consumption
- **Error Rates**: Monitor exchange connection failures

### Regular Maintenance
- **Weekly**: Clear old arbitrage data
- **Monthly**: Update exchange APIs
- **Quarterly**: Review and update dependencies
