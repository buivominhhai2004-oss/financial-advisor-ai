import React from 'react';
import { Activity } from 'lucide-react';
import { MOCK_WATCHLIST } from '../store/mockData';
import { AreaChart, Area, XAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const MOCK_PORTFOLIO = { total: 12450.75, dailyChange: 342.20, percentChange: 2.8 };

const areaData = [
  { date: 'Mar 01', value: 10500 },
  { date: 'Mar 05', value: 10800 },
  { date: 'Mar 10', value: 10650 },
  { date: 'Mar 15', value: 11200 },
  { date: 'Mar 20', value: 11900 },
  { date: 'Mar 24', value: 12450 }
];

const pieData = [
  { name: 'AAPL', value: 4500 },
  { name: 'TSLA', value: 3500 },
  { name: 'NVDA', value: 2450 },
  { name: 'Cash', value: 2000 }
];
const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#a1a1aa'];

export default function Dashboard() {
  return (
    <div>
      <header style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Overview</h1>
          <p className="text-muted">Welcome back. Here is your financial summary.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', '@media (min-width: 1024px)': { gridTemplateColumns: '2fr 1fr' } }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Main Stats */}
          {/* Main Stats */}
          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '2rem' }}>
              <div>
                <p className="text-muted" style={{ fontSize: '0.9rem', fontWeight: 500 }}>Total Portfolio Value</p>
                <h1 style={{ fontSize: '2.5rem', margin: '0.5rem 0', fontWeight: 600 }}>${MOCK_PORTFOLIO.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</h1>
                <p className={MOCK_PORTFOLIO.dailyChange >= 0 ? 'text-green' : 'text-red'} style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                  {MOCK_PORTFOLIO.dailyChange >= 0 ? '+' : '-'}${Math.abs(MOCK_PORTFOLIO.dailyChange).toFixed(2)} ({MOCK_PORTFOLIO.percentChange}%) Today
                </p>
              </div>
              
              <div style={{ width: '100%', height: '200px', flex: '1 1 300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={areaData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'var(--panel-bg-hover)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                      itemStyle={{ color: 'var(--text-main)' }}
                    />
                    <Area type="monotone" dataKey="value" stroke="var(--accent-blue)" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* AI Insight */}
          <div className="card" style={{ padding: '1.5rem', borderLeft: '3px solid var(--accent-blue)', background: 'rgba(59, 130, 246, 0.05)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', fontSize: '0.95rem', marginBottom: '0.5rem' }}><Activity size={16} color="var(--accent-blue)"/> AI Insight</h3>
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>Your portfolio is heavily weighted in Tech. With the recent rally, maintaining a 15% cash position is recommended to hedge against upcoming volatility. <a href="#" style={{color:'var(--accent-blue)', textDecoration:'none'}}>Ask AI for details</a>.</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Watchlist */}
          {/* Asset Allocation */}
          <div className="card">
            <h3 style={{ fontSize: '0.95rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>Asset Allocation</h3>
            <div style={{ width: '100%', height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'var(--panel-bg-hover)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                    itemStyle={{ color: 'var(--text-main)' }}
                    formatter={(value) => `$${value}`}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '13px', color: 'var(--text-muted)' }}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Watchlist */}
          <div className="card">
            <h3 style={{ fontSize: '0.95rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>Watchlist</h3>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {MOCK_WATCHLIST.map(stock => (
                <div key={stock.ticker} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                  <span style={{ fontWeight: 500 }}>{stock.ticker}</span>
                  <div style={{ textAlign: 'right', fontSize: '0.9rem' }}>
                    <div>${stock.price.toFixed(2)}</div>
                    <div style={{ fontWeight: 500 }} className={stock.change >= 0 ? 'text-green' : 'text-red'}>{stock.change > 0 && '+'}{stock.change}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
