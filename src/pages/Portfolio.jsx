import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { MOCK_POSITIONS } from '../store/mockData';

export default function Portfolio() {
  const [showAdd, setShowAdd] = useState(false);
  const [positions, setPositions] = useState(MOCK_POSITIONS);
  const [newTicker, setNewTicker] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const handleSave = () => {
    if (!newTicker || !newQuantity || !newPrice) return;
    const newPos = {
      ticker: newTicker.toUpperCase(),
      quantity: Number(newQuantity),
      avgPrice: Number(newPrice),
      currentPrice: Number(newPrice)
    };
    setPositions([...positions, newPos]);
    setNewTicker('');
    setNewQuantity('');
    setNewPrice('');
    setShowAdd(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Portfolio</h1>
          <p className="text-muted">Manage your holdings and track performance.</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary" style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
          <Plus size={16} /> Add Position
        </button>
      </div>

      {showAdd && (
        <div className="card" style={{ background: 'var(--panel-bg-hover)', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Add New Holding</h3>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}><input type="text" placeholder="Ticker (e.g. NVDA)" value={newTicker} onChange={e => setNewTicker(e.target.value)} className="input-field" style={{marginBottom:0}} /></div>
            <div style={{ flex: 1 }}><input type="number" placeholder="Quantity" value={newQuantity} onChange={e => setNewQuantity(e.target.value)} className="input-field" style={{marginBottom:0}} /></div>
            <div style={{ flex: 1 }}><input type="number" placeholder="Buy Price" value={newPrice} onChange={e => setNewPrice(e.target.value)} className="input-field" style={{marginBottom:0}} /></div>
            <button className="btn-primary" onClick={handleSave} style={{ width: 'auto', padding: '0 1.5rem' }}>Save</button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'var(--panel-bg-hover)', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.75rem 1.5rem', fontWeight: 500 }}>Asset</th>
              <th style={{ padding: '0.75rem 1.5rem', fontWeight: 500 }}>Quantity</th>
              <th style={{ padding: '0.75rem 1.5rem', fontWeight: 500 }}>Buy Price</th>
              <th style={{ padding: '0.75rem 1.5rem', fontWeight: 500 }}>Current Price</th>
              <th style={{ padding: '0.75rem 1.5rem', fontWeight: 500 }}>Total Value</th>
              <th style={{ padding: '0.75rem 1.5rem', fontWeight: 500 }}>Unrealized Return</th>
            </tr>
          </thead>
          <tbody>
            {positions.map(pos => {
              const value = pos.quantity * pos.currentPrice;
              const returnDollar = value - (pos.quantity * pos.avgPrice);
              const returnPercent = (returnDollar / (pos.quantity * pos.avgPrice)) * 100;
              return (
                <tr key={pos.ticker} style={{ borderTop: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-main)' }}>{pos.ticker}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>{pos.quantity}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>${pos.avgPrice.toFixed(2)}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>${pos.currentPrice.toFixed(2)}</td>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>${value.toLocaleString()}</td>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }} className={returnDollar >= 0 ? 'text-green' : 'text-red'}>
                    {returnDollar >= 0 ? '+' : '-'}${Math.abs(returnDollar).toFixed(2)} ({returnPercent.toFixed(2)}%)
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
