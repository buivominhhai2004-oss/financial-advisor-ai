import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Briefcase, Home, Globe, Bot, Settings, LogOut, LayoutDashboard } from 'lucide-react';
import { supabase } from './services/supabase';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import MarketNews from './pages/MarketNews';
import AIAssistant from './pages/AIAssistant';
import Auth from './pages/Auth';
import SettingsPage from './pages/Settings';
import FloatingChat from './components/FloatingChat';

const Sidebar = ({ onLogout }) => (
    <div className="sidebar">
        <div style={{ padding: '2rem 1.5rem', marginBottom: '1rem' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.25rem' }}>
                <LayoutDashboard size={20} /> FinAdvisor
            </h2>
        </div>
        <nav style={{ flex: 1 }}>
            <NavLink to="/" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}><Home size={18}/> Dashboard</NavLink>
            <NavLink to="/portfolio" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}><Briefcase size={18}/> Portfolio</NavLink>
            <NavLink to="/market" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}><Globe size={18}/> Market</NavLink>
            <NavLink to="/ai" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}><Bot size={18}/> AI Advisor</NavLink>
            <NavLink to="/settings" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}><Settings size={18}/> Settings</NavLink>
        </nav>
        <div style={{ padding: '1rem' }}>
            <button onClick={onLogout} style={{ width: '100%', padding: '0.6rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', borderRadius: '6px' }}>
                <LogOut size={16} /> Log out
            </button>
        </div>
    </div>
);


export default function App() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Lấy session ngay khi tải ứng dụng
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        // Lắng nghe sự kiện đăng nhập / đăng xuất
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
    };

    if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Đang tải hệ thống...</div>;

    if (!session) return <Auth />;

    return (
        <Router>
            <div className="app-container">
                <Sidebar onLogout={handleLogout} />
                <main className="main-content">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/portfolio" element={<Portfolio />} />
                        <Route path="/market" element={<MarketNews />} />
                        <Route path="/ai" element={<AIAssistant />} />
                        <Route path="/settings" element={<SettingsPage session={session} />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </main>
                <FloatingChat />
            </div>
        </Router>
    );
}
