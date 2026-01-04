import { API_ENDPOINTS } from '../utils/constants';

// Cache for API responses
const cache = {
  prices: { data: null, timestamp: null },
  charts: {}
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Check if cached data is still valid
const isCacheValid = (timestamp) => {
  if (!timestamp) return false;
  return Date.now() - timestamp < CACHE_DURATION;
};

// Fetch cryptocurrency prices from CoinGecko with caching and error handling
export const getCryptoPrices = async (coins = ['bitcoin', 'ethereum', 'tether']) => {
  try {
    // Return cached data if valid
    if (cache.prices.data && isCacheValid(cache.prices.timestamp)) {
      return cache.prices.data;
    }

    const coinIds = coins.join(',');
    const response = await fetch(
      `${API_ENDPOINTS.COINGECKO}/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true`,
      {
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Transform data to our format
    const transformedData = {
      BTC: {
        price: data.bitcoin?.usd || 0,
        change24h: data.bitcoin?.usd_24h_change || 0
      },
      ETH: {
        price: data.ethereum?.usd || 0,
        change24h: data.ethereum?.usd_24h_change || 0
      },
      USDT: {
        price: data.tether?.usd || 1,
        change24h: data.tether?.usd_24h_change || 0
      }
    };

    // Update cache
    cache.prices = {
      data: transformedData,
      timestamp: Date.now()
    };

    return transformedData;
  } catch (error) {
    console.error('Error fetching crypto prices:', error);

    // Return cached data if available, even if expired
    if (cache.prices.data) {
      console.log('Using cached price data due to API error');
      return cache.prices.data;
    }

    // Return fallback prices as last resort
    return {
      BTC: { price: 45000, change24h: 0 },
      ETH: { price: 2500, change24h: 0 },
      USDT: { price: 1, change24h: 0 }
    };
  }
};

// Fetch historical price data for charts with caching
export const getCryptoChartData = async (coinId = 'bitcoin', days = 7) => {
  try {
    const cacheKey = `${coinId}-${days}`;

    // Return cached data if valid
    if (cache.charts[cacheKey] && isCacheValid(cache.charts[cacheKey].timestamp)) {
      return cache.charts[cacheKey].data;
    }

    const response = await fetch(
      `${API_ENDPOINTS.COINGECKO}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`,
      {
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Transform data for recharts
    const transformedData = data.prices.map(([timestamp, price]) => ({
      timestamp: new Date(timestamp).toLocaleDateString(),
      price: price
    }));

    // Update cache
    cache.charts[cacheKey] = {
      data: transformedData,
      timestamp: Date.now()
    };

    return transformedData;
  } catch (error) {
    console.error('Error fetching chart data:', error);

    // Return cached data if available
    const cacheKey = `${coinId}-${days}`;
    if (cache.charts[cacheKey]) {
      console.log('Using cached chart data due to API error');
      return cache.charts[cacheKey].data;
    }

    return [];
  }
};

// Get crypto pair price
export const getCryptoPairPrice = (pair, prices) => {
  const [base, quote] = pair.split('/');

  if (prices[base] && prices[quote]) {
    return prices[base].price / prices[quote].price;
  }

  // Fallback
  return 0;
};

// Calculate trade value
export const calculateTradeValue = (amount, price, type) => {
  const total = amount * price;
  const fee = total * 0.005; // 0.5% fee

  return {
    total,
    fee,
    net: type === 'buy' ? total + fee : total - fee
  };
};

// Clear cache (useful for manual refresh)
export const clearCache = () => {
  cache.prices = { data: null, timestamp: null };
  cache.charts = {};
};