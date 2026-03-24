import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export default function Settings({ session }) {
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [loadingName, setLoadingName] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (session?.user?.id) {
      fetchProfile();
    }
  }, [session]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', session.user.id)
        .single();
      
      if (error) {
        console.error('Error fetching profile:', error);
      } else if (data) {
        setFullName(data.full_name || '');
      }
    } catch (err) {
      console.error('Unexpected error fetching profile:', err);
    }
  };

  const handleUpdateName = async (e) => {
    e.preventDefault();
    setLoadingName(true);
    setMessage('');
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', session.user.id);

      if (error) throw error;
      setMessage('Name updated successfully!');
    } catch (err) {
      setMessage(`Error updating name: ${err.message}`);
    } finally {
      setLoadingName(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!password) return;
    setLoadingPassword(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) throw error;
      setMessage('Password updated successfully!');
      setPassword('');
    } catch (err) {
      setMessage(`Error updating password: ${err.message}`);
    } finally {
      setLoadingPassword(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Settings</h1>
        <p className="text-muted">Manage your profile and authentication details.</p>
      </div>

      {message && (
        <div style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '6px', background: message.includes('Error') ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)', color: message.includes('Error') ? 'var(--text-red)' : 'var(--text-green)', border: `1px solid ${message.includes('Error') ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)'}` }}>
          {message}
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.5rem', background: 'var(--panel-bg-hover)', border: '1px solid var(--border-color)' }}>
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Profile Information</h3>
        <form onSubmit={handleUpdateName} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Full Name</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Enter your full name" 
              value={fullName} 
              onChange={(e) => setFullName(e.target.value)} 
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loadingName} style={{ width: 'fit-content', padding: '0.6rem 1.5rem' }}>
            {loadingName ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', background: 'var(--panel-bg-hover)', border: '1px solid var(--border-color)' }}>
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Change Password</h3>
        <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>New Password</label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="Enter new password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required
              minLength={6}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loadingPassword} style={{ width: 'fit-content', padding: '0.6rem 1.5rem' }}>
            {loadingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      <div className="card" style={{ background: 'var(--panel-bg)', border: '1px solid var(--border-color)' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>System Details</h3>
        <div style={{ display: 'grid', gap: '0.75rem', fontSize: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="text-muted">Email:</span>
            <span>{session?.user?.email}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="text-muted">User ID:</span>
            <span style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{session?.user?.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
