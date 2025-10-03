#!/usr/bin/env node

/**
 * Exchange API Testing Suite
 * Tests all exchange connections and data parsing
 */

import fetch from 'node-fetch';

class ExchangeTester {
  constructor() {
    this.results = {
      binance: { success: false, error: null, data: null },
      okx: { success: false, error: null, data: null },
      bybit: { success: false, error: null, data: null }
    };
  }

  async testAllExchanges() {
    console.log('🔍 Testing Exchange APIs...\n');
    
    await this.testBinance();
    await this.testOKX();
    await this.testBybit();
    
    this.printResults();
  }

  async testBinance() {
    try {
      console.log('📡 Testing Binance API...');
      
      // Test ping
      const pingResponse = await fetch('https://api.binance.com/api/v3/ping');
      if (!pingResponse.ok) {
        throw new Error(`Ping failed: ${pingResponse.status}`);
      }
      
      // Test tickers
      const tickerResponse = await fetch('https://api.binance.com/api/v3/ticker/24hr');
      if (!tickerResponse.ok) {
        throw new Error(`Tickers failed: ${tickerResponse.status}`);
      }
      
      const tickers = await tickerResponse.json();
      const usdtTickers = tickers.filter(t => t.symbol.endsWith('USDT')).slice(0, 5);
      
      this.results.binance = {
        success: true,
        data: {
          ping: 'OK',
          tickersCount: tickers.length,
          usdtTickersCount: usdtTickers.length,
          sampleData: usdtTickers[0]
        }
      };
      
      console.log('✅ Binance: OK');
      
    } catch (error) {
      this.results.binance = {
        success: false,
        error: error.message
      };
      console.log('❌ Binance:', error.message);
    }
  }

  async testOKX() {
    try {
      console.log('📡 Testing OKX API...');
      
      // Test time
      const timeResponse = await fetch('https://www.okx.com/api/v5/public/time');
      if (!timeResponse.ok) {
        throw new Error(`Time failed: ${timeResponse.status}`);
      }
      
      // Test tickers
      const tickerResponse = await fetch('https://www.okx.com/api/v5/market/tickers?instType=SPOT');
      if (!tickerResponse.ok) {
        throw new Error(`Tickers failed: ${tickerResponse.status}`);
      }
      
      const response = await tickerResponse.json();
      
      if (response.code !== '0') {
        throw new Error(`API Error: ${response.msg}`);
      }
      
      const tickers = response.data.filter(t => t.instId.endsWith('-USDT')).slice(0, 5);
      
      this.results.okx = {
        success: true,
        data: {
          time: 'OK',
          tickersCount: response.data.length,
          usdtTickersCount: tickers.length,
          sampleData: tickers[0]
        }
      };
      
      console.log('✅ OKX: OK');
      
    } catch (error) {
      this.results.okx = {
        success: false,
        error: error.message
      };
      console.log('❌ OKX:', error.message);
    }
  }

  async testBybit() {
    try {
      console.log('📡 Testing Bybit API...');
      
      // Test time
      const timeResponse = await fetch('https://api.bybit.com/v5/market/time');
      if (!timeResponse.ok) {
        throw new Error(`Time failed: ${timeResponse.status}`);
      }
      
      // Test tickers
      const tickerResponse = await fetch('https://api.bybit.com/v5/market/tickers?category=spot');
      if (!tickerResponse.ok) {
        throw new Error(`Tickers failed: ${tickerResponse.status}`);
      }
      
      const response = await tickerResponse.json();
      
      if (response.retCode !== 0) {
        throw new Error(`API Error: ${response.retMsg}`);
      }
      
      const tickers = response.result.list.filter(t => t.symbol.endsWith('USDT')).slice(0, 5);
      
      this.results.bybit = {
        success: true,
        data: {
          time: 'OK',
          tickersCount: response.result.list.length,
          usdtTickersCount: tickers.length,
          sampleData: tickers[0]
        }
      };
      
      console.log('✅ Bybit: OK');
      
    } catch (error) {
      this.results.bybit = {
        success: false,
        error: error.message
      };
      console.log('❌ Bybit:', error.message);
    }
  }

  printResults() {
    console.log('\n📊 Test Results Summary:');
    console.log('='.repeat(50));
    
    let successCount = 0;
    let totalCount = 0;
    
    for (const [exchange, result] of Object.entries(this.results)) {
      totalCount++;
      const status = result.success ? '✅ PASS' : '❌ FAIL';
      console.log(`${exchange.toUpperCase()}: ${status}`);
      
      if (result.success) {
        successCount++;
        console.log(`  📊 Tickers: ${result.data.tickersCount}`);
        console.log(`  💰 USDT Pairs: ${result.data.usdtTickersCount}`);
      } else {
        console.log(`  ⚠️  Error: ${result.error}`);
      }
    }
    
    console.log('\n📈 Overall Status:');
    console.log(`${successCount}/${totalCount} exchanges working`);
    
    if (successCount === totalCount) {
      console.log('🎉 All exchanges are working correctly!');
    } else {
      console.log('⚠️  Some exchanges have issues. Check network connectivity.');
    }
    
    // Performance test
    this.runPerformanceTest();
  }

  async runPerformanceTest() {
    console.log('\n⚡ Performance Test:');
    console.log('-'.repeat(30));
    
    const exchanges = ['binance', 'okx', 'bybit'];
    
    for (const exchange of exchanges) {
      const startTime = Date.now();
      
      try {
        let url;
        switch (exchange) {
          case 'binance':
            url = 'https://api.binance.com/api/v3/ticker/24hr';
            break;
          case 'okx':
            url = 'https://www.okx.com/api/v5/market/tickers?instType=SPOT';
            break;
          case 'bybit':
            url = 'https://api.bybit.com/v5/market/tickers?category=spot';
            break;
        }
        
        const response = await fetch(url);
        const endTime = Date.now();
        const responseTime = endTime - startTime;
        
        console.log(`${exchange.toUpperCase()}: ${responseTime}ms ${response.ok ? '✅' : '❌'}`);
        
      } catch (error) {
        console.log(`${exchange.toUpperCase()}: ERROR - ${error.message}`);
      }
    }
  }
}

// Command line interface
async function main() {
  const tester = new ExchangeTester();
  
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    console.log(`
🔍 Exchange API Test Suite

Usage:
  node test-exchanges.js          # Test all exchanges
  node test-exchanges.js --help   # Show this help

This script tests:
  - Binance API connectivity
  - OKX API connectivity  
  - Bybit API connectivity
  - Response time benchmarks
  - Data format validation
    `);
    return;
  }
  
  await tester.testAllExchanges();
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export default ExchangeTester;
