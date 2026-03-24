const API_KEY = import.meta.env.VITE_FINNHUB_API_KEY;
const BASE_URL = 'https://finnhub.io/api/v1';

if (!API_KEY || API_KEY === 'your_finnhub_api_key_here') {
  console.warn("Finnhub API Key is missing! Please set VITE_FINNHUB_API_KEY in frontend/.env.local");
}

export const fetchQuote = async (symbol) => {
  const res = await fetch(`${BASE_URL}/quote?symbol=${symbol}&token=${API_KEY}`);
  if (!res.ok) throw new Error('Failed to fetch quote');
  return res.json();
};

export const fetchMarketNews = async (category = 'general') => {
  const res = await fetch(`${BASE_URL}/news?category=${category}&token=${API_KEY}`);
  if (!res.ok) throw new Error('Failed to fetch market news');
  return res.json();
};

export const fetchCompanyNews = async (symbol, from, to) => {
  const res = await fetch(`${BASE_URL}/company-news?symbol=${symbol}&from=${from}&to=${to}&token=${API_KEY}`);
  if (!res.ok) throw new Error('Failed to fetch company news');
  return res.json();
};

export const searchSymbol = async (q) => {
  const res = await fetch(`${BASE_URL}/search?q=${q}&token=${API_KEY}`);
  if (!res.ok) throw new Error('Failed to search symbol');
  return res.json();
};
