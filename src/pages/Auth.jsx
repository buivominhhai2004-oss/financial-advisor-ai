import React, { useState } from 'react';
import { LayoutDashboard, AlertCircle, CheckCircle, Chrome } from 'lucide-react';
import { supabase } from '../services/supabase';

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // Việc tự động chuyển hướng do App.jsx quản lý
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setSuccessMsg('Đăng ký thành công! Bạn có thể chuyển sang màn hình Đăng Nhập.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi xác thực từ Server. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) throw error;
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi xác thực Google.');
      setLoading(false);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-color)' }}>
      <div className="card" style={{ width: '100%', maxWidth: '380px', padding: '2.5rem 2rem', border: '1px solid var(--border-color)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <LayoutDashboard size={32} style={{ marginBottom: '1rem', color: '#fff' }} />
          <h2>{isLogin ? 'Sign in to FinAdvisor' : 'Create an Account'}</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>Secure access to your enterprise dashboard.</p>
        </div>

        {errorMsg && (
          <div style={{ padding: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid var(--accent-red)', color: 'var(--accent-red)', borderRadius: '6px', display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
            <AlertCircle size={16} /> {errorMsg}
          </div>
        )}

        {successMsg && (
          <div style={{ padding: '0.75rem', background: 'rgba(34,197,94,0.1)', border: '1px solid var(--accent-green)', color: 'var(--accent-green)', borderRadius: '6px', display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
            <CheckCircle size={16} /> {successMsg}
          </div>
        )}

        <form onSubmit={handleAuth}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Email</label>
            <input type="email" required placeholder="name@company.com" className="input-field" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Password</label>
            <input type="password" required placeholder="••••••••" minLength={6} className="input-field" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ marginBottom: '1rem' }}>
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0', color: 'var(--text-muted)' }}>
          <div style={{ flex: 1, borderTop: '1px solid var(--border-color)' }}></div>
          <span style={{ padding: '0 1rem', fontSize: '0.85rem', fontWeight: 500 }}>OR CONTINUE WITH</span>
          <div style={{ flex: 1, borderTop: '1px solid var(--border-color)' }}></div>
        </div>

        <button onClick={handleGoogleAuth} disabled={loading} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', padding: '0.75rem', background: 'var(--panel-bg)', color: '#fff', border: '1px solid var(--border-color)', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s', fontSize: '0.9rem' }} onMouseOver={e => e.currentTarget.style.background = 'var(--panel-bg-hover)'} onMouseOut={e => e.currentTarget.style.background = 'var(--panel-bg)'}>
          <Chrome size={18} /> Google
        </button>

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); setSuccessMsg(''); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}>
            {isLogin ? "Don't have an account? Sign up with Email" : 'Already have an Email account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
