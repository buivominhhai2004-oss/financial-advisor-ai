import React, { useState, useEffect } from 'react';
import { Search, Clock, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { fetchMarketNews, fetchCompanyNews, fetchQuote } from '../services/finnhub';

export default function MarketNews() {
  const [query, setQuery] = useState('');
  const [news, setNews] = useState([]);
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Use a helper to format dates for company news
  const getToday = () => new Date().toISOString().split('T')[0];
  const getLastMonth = () => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().split('T')[0];
  };

  useEffect(() => {
    loadGeneralNews();
  }, []);

  const loadGeneralNews = async () => {
    setLoading(true);
    setError(null);
    setQuote(null);
    try {
      const data = await fetchMarketNews('general');
      // Finnhub returns an array. Slice top 15.
      if(Array.isArray(data)) {
        setNews(data.slice(0, 15));
      } else {
        throw new Error("Invalid API response format");
      }
    } catch (err) {
      setError('Could not load market news. Did you configure the API key in .env.local?');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      loadGeneralNews();
      return;
    }
    const symbol = query.toUpperCase();
    setLoading(true);
    setError(null);
    
    try {
      // Fetch both Quote and Company News in parallel
      const [quoteData, newsData] = await Promise.all([
        fetchQuote(symbol),
        fetchCompanyNews(symbol, getLastMonth(), getToday())
      ]);
      
      // Finnhub returns quoteData.d as daily change. If c is 0, symbol is likely invalid.
      if (quoteData && quoteData.c !== 0) {
        setQuote(quoteData);
      } else {
        setQuote(null);
        setError(`Symbol ${symbol} not found or no quote available.`);
      }
      
      const parsedNews = Array.isArray(newsData) ? newsData.slice(0, 15) : [];
      setNews(parsedNews);
      
      if(parsedNews.length === 0) {
          setError((prev) => prev ? prev : `No recent company news found for ${symbol}.`);
      }
    } catch (err) {
      setError('Error fetching data. Ensure your API key is correct and not rate-limited.');
      setQuote(null);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '0.5rem' }}>Market Insights</h2>
      <p className="text-muted" style={{ marginBottom: '2rem' }}>Stay updated with real-time market and company news via Finnhub.</p>
      
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search by ticker (e.g. AAPL)" 
            className="input-field" 
            style={{ paddingLeft: '38px', marginBottom: 0 }} 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '0 1.5rem' }} disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Quote Block */}
      {quote && !loading && (
        <div className="card" style={{ display: 'inline-block', minWidth: '300px', borderLeft: quote.d >= 0 ? '4px solid var(--accent-green)' : '4px solid var(--accent-red)' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>{query.toUpperCase()} Quote</h3>
          <h1 style={{ fontSize: '2.5rem', margin: '0.5rem 0' }}>${quote.c?.toFixed(2)}</h1>
          <p className={quote.d >= 0 ? 'text-green' : 'text-red'} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
            {quote.d >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
            {quote.d >= 0 ? '+' : ''}{quote.d?.toFixed(2)} ({quote.dp?.toFixed(2)}%) Today
          </p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--accent-red)', color: 'var(--accent-red)', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ marginBottom: '1rem' }}>
             <Search size={32} style={{ animation: 'spin 2s linear infinite', opacity: 0.5 }} />
          </div>
          <p>Connecting to Finnhub APIs...</p>
        </div>
      )}

      {/* News Feed */}
      {!loading && news.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-muted)' }}>{quote ? `${query.toUpperCase()} Related News` : 'Latest General Market News'}</h3>
          {news.map((item, i) => (
            <a key={i} href={item.url} target="_blank" rel="noreferrer" className="card" style={{ marginBottom: 0, padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', textDecoration: 'none', transition: 'border-color 0.2s', background: 'var(--panel-bg-hover)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span className="text-muted" style={{ fontWeight: 500 }}>{item.source}</span>
                <span className="text-muted" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12}/> {new Date(item.datetime * 1000).toLocaleString()}</span>
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '500', color: 'var(--text-main)', lineHeight: '1.4' }}>{item.headline}</h3>
              {item.summary && <p className="text-muted" style={{ fontSize: '0.95rem' }}>{item.summary.substring(0, 150)}...</p>}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
