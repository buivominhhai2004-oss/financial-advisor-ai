import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, AlertTriangle } from 'lucide-react';
import { askGemini } from '../services/gemini';
import { fetchMarketNews, fetchQuote } from '../services/finnhub';
import { supabase } from '../services/supabase';

export default function AIAssistant() {
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState([
    { role: 'assistant', text: "Xin chào! Mình là Trợ lý Cố vấn AI. Mọi câu trả lời của mình sẽ được cá nhân hoá dựa trên Danh mục đầu tư thực tế của bạn. Bạn có hỏi gì về thị trường hôm nay?" }
  ]);
  const [loading, setLoading] = useState(false);
  const [contextObj, setContextObj] = useState({});
  const endRef = useRef(null);

  useEffect(() => {
    const initBrainContext = async () => {
      let buildContext = {
         profileSummary: "Khách vãng lai (Chưa đăng nhập)",
         portfolioHoldings: "Danh mục trống.",
         marketData: "N/A",
         newsHeadlines: "Đang tải tin tức..."
      };

      try {
        // 1. Headlines
        const news = await fetchMarketNews('general');
        if(Array.isArray(news)) {
          buildContext.newsHeadlines = news.slice(0, 3).map(n => n.headline).join('; ');
        }

        // 2. Profile
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
           setContextObj(buildContext);
           return;
        }

        const { data: profile } = await supabase.from('profiles').select('full_name, email').eq('id', user.id).single();
        buildContext.profileSummary = `Tài khoản: ${profile?.full_name || profile?.email || user.email}`;

        // 3. Portfolios
        const { data: portfolios } = await supabase.from('portfolios').select('id').eq('user_id', user.id).limit(1);
        if (!portfolios || portfolios.length === 0) {
           setContextObj(buildContext);
           return;
        }

        // 4. Holdings
        const { data: holdings } = await supabase.from('holdings').select('*').eq('portfolio_id', portfolios[0].id);
        if (!holdings || holdings.length === 0) {
           setContextObj(buildContext);
           return;
        }

        // 5. Market Data
        const holdingStrs = [];
        const marketStrs = [];
        await Promise.all(holdings.map(async (h) => {
          try {
            const quote = await fetchQuote(h.ticker);
            holdingStrs.push(`${h.quantity} cổ phiếu ${h.ticker} (Mua ở giá: $${h.average_cost})`);
            marketStrs.push(`${h.ticker} giá MKT = $${quote?.c || 'N/A'}`);
          } catch(e) {
            holdingStrs.push(`${h.quantity} cổ phiếu ${h.ticker}`);
          }
        }));

        buildContext.portfolioHoldings = holdingStrs.join(', ');
        buildContext.marketData = marketStrs.join(', ');
        
        setContextObj(buildContext);
      } catch(err) {
         console.warn("Lỗi đồng bộ Context AI:", err);
         setContextObj(buildContext); // Fallback an toàn
      }
    };

    initBrainContext();
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat, loading]);

  const fireSuggestion = async (suggestion) => {
    if(loading) return;
    setMsg("");
    setChat(prev => [...prev, { role: 'user', text: suggestion }]);
    setLoading(true);
    try {
      const reply = await askGemini(suggestion, contextObj);
      setChat(prev => [...prev, { role: 'assistant', text: reply }]);
    } catch (err) {
      setChat(prev => [...prev, { role: 'assistant', text: `🚨 ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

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
      setChat(prev => [...prev, { role: 'assistant', text: `🚨 Lỗi API: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: 'calc(100vh - 4rem)', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ marginBottom: '0.5rem' }}>Trợ lý Cố vấn AI</h2>
      <p className="text-muted" style={{ marginBottom: '1rem' }}>AI tự động cấu trúc ngữ cảnh từ tài khoản của bạn để trả lời.</p>
      
      <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '6px', display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1.5rem', color: 'var(--accent-red)', fontSize: '0.85rem' }}>
        <AlertTriangle size={16} /> <span><strong>DISCLAIMER:</strong> This AI tool is for educational purposes only and provides <strong>no financial advice</strong>.</span>
      </div>

      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
        <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {chat.map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: '1rem', alignSelf: c.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
              {c.role === 'assistant' && <div style={{ minWidth: '32px', height: '32px', borderRadius: '50%', background: 'var(--panel-bg-hover)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bot size={18} color="var(--text-main)"/></div>}
              <div style={{ background: c.role === 'user' ? '#fff' : 'var(--panel-bg-hover)', color: c.role === 'user' ? '#000' : 'var(--text-main)', padding: '0.75rem 1rem', borderRadius: '6px', fontSize: '0.95rem', border: c.role === 'assistant' ? '1px solid var(--border-color)' : 'none', lineHeight: '1.6' }}>
                <div dangerouslySetInnerHTML={{__html: c.text.replace(/\n/g, '<br/>')}} />
                
                {i === 0 && chat.length === 1 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                    {['Hồ sơ đầu tư của tôi trông thế nào?', 'Tóm tắt tin tức MKT mới nhất', 'Danh mục của tôi có an toàn không?'].map(suggestion => (
                      <button key={suggestion} onClick={() => fireSuggestion(suggestion)} style={{ background: 'var(--bg-color)', border: '1px solid var(--border-color)', padding: '0.5rem 0.85rem', borderRadius: '20px', fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left' }} onMouseOver={e=> {e.target.style.color='var(--accent-blue)'; e.target.style.borderColor='var(--accent-blue)';}} onMouseOut={e=> {e.target.style.color='var(--text-muted)'; e.target.style.borderColor='var(--border-color)';}}>
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}

              </div>
            </div>
          ))}
          {loading && <div className="text-muted" style={{ fontSize: '0.85rem', paddingLeft: '3rem' }}>Gemini is analyzing structured context...</div>}
          <div ref={endRef} />
        </div>
        <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)', background: 'var(--bg-color)' }}>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Type a message to Gemini..." className="input-field" style={{ marginBottom: 0, flex: 1 }} disabled={loading} />
            <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }} disabled={loading}><Send size={16} /> Send</button>
          </form>
        </div>
      </div>
    </div>
  );
}
