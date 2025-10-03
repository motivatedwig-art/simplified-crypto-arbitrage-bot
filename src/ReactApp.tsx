import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';

interface ArbitrageOpportunity {
  symbol: string;
  buyExchange: string;
  sellExchange: string;
  buyPrice: number;
  sellPrice: number;
  profitPercentage: number;
  timestamp: number;
}

const App: React.FC = () => {
  const [opportunities, setOpportunities] = useState<ArbitrageOpportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOpportunities();
    const interval = setInterval(fetchOpportunities, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchOpportunities = async () => {
    try {
      const response = await fetch('/api/opportunities');
      const data = await response.json();
      setOpportunities(data.data || []);
    } catch (error) {
      console.error('Failed to fetch opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🔄 Crypto Arbitrage Opportunities</h1>
      
      {loading ? (
        <div>Loading...</div>
      ) : opportunities.length === 0 ? (
        <div>No opportunities found</div>
      ) : (
        <div>
          {opportunities.map((opp, index) => (
            <div key={index} style={{ 
              border: '1px solid #ccc', 
              margin: '10px 0', 
              padding: '10px', 
              borderRadius: '5px' 
            }}>
              <strong>{opp.symbol}</strong>
              <div>Profit: {opp.profitPercentage.toFixed(2)}%</div>
              <div>Buy: {opp.buyExchange} @ ${opp.buyPrice.toFixed(2)}</div>
              <div>Sell: {opp.sellExchange} @ ${opp.sellPrice.toFixed(2)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
