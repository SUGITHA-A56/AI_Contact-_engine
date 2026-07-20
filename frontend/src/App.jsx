import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Target, 
  Sparkles, 
  Calendar, 
  Key, 
  User, 
  LogOut, 
  Settings,
  X,
  Check
} from 'lucide-react';

// Import our subcomponents
import BusinessProfile from './components/BusinessProfile';
import StrategyPlanner from './components/StrategyPlanner';
import ContentGenerator from './components/ContentGenerator';
import TrendCalendar from './components/TrendCalendar';

export default function App() {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [businessProfile, setBusinessProfile] = useState(null);
  const [activeBusiness, setActiveBusiness] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  const [apiKey, setApiKey] = useState('');
  const [tempApiKey, setTempApiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  // Auth Mode States
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  
  // Registration Form States
  const [regName, setRegName] = useState('');
  const [regBusiness, setRegBusiness] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regErr, setRegErr] = useState('');

  // Login Form States
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginErr, setLoginErr] = useState('');

  // Load state from local storage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('social_jwt_token');
    const savedUser = localStorage.getItem('social_jwt_user');
    const savedKey = localStorage.getItem('social_gemini_api_key');
    
    if (savedToken) setToken(savedToken);
    if (savedUser) {
      const u = JSON.parse(savedUser);
      setUser(u);
      setActiveBusiness(u.businessName || 'Chennai Bakers');
    }
    if (savedKey) {
      setApiKey(savedKey);
      setTempApiKey(savedKey);
    }
  }, []);

  const handleProfileUpdate = (profile) => {
    setBusinessProfile(profile);
    setActiveBusiness(profile.businessName);
  };

  const handleSelectTrend = (trendPrompt) => {
    // Inject the prompt and switch tab to generator
    localStorage.setItem('social_temp_prompt', trendPrompt);
    setActiveTab('content');
  };

  const handleLogin = () => {
    setAuthMode('login');
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!regName || !regBusiness || !regUser || !regPass) {
      setRegErr('All fields are required');
      return;
    }
    
    const savedUsers = JSON.parse(localStorage.getItem('social_registered_users') || '[]');
    if (savedUsers.find(u => u.username === regUser)) {
      setRegErr('Username is already registered');
      return;
    }

    const newUser = { name: regName, businessName: regBusiness, username: regUser, password: regPass };
    savedUsers.push(newUser);
    localStorage.setItem('social_registered_users', JSON.stringify(savedUsers));

    const mockToken = 'mock_jwt_token_' + Date.now();
    localStorage.setItem('social_jwt_token', mockToken);
    localStorage.setItem('social_jwt_user', JSON.stringify(newUser));

    const currentProfile = {
      businessName: regBusiness,
      industry: 'Bakery',
      location: 'Chennai',
      targetAudience: 'Families',
      primaryColor: '#2563eb',
      secondaryColor: '#4f46e5',
      backgroundColor: '#f8fafc'
    };
    localStorage.setItem('social_business_profile', JSON.stringify(currentProfile));
    setBusinessProfile(currentProfile);
    setActiveBusiness(regBusiness);

    setToken(mockToken);
    setUser(newUser);

    setRegName('');
    setRegBusiness('');
    setRegUser('');
    setRegPass('');
    setRegErr('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!loginUser || !loginPass) {
      setLoginErr('Username and password are required');
      return;
    }

    const savedUsers = JSON.parse(localStorage.getItem('social_registered_users') || '[]');
    let activeUser = savedUsers.find(u => u.username === loginUser && u.password === loginPass);

    if (!activeUser && loginUser === 'sugitha' && loginPass === 'sugitha') {
      activeUser = { name: 'Sugitha', username: 'sugitha', businessName: 'Chennai Bakers' };
    }

    if (!activeUser) {
      setLoginErr('Invalid username or password');
      return;
    }

    const mockToken = 'mock_jwt_token_' + Date.now();
    localStorage.setItem('social_jwt_token', mockToken);
    localStorage.setItem('social_jwt_user', JSON.stringify(activeUser));

    setToken(mockToken);
    setUser(activeUser);

    const savedProfile = JSON.parse(localStorage.getItem('social_business_profile') || '{}');
    if (savedProfile && savedProfile.businessName) {
      setBusinessProfile(savedProfile);
      setActiveBusiness(savedProfile.businessName);
    } else {
      const defaultProfile = {
        businessName: activeUser.businessName,
        industry: 'Bakery',
        location: 'Chennai',
        targetAudience: 'Families',
        primaryColor: '#2563eb',
        secondaryColor: '#4f46e5',
        backgroundColor: '#f8fafc'
      };
      localStorage.setItem('social_business_profile', JSON.stringify(defaultProfile));
      setBusinessProfile(defaultProfile);
      setActiveBusiness(activeUser.businessName);
    }

    setLoginUser('');
    setLoginPass('');
    setLoginErr('');
  };

  const handleLogout = () => {
    localStorage.removeItem('social_jwt_token');
    localStorage.removeItem('social_jwt_user');
    setToken('');
    setUser(null);
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('social_gemini_api_key', tempApiKey);
    setApiKey(tempApiKey);
    setShowSettings(false);
  };

  if (!token) {
    return (
      <div className="home-container">
        <div className="grid-overlay"></div>
        <div className="home-hero">
          <div className="hero-badge">
            <div className="hero-badge-dot"></div>
            <span>Secure Context Memory v2.0</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '2rem' }}>
            <div className="logo-icon">⚡</div>
            <div>
              <h1 className="logo-text" style={{ fontSize: '1.5rem' }}>Context Engine</h1>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.1em', display: 'block', fontWeight: 700 }}>AI BUSINESS MEMORY</span>
            </div>
          </div>
          
          <h2 style={{ fontSize: '3rem', lineHeight: '1.15', fontWeight: '800', background: 'var(--gradient-neon)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '1.5rem' }}>
            Supercharge Your Brand Memory & Content
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.6', maxWidth: '600px', marginBottom: '2rem' }}>
            Zero-cost, secure client memory workspace. Index your product knowledge base, allocate smart marketing strategy ratios, and generate custom captions and visual creatives.
          </p>

          <div style={{ maxWidth: '600px' }}>
            <div className="feature-item">
              <div className="feature-icon">💼</div>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Indexed Context Database</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>Index products & client facts as vector representations for relevant RAG-prompt assembly.</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Strategy Planner Ratios</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>Map your marketing goals dynamically to interactive SVG donut charts and calendars.</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✨</div>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Creative Template Canvas</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>Instantly generate and download customizable SVG vector & PNG creatives aligned to brand colors.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="home-auth-panel">
          <div className="auth-card">
            <div className="auth-tabs">
              <div className={`auth-tab ${authMode === 'login' ? 'active' : ''}`} onClick={() => { setAuthMode('login'); setLoginErr(''); setRegErr(''); }}>Sign In</div>
              <div className={`auth-tab ${authMode === 'register' ? 'active' : ''}`} onClick={() => { setAuthMode('register'); setLoginErr(''); setRegErr(''); }}>Create Account</div>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLoginSubmit}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Welcome back</h3>
                <div className="form-group">
                  <label className="form-label">Username / Email</label>
                  <input type="text" className="form-input" placeholder="e.g. sugitha" value={loginUser} onChange={(e) => setLoginUser(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label">Password</label>
                  <input type="password" className="form-input" placeholder="••••••••" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.9rem' }}>Sign In to Dashboard</button>
                {loginErr && <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '1rem', textAlign: 'center' }}>{loginErr}</p>}
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Get started free</h3>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" placeholder="e.g. Sugitha Admin" value={regName} onChange={(e) => setRegName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Business Name</label>
                  <input type="text" className="form-input" placeholder="e.g. Chennai Bakers" value={regBusiness} onChange={(e) => setRegBusiness(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Username / Email</label>
                  <input type="text" className="form-input" placeholder="e.g. sugitha" value={regUser} onChange={(e) => setRegUser(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label">Password</label>
                  <input type="password" className="form-input" placeholder="••••••••" value={regPass} onChange={(e) => setRegPass(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.9rem' }}>Register Account</button>
                {regErr && <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '1rem', textAlign: 'center' }}>{regErr}</p>}
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <aside className="sidebar">
        <a href="#" className="logo-container">
          <div className="logo-icon">⚡</div>
          <div>
            <h1 className="logo-text">Context Engine</h1>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.1em', display: 'block' }}>AI BUSINESS MEMORY</span>
          </div>
        </a>

        <nav>
          <ul className="nav-menu">
            <li className="nav-item">
              <a className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
                <Briefcase size={18} />
                Business Profile
              </a>
            </li>
            <li className="nav-item">
              <a className={`nav-link ${activeTab === 'strategy' ? 'active' : ''}`} onClick={() => setActiveTab('strategy')}>
                <Target size={18} />
                Strategy Planner
              </a>
            </li>
            <li className="nav-item">
              <a className={`nav-link ${activeTab === 'content' ? 'active' : ''}`} onClick={() => setActiveTab('content')}>
                <Sparkles size={18} />
                Content Engine
              </a>
            </li>
            <li className="nav-item">
              <a className={`nav-link ${activeTab === 'trends' ? 'active' : ''}`} onClick={() => setActiveTab('trends')}>
                <Calendar size={18} />
                Trend Calendar
              </a>
            </li>
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="api-key-indicator">
            <div className="api-status">
              <div className={`status-dot ${apiKey ? 'active' : 'inactive'}`}></div>
              <span style={{ color: 'var(--text-secondary)', marginLeft: '0.25rem' }}>Gemini Key</span>
            </div>
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.4rem', fontSize: '0.75rem', width: '100%', gap: '0.3rem' }}
              onClick={() => setShowSettings(true)}
            >
              <Settings size={12} />
              {apiKey ? 'Configure API Key' : 'Enter API Key'}
            </button>
          </div>
        </div>
      </aside>

      {/* Main content body */}
      <main className="main-content">
        
        {/* Top Header navbar */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '2rem', color: 'var(--text-primary)', fontWeight: '800' }}>
              {activeTab === 'profile' && 'Business Context Database'}
              {activeTab === 'strategy' && 'Strategy Optimization'}
              {activeTab === 'content' && 'Personalized Creative Hub'}
              {activeTab === 'trends' && 'Festival Trend Intel'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
              Active Client Context: <strong style={{ color: 'var(--accent-blue)' }}>{activeBusiness}</strong>
            </p>
          </div>

          {/* User Sign In simulation */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={16} style={{ color: 'var(--accent-purple)' }} />
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '600' }}>{user.name || user.username}</span>
                </div>
                <button 
                  onClick={handleLogout} 
                  style={{ background: 'none', border: 'none', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', fontSize: '0.8rem' }}
                >
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            ) : (
              <button className="btn btn-secondary" onClick={handleLogin} style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}>
                <User size={16} />
                Connect DB (JWT)
              </button>
            )}
          </div>
        </header>

        {/* Main routing rendering */}
        <div style={{ minHeight: '60vh' }}>
          {activeTab === 'profile' && (
            <BusinessProfile token={token} username={user ? user.username : ''} onProfileUpdate={handleProfileUpdate} />
          )}
          {activeTab === 'strategy' && (
            <StrategyPlanner token={token} username={user ? user.username : ''} activeBusiness={activeBusiness} businessProfile={businessProfile} apiKey={apiKey} />
          )}
          {activeTab === 'content' && (
            <ContentGenerator token={token} username={user ? user.username : ''} businessProfile={businessProfile} apiKey={apiKey} />
          )}
          {activeTab === 'trends' && (
            <TrendCalendar businessProfile={businessProfile} onSelectTrend={handleSelectTrend} username={user ? user.username : ''} />
          )}
        </div>
      </main>

      {/* Settings Modal - API Key Config */}
      {showSettings && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.55)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', margin: 'auto', position: 'relative' }}>
            <button 
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              onClick={() => setShowSettings(false)}
            >
              <X size={20} />
            </button>
            
            <div className="card-header" style={{ marginBottom: '1.5rem' }}>
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Config Gemini connection
              </h3>
              <p className="card-subtitle">Connect to the free Google AI Studio API for real generation</p>
            </div>

            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label className="form-label">Google Gemini API Key</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="AIzaSy..." 
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'block', lineHeight: '1.4' }}>
                You can get a completely free API key by visiting <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-blue)', textDecoration: 'underline' }}>Google AI Studio</a>. This key stays locally inside your browser cache.
              </span>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setShowSettings(false)} style={{ flex: 1 }}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSaveApiKey} style={{ flex: 1 }}>
                <Check size={16} />
                Save Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}