import { API_ENDPOINTS } from '../utils/constants';

// Fetch forex rates
export const getForexRates = async (baseCurrency = 'USD') => {
  try {
    const response = await fetch(`${API_ENDPOINTS.EXCHANGE_RATE}/${baseCurrency}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch forex rates');
    }
    
    const data = await response.json();
    
    return data.rates;
  } catch (error) {
    console.error('Error fetching forex rates:', error);
    // Return fallback rates
    return {
      EUR: 0.85,
      GBP: 0.73,
      JPY: 110.0,
      AUD: 1.35,
      CAD: 1.25,
      CHF: 0.92
    };
  }
};

// Calculate forex pair rate
export const getForexPairRate = (pair, rates) => {
  const [base, quote] = pair.split('/');
  
  if (base === 'USD' && rates[quote]) {
    return rates[quote];
  }
  
  if (quote === 'USD' && rates[base]) {
    return 1 / rates[base];
  }
  
  if (rates[base] && rates[quote]) {
    return rates[quote] / rates[base];
  }
  
  return 0;
};

// Generate mock historical forex data for charts
export const getForexChartData = (pair, days = 7) => {
  const data = [];
  const baseRate = Math.random() * 1.5 + 0.5; // Random base rate between 0.5 and 2
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
    const rate = baseRate * (1 + variation);
    
    data.push({
      timestamp: date.toLocaleDateString(),
      rate: parseFloat(rate.toFixed(5))
    });
  }
  
  return data;
};

// Calculate forex trade value
export const calculateForexTradeValue = (amount, rate, type) => {
  const total = amount * rate;
  const fee = total * 0.005; // 0.5% fee
  
  return {
    total,
    fee,
    net: type === 'buy' ? total + fee : total - fee
  };
};