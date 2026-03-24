import React, { useState, useRef, useEffect } from 'react';
import { Bot, Minus, MessageCircle, Send } from 'lucide-react';
import { askGemini } from '../services/gemini';
import { fetchQuote } from '../services/finnhub';
import { supabase } from '../services/supabase';

export default function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState([
    { role: 'assistant', text: "Chat nhanh với Trợ lý AI! Bạn cần giúp gì?" }
  ]);
  const [loading, setLoading] = useState(false);
  const [contextObj, setContextObj] = useState({});
  const endRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const initBrainContext = async () => {
      let buildContext = {
         profileSummary: "Chưa đăng nhập",
         portfolioHoldings: "Trống.",
         marketData: "N/A",
         newsHeadlines: ""
      };

      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setContextObj(buildContext); return; }

        const { data: profile } = await supabase.from('profiles').select('full_name, email').eq('id', user.id).single();
        buildContext.profileSummary = `Tài khoản: ${profile?.full_name || profile?.email || user.email}`;

        const { data: portfolios } = await supabase.from('portfolios').select('id').eq('user_id', user.id).limit(1);
        if (!portfolios || portfolios.length === 0) { setContextObj(buildContext); return; }

        const { data: holdings } = await supabase.from('holdings').select('*').eq('portfolio_id', portfolios[0].id);
        if (holdings && holdings.length > 0) {
            const holdingStrs = [];
            const marketStrs = [];
            await Promise.all(holdings.map(async (h) => {
              try {
                const quote = await fetchQuote(h.ticker);
                holdingStrs.push(`${h.quantity} cp ${h.ticker} (Mua: $${h.average_cost})`);
                marketStrs.push(`${h.ticker} MKT=$${quote?.c || 'N/A'}`);
              } catch(e) {
                holdingStrs.push(`${h.quantity} cp ${h.ticker}`);
              }
            }));
            buildContext.portfolioHoldings = holdingStrs.join(', ');
            buildContext.marketData = marketStrs.join(', ');
        }
        setContextObj(buildContext);
      } catch(err) {
         console.warn("Lỗi đồng bộ Context AI Mini:", err);
         setContextObj(buildContext);
      }
    };
    initBrainContext();
  }, [isOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat, loading, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if(!msg.trim()) return;

    const userMessage = msg;
    setChat(prev => [...prev, { role: 'user', text: userMessage }]);
    setMsg("");
    setLoading(true);

    try {
      const reply = await askGemini(userMessage, contextObj);
      setChat(prev => [...prev, { role: 'assistant', text: reply }]);
    } catch (err) {
      setChat(prev => [...prev, { role: 'assistant', text: `Lỗi: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#fff',
          color: '#000',
          border: 'none',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          display: isOpen ? 'none' : 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 1000,
          transition: 'transform 0.2s',
        }}
        onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        <MessageCircle size={24} />
      </button>

      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '360px',
          height: '500px',
          backgroundColor: 'var(--panel-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.8)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1000,
          overflow: 'hidden'
        }}>
          <div style={{ 
            padding: '1rem', 
            borderBottom: '1px solid var(--border-color)', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            backgroundColor: 'var(--panel-bg-hover)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bot size={20} color="var(--accent-blue)" />
              <span style={{ fontWeight: 600, fontSize: '1rem' }}>AI Quick Chat</span>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
              <Minus size={20} />
            </button>
          </div>

          <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {chat.map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem', alignSelf: c.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                <div style={{ 
                  background: c.role === 'user' ? '#fff' : 'var(--panel-bg-hover)', 
                  color: c.role === 'user' ? '#000' : 'var(--text-main)', 
                  padding: '0.6rem 0.8rem', 
                  borderRadius: '12px', 
                  borderTopRightRadius: c.role === 'user' ? '2px' : '12px',
                  borderTopLeftRadius: c.role === 'assistant' ? '2px' : '12px',
                  fontSize: '0.9rem', 
                  border: c.role === 'assistant' ? '1px solid var(--border-color)' : 'none', 
                  lineHeight: '1.5' 
                }}>
                  <div dangerouslySetInnerHTML={{__html: c.text.replace(/\n/g, '<br/>')}} />
                </div>
              </div>
            ))}
            {loading && <div className="text-muted" style={{ fontSize: '0.8rem', alignSelf: 'flex-start' }}>Đang nghĩ...</div>}
            <div ref={endRef} />
          </div>

          <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
            <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                value={msg} 
                onChange={e => setMsg(e.target.value)} 
                placeholder="Hỏi nhanh..." 
                className="input-field" 
                style={{ marginBottom: 0, flex: 1, padding: '0.6rem', fontSize: '0.9rem' }} 
                disabled={loading} 
              />
              <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '0.5rem 0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }} disabled={loading}>
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
