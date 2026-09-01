import React, { useState, useEffect, useRef } from 'react';
import LandingPage from './components/LandingPage/LandingPage';

const API_BASE = 'http://localhost:5050/api';

function App() {
  const [activeTab, setActiveTab] = useState('landing');
  const [blockedSites, setBlockedSites] = useState([]);
  const [isFocusActive, setIsFocusActive] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [sessionEndTime, setSessionEndTime] = useState(null);
  const [totalDuration, setTotalDuration] = useState(0);
  const [presetDuration, setPresetDuration] = useState(25); // minutes
  
  // Auth state
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('nirvana_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  
  // Theme state
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('nirvana_theme');
    return saved || 'system';
  });

  const [newDomain, setNewDomain] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [stats, setStats] = useState({
    totalBlocksAvoided: 0,
    sessionsCompleted: 0,
    dailyStats: [],
    recentHistory: []
  });

  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);

  // Send message to extension using postMessage bridge (Content Script intercepts)
  const sendExtensionMessage = (payload) => {
    return new Promise((resolve, reject) => {
      const requestId = Math.random().toString(36).substring(2, 15);
      
      const handleResponse = (event) => {
        if (event.source !== window) return;
        if (
          event.data && 
          event.data.source === 'nirvana-extension-response' && 
          event.data.requestId === requestId
        ) {
          window.removeEventListener('message', handleResponse);
          resolve(event.data.response);
        }
      };

      window.addEventListener('message', handleResponse);

      // Post message to page window
      window.postMessage({
        source: 'nirvana-dashboard-request',
        requestId,
        payload
      }, '*');

      // Timeout after 800ms
      setTimeout(() => {
        window.removeEventListener('message', handleResponse);
        reject(new Error('Extension bridge timeout'));
      }, 800);
    });
  };

  // Sync state with local extension
  const syncWithExtension = (updatedConfig, userOverride, themeOverride) => {
    const userToSync = userOverride !== undefined ? userOverride : currentUser;
    const themeToSync = themeOverride !== undefined ? themeOverride : theme;
    
    sendExtensionMessage({
      type: 'SYNC_CONFIG',
      data: {
        isFocusActive: updatedConfig.is_focus_active,
        blockedSites: updatedConfig.blocked_sites,
        sessionEndTime: updatedConfig.session_end_time,
        sessionStartTime: updatedConfig.session_start_time,
        totalDuration: updatedConfig.total_duration,
        isFocusActivePrev: isFocusActive,
        currentUser: userToSync,
        theme: themeToSync
      }
    }).catch(() => {
      // Ignore error if extension isn't bridged yet
    });
  };

  // Check extension connection
  const checkExtension = async () => {
    const isInstalled = document.documentElement.dataset.nirvanaExtensionInstalled === "true";
    if (!isInstalled) {
      setIsConnected(false);
      return;
    }

    try {
      const response = await sendExtensionMessage({ type: 'GET_CONFIG' });
      if (response && response.success) {
        setIsConnected(true);
        // Sync popup states back to React if they were changed inside the extension popup
        const data = response.data;
        if (data) {
          if (data.theme && data.theme !== theme) {
            setTheme(data.theme);
          }
          // Handle bidirection auth status
          if (data.currentUser !== undefined) {
            const extUserStr = data.currentUser ? JSON.stringify(data.currentUser) : null;
            const reactUserStr = currentUser ? JSON.stringify(currentUser) : null;
            if (extUserStr !== reactUserStr) {
              const parsed = data.currentUser || null;
              setCurrentUser(parsed);
              if (parsed) {
                localStorage.setItem('nirvana_user', JSON.stringify(parsed));
              } else {
                localStorage.removeItem('nirvana_user');
              }
            }
          }
        }
      } else {
        setIsConnected(false);
      }
    } catch (e) {
      setIsConnected(false);
    }
  };

  // Fetch config and stats from server
  const fetchData = async () => {
    try {
      // Get Config
      const configRes = await fetch(`${API_BASE}/config`);
      const configData = await configRes.json();
      
      setBlockedSites(configData.blocked_sites || []);
      setIsFocusActive(configData.is_focus_active || false);
      setSessionStartTime(configData.session_start_time);
      setSessionEndTime(configData.session_end_time);
      setTotalDuration(configData.total_duration || 0);

      // Get Stats
      const statsRes = await fetch(`${API_BASE}/stats`);
      const statsData = await statsRes.json();
      setStats(statsData);

      // Sync local extension with latest DB state
      syncWithExtension(configData);
    } catch (err) {
      console.error("Failed to fetch API data:", err);
    }
  };

  // Run initial checks & periodic updates
  useEffect(() => {
    fetchData();
    checkExtension();

    // Check extension status every 4 seconds
    const extInterval = setInterval(() => {
      checkExtension();
    }, 4000);

    return () => clearInterval(extInterval);
  }, []);

  // Update theme configurations in document element and sync to extension
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('nirvana_theme', theme);
    sendExtensionMessage({
      type: 'SYNC_CONFIG',
      data: { theme }
    }).catch(() => {});
  }, [theme]);

  // Sync user state changes to extension
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('nirvana_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('nirvana_user');
    }
    sendExtensionMessage({
      type: 'SYNC_CONFIG',
      data: { currentUser }
    }).catch(() => {});
  }, [currentUser]);

  // Listen for real-time messages from Chrome Extension via window.postMessage
  useEffect(() => {
    const handleExtensionEvent = (event) => {
      if (event.source !== window) return;
      if (
        event.data && 
        event.data.source === 'nirvana-extension-event' && 
        event.data.type === 'STATE_CHANGED'
      ) {
        const updated = event.data.data;
        if (updated.isFocusActive !== undefined) setIsFocusActive(updated.isFocusActive);
        if (updated.blockedSites !== undefined) setBlockedSites(updated.blockedSites);
        if (updated.sessionEndTime !== undefined) setSessionEndTime(updated.sessionEndTime);
        if (updated.sessionStartTime !== undefined) setSessionStartTime(updated.sessionStartTime);
        if (updated.totalDuration !== undefined) setTotalDuration(updated.totalDuration);
        if (updated.theme !== undefined) setTheme(updated.theme);
        
        if (updated.currentUser !== undefined) {
          setCurrentUser(updated.currentUser);
          if (updated.currentUser) {
            localStorage.setItem('nirvana_user', JSON.stringify(updated.currentUser));
          } else {
            localStorage.removeItem('nirvana_user');
          }
        }
        
        // Reload stats if a focus session was ended
        if (updated.isFocusActive === false && isFocusActive) {
          fetch(`${API_BASE}/stats`)
            .then(res => res.json())
            .then(data => setStats(data));
        }
      }
    };

    window.addEventListener('message', handleExtensionEvent);
    return () => window.removeEventListener('message', handleExtensionEvent);
  }, [isFocusActive]);

  // Handle countdown timer logic
  useEffect(() => {
    if (isFocusActive && sessionEndTime) {
      const calculateTimeLeft = () => {
        const now = Date.now();
        const difference = sessionEndTime - now;
        
        if (difference <= 0) {
          setTimeLeft(0);
          setIsFocusActive(false);
          setSessionEndTime(null);
          setSessionStartTime(null);
          setTotalDuration(0);
          
          // Log session completion to server
          fetch(`${API_BASE}/history`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              event_type: 'session_completed',
              details: String(Math.round(totalDuration / 60000))
            })
          }).then(() => fetchData());
          
          if (timerRef.current) clearInterval(timerRef.current);
        } else {
          setTimeLeft(difference);
        }
      };

      calculateTimeLeft();
      timerRef.current = setInterval(calculateTimeLeft, 1000);
    } else {
      setTimeLeft(0);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isFocusActive, sessionEndTime]);

  // Start Focus Session
  const handleStartFocus = async () => {
    const durationMs = presetDuration * 60 * 1000;
    const startTime = Date.now();
    const endTime = startTime + durationMs;

    try {
      const res = await fetch(`${API_BASE}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          is_focus_active: true,
          session_start_time: startTime,
          session_end_time: endTime,
          total_duration: durationMs
        })
      });
      const updatedConfig = await res.json();
      
      setIsFocusActive(true);
      setSessionStartTime(startTime);
      setSessionEndTime(endTime);
      setTotalDuration(durationMs);

      // Sync to extension
      syncWithExtension(updatedConfig);
      
      // Log session start event
      await fetch(`${API_BASE}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'session_started',
          details: `${presetDuration} minutes`
        })
      });
      
      fetchData();
    } catch (err) {
      console.error("Failed to start focus session:", err);
    }
  };

  // Stop Focus Session early
  const handleStopFocus = async () => {
    try {
      const res = await fetch(`${API_BASE}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          is_focus_active: false,
          session_start_time: null,
          session_end_time: null,
          total_duration: 0
        })
      });
      const updatedConfig = await res.json();
      
      setIsFocusActive(false);
      setSessionStartTime(null);
      setSessionEndTime(null);
      setTotalDuration(0);

      // Sync to extension
      syncWithExtension(updatedConfig);

      // Log session cancel event
      await fetch(`${API_BASE}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'session_stopped_early',
          details: 'User aborted'
        })
      });

      fetchData();
    } catch (err) {
      console.error("Failed to stop focus session:", err);
    }
  };

  // Add distracting domain
  const handleAddDomain = async (e) => {
    e.preventDefault();
    if (!newDomain.trim()) return;

    let clean = newDomain.trim().toLowerCase();
    clean = clean.replace(/^(https?:\/\/)?(www\.)?/, '');
    clean = clean.split('/')[0];

    if (blockedSites.includes(clean)) {
      setNewDomain('');
      return;
    }

    const updatedSites = [...blockedSites, clean];
    
    try {
      const res = await fetch(`${API_BASE}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blocked_sites: updatedSites })
      });
      const updatedConfig = await res.json();
      
      setBlockedSites(updatedSites);
      setNewDomain('');
      
      // Sync to extension
      syncWithExtension(updatedConfig);
    } catch (err) {
      console.error("Failed to add domain:", err);
    }
  };

  // Remove domain
  const handleDeleteDomain = async (siteToDelete) => {
    const updatedSites = blockedSites.filter(s => s !== siteToDelete);
    
    try {
      const res = await fetch(`${API_BASE}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blocked_sites: updatedSites })
      });
      const updatedConfig = await res.json();
      
      setBlockedSites(updatedSites);
      
      // Sync to extension
      syncWithExtension(updatedConfig);
    } catch (err) {
      console.error("Failed to delete domain:", err);
    }
  };

  // Add Category Presets
  const handleAddPresetCategory = async (category) => {
    const categoryPresets = {
      social: ['facebook.com', 'instagram.com', 'twitter.com', 'reddit.com', 'tiktok.com'],
      streaming: ['youtube.com', 'netflix.com', 'twitch.tv', 'primevideo.com'],
      news: ['cnn.com', 'bbc.com', 'nytimes.com'],
      gaming: ['roblox.com', 'steamcommunity.com', 'discord.com']
    };

    const sitesToAdd = categoryPresets[category] || [];
    const newUniqueSites = [...new Set([...blockedSites, ...sitesToAdd])];

    try {
      const res = await fetch(`${API_BASE}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blocked_sites: newUniqueSites })
      });
      const updatedConfig = await res.json();
      
      setBlockedSites(newUniqueSites);
      
      // Sync to extension
      syncWithExtension(updatedConfig);
    } catch (err) {
      console.error("Failed to add presets:", err);
    }
  };

  // Reset Stats
  const handleResetStats = async () => {
    if (confirm("Are you sure you want to clear all focus statistics?")) {
      try {
        await fetch(`${API_BASE}/reset-stats`, { method: 'POST' });
        
        // Tell extension to reset local counters
        sendExtensionMessage({ type: 'RESET_STATS' }).catch(() => {});
        
        fetchData();
      } catch (err) {
        console.error("Failed to reset stats:", err);
      }
    }
  };

  // Format Helper: MM:SS
  const formatTimeRemaining = (ms) => {
    if (ms <= 0) return '00:00';
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Circular progress stroke offset calculation
  const circleCircumference = 691.15;
  const percentElapsed = isFocusActive && totalDuration > 0
    ? ((totalDuration - timeLeft) / totalDuration) * 100
    : 0;
  const strokeDashoffset = circleCircumference - (percentElapsed / 100) * circleCircumference;

  if (activeTab === 'landing') {
    return <LandingPage onExplore={() => setActiveTab('dashboard')} />;
  }

  return (
    <div className="app-container">
      <div className="bg-mesh">
        <div className="mesh-orb orb-1"></div>
        <div className="mesh-orb orb-2"></div>
      </div>

      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div>
          <div className="logo">
            <div className="logo-dot"></div>
            <h1>Nirvana</h1>
          </div>
          
          <nav className="sidebar-nav">
            <button 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>
              <span>Dashboard</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'stats' ? 'active' : ''}`}
              onClick={() => setActiveTab('stats')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
              <span>Analytics</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'setup' ? 'active' : ''}`}
              onClick={() => setActiveTab('setup')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
              <span>Extension</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'landing' ? 'active' : ''}`}
              onClick={() => setActiveTab('landing')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
              <span>Landing Page</span>
            </button>
          </nav>
        </div>

        <div>
          {/* Theme Switcher */}
          <div className="sidebar-theme-switcher">
            <span className="section-label">Theme</span>
            <div className="theme-toggle-group">
              <button 
                className={`theme-toggle-btn ${theme === 'light' ? 'active' : ''}`}
                onClick={() => setTheme('light')}
                title="Light Mode"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line></svg>
                <span>Light</span>
              </button>
              <button 
                className={`theme-toggle-btn ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
                title="Dark Mode"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                <span>Dark</span>
              </button>
              <button 
                className={`theme-toggle-btn ${theme === 'system' ? 'active' : ''}`}
                onClick={() => setTheme('system')}
                title="System Theme"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                <span>System</span>
              </button>
            </div>
          </div>

          {/* Profile Card */}
          <div className="sidebar-profile-card">
            <div className="profile-info">
              <div className={`profile-avatar-circle ${currentUser ? 'premium' : ''}`}>
                {currentUser ? currentUser.name.charAt(0).toUpperCase() : 'G'}
              </div>
              <div className="profile-text">
                <span className="profile-username">{currentUser ? currentUser.name : 'Guest User'}</span>
                <span className="profile-tier">{currentUser ? 'Nirvana Premium' : 'Free Tier'}</span>
              </div>
            </div>
            {currentUser ? (
              <button 
                className="btn-logout"
                onClick={() => setCurrentUser(null)}
                title="Sign Out"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              </button>
            ) : (
              <button 
                className="btn-login-trigger"
                onClick={() => setActiveTab('stats')}
                title="Sign in for Analytics"
              >
                Sign In
              </button>
            )}
          </div>

          {/* Connection Status Widget */}
          <div className="connection-status-card" style={{ marginTop: '16px', padding: '12px 16px' }}>
            <div className="status-indicator">
              <div className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`}></div>
              <span style={{ fontSize: '11px' }}>{isConnected ? 'Connected' : 'Offline'}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-panel">
        <header className="header-area">
          <div className="header-text">
            <h2>Nirvana Workspace</h2>
            <p>Achieve mindful productivity and maintain your peak focus flow.</p>
          </div>
        </header>

        {/* Tab Content: Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-grid">
            
            {/* TIMER CARD */}
            <div className="card">
              <h3 className="card-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                Focus Session
              </h3>
              
              <div className="timer-widget">
                
                {/* PRESET CHIPS */}
                <div className="preset-picker">
                  <button 
                    disabled={isFocusActive}
                    className={`preset-btn ${presetDuration === 25 ? 'active' : ''}`}
                    onClick={() => setPresetDuration(25)}
                  >
                    25 Min
                  </button>
                  <button 
                    disabled={isFocusActive}
                    className={`preset-btn ${presetDuration === 50 ? 'active' : ''}`}
                    onClick={() => setPresetDuration(50)}
                  >
                    50 Min
                  </button>
                  <button 
                    disabled={isFocusActive}
                    className={`preset-btn ${presetDuration === 15 ? 'active' : ''}`}
                    onClick={() => setPresetDuration(15)}
                  >
                    15 Min
                  </button>
                </div>

                {/* SVG Progress Circle */}
                <div className="timer-circle-container">
                  <svg className="timer-ring" width="240" height="240">
                    <circle 
                      className="timer-ring-bg"
                      strokeWidth="6" 
                      fill="transparent" 
                      r="110" 
                      cx="120" 
                      cy="120"
                    />
                    <circle 
                      className="timer-ring-progress"
                      stroke="var(--primary)" 
                      strokeWidth="6" 
                      strokeLinecap="round"
                      fill="transparent" 
                      r="110" 
                      cx="120" 
                      cy="120"
                      style={{ strokeDashoffset }}
                    />
                  </svg>
                  
                  <div className="timer-digits-container">
                    <span className="timer-digits">
                      {isFocusActive ? formatTimeRemaining(timeLeft) : `${presetDuration}:00`}
                    </span>
                    <span className="timer-state-label">
                      {isFocusActive ? 'Stay Focused' : 'Focus Offline'}
                    </span>
                  </div>
                </div>

                {/* Timer Control Actions */}
                <div className="timer-controls">
                  {isFocusActive ? (
                    <button className="btn btn-danger" onClick={handleStopFocus}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect></svg>
                      Cancel Focus
                    </button>
                  ) : (
                    <button className="btn btn-primary" onClick={handleStartFocus}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                      Start Session
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* BLOCKLIST CARD */}
            <div className="card blocklist-container">
              <h3 className="card-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                Blocked Sites
              </h3>

              <form onSubmit={handleAddDomain} className="input-group">
                <input 
                  type="text" 
                  className="input-text" 
                  placeholder="Add domain (e.g. reddit.com)"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                />
                <button type="submit" className="btn-add">Add</button>
              </form>

              {/* Quick presets suggestions */}
              <div className="presets-section">
                <span className="section-label">Block Presets</span>
                <div className="presets-tags">
                  <button type="button" className="tag-btn" onClick={() => handleAddPresetCategory('social')}>+ Social</button>
                  <button type="button" className="tag-btn" onClick={() => handleAddPresetCategory('streaming')}>+ Streaming</button>
                  <button type="button" className="tag-btn" onClick={() => handleAddPresetCategory('gaming')}>+ Gaming</button>
                  <button type="button" className="tag-btn" onClick={() => handleAddPresetCategory('news')}>+ News</button>
                </div>
              </div>

              {/* List of blocked domains */}
              <span className="section-label">Active Blocklist ({blockedSites.length})</span>
              <div className="blocked-list">
                {blockedSites.length === 0 ? (
                  <div className="empty-state">No websites blocked yet. Add one above!</div>
                ) : (
                  blockedSites.map((site) => (
                    <div key={site} className="blocked-item">
                      <div className="site-info">
                        <div className="site-icon">{site.charAt(0)}</div>
                        <span className="site-domain">{site}</span>
                      </div>
                      <button 
                        type="button" 
                        className="btn-delete"
                        onClick={() => handleDeleteDomain(site)}
                        title="Remove website"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* QUICK HELP CARD ON DASHBOARD */}
            {!isConnected && (
              <div className="card help-card" style={{ marginTop: '0px' }}>
                <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '8px', color: 'var(--warning)' }}>
                  ⚠️ Browser Extension Offline
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--text-sub)', lineHeight: '1.5' }}>
                  Distracting sites will not be blocked until the companion extension is loaded. Navigate to the <strong>Extension</strong> tab in the sidebar to load the unpacked extension.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Stats */}
        {activeTab === 'stats' && (
          <div style={{ position: 'relative' }}>
            {!currentUser && (
              <div className="premium-lock-overlay">
                <div className="premium-lock-card">
                  <div className="lock-icon-container">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                  </div>
                  
                  {authMode === 'login' ? (
                    <>
                      <h3>Unlock Nirvana Analytics</h3>
                      <p>View detailed focus logs, distraction prevention trends, and weekly summaries. Sign in to sync analytics across your extension and dashboard.</p>
                      
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const email = e.target.email.value;
                        if (email && email.includes('@')) {
                          setCurrentUser({
                            email,
                            name: email.split('@')[0],
                            plan: 'Nirvana Pro'
                          });
                        }
                      }} className="lock-login-form">
                        <input type="email" name="email" placeholder="Enter email address" required />
                        <input type="password" name="password" placeholder="Enter password" required />
                        <button type="submit" className="btn btn-primary">Sign In & Unlock</button>
                      </form>
                      
                      <div className="google-auth-separator">
                        <span>or</span>
                      </div>
                      
                      <button 
                        type="button" 
                        className="google-auth-btn"
                        onClick={() => {
                          setCurrentUser({
                            email: 'google-user@gmail.com',
                            name: 'Google User',
                            plan: 'Nirvana Pro'
                          });
                        }}
                      >
                        <svg viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px' }}>
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                        </svg>
                        Continue with Google
                      </button>

                      <p style={{ marginTop: '16px', fontSize: '12px' }}>
                        Don't have an account? <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '700' }} onClick={() => setAuthMode('register')}>Register</span>
                      </p>
                    </>
                  ) : (
                    <>
                      <h3>Create Nirvana Account</h3>
                      <p>Sign up to lock in your custom rules, access peak-performance insights, and sync settings across devices.</p>
                      
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const email = e.target.email.value;
                        const name = e.target.username.value;
                        const pass = e.target.password.value;
                        const confirmPass = e.target.confirmPassword.value;
                        if (pass !== confirmPass) {
                          alert("Passwords do not match!");
                          return;
                        }
                        if (email && email.includes('@')) {
                          setCurrentUser({
                            email,
                            name: name || email.split('@')[0],
                            plan: 'Nirvana Pro'
                          });
                        }
                      }} className="lock-login-form">
                        <input type="text" name="username" placeholder="Choose username" required />
                        <input type="email" name="email" placeholder="Email address" required />
                        <input type="password" name="password" placeholder="Create password" required />
                        <input type="password" name="confirmPassword" placeholder="Confirm password" required />
                        <button type="submit" className="btn btn-primary">Register & Unlock</button>
                      </form>
                      
                      <div className="google-auth-separator">
                        <span>or</span>
                      </div>
                      
                      <button 
                        type="button" 
                        className="google-auth-btn"
                        onClick={() => {
                          setCurrentUser({
                            email: 'google-user@gmail.com',
                            name: 'Google User',
                            plan: 'Nirvana Pro'
                          });
                        }}
                      >
                        <svg viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '8px' }}>
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                        </svg>
                        Sign Up with Google
                      </button>

                      <p style={{ marginTop: '16px', fontSize: '12px' }}>
                        Already have an account? <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '700' }} onClick={() => setAuthMode('login')}>Sign In</span>
                      </p>
                    </>
                  )}
                  
                  <span className="lock-disclaimer" style={{ marginTop: '12px', display: 'block' }}>Core session blocking and timer tools remain 100% free.</span>
                </div>
              </div>
            )}

            <div className={!currentUser ? 'blurred-content' : ''} style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              
              {/* Stats Overview */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--primary-glow)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                  </div>
                  <div>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: '600' }}>Blocks Prevented</span>
                    <span style={{ fontSize: '28px', fontWeight: '800' }}>{stats.totalBlocksAvoided}</span>
                  </div>
                </div>

                <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--success-glow)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                  </div>
                  <div>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: '600' }}>Sessions Completed</span>
                    <span style={{ fontSize: '28px', fontWeight: '800' }}>{stats.sessionsCompleted}</span>
                  </div>
                </div>
              </div>

              {/* Daily Chart */}
              <div className="card">
                <h3 className="card-title" style={{ justifyContent: 'space-between' }}>
                  <span>Daily Distraction Shielding (Last 7 Days)</span>
                  <button className="tag-btn" onClick={handleResetStats}>Clear Stats</button>
                </h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '180px', paddingTop: '20px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  {stats.dailyStats.map((day) => {
                    const maxVal = Math.max(...stats.dailyStats.map(d => d.blocks), 5);
                    const pctHeight = (day.blocks / maxVal) * 100;
                    
                    return (
                      <div key={day.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', height: '100%', justifyContent: 'flex-end' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-sub)', fontWeight: '600' }}>
                          {day.blocks > 0 ? `${day.blocks}x` : ''}
                        </span>
                        <div style={{ 
                          width: '32px', 
                          height: `${Math.max(4, pctHeight)}%`, 
                          background: 'linear-gradient(to top, var(--primary) 0%, var(--accent) 100%)', 
                          borderRadius: '6px 6px 0 0',
                          boxShadow: day.blocks > 0 ? '0 0 12px var(--primary-glow)' : 'none',
                          transition: 'height 0.5s ease-in-out'
                        }}></div>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' }}>{day.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent History Table */}
              <div className="card">
                <h3 className="card-title">Activity Log</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '12px 8px', fontWeight: '600' }}>Time</th>
                        <th style={{ padding: '12px 8px', fontWeight: '600' }}>Event</th>
                        <th style={{ padding: '12px 8px', fontWeight: '600' }}>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentHistory.length === 0 ? (
                        <tr>
                          <td colSpan="3" style={{ padding: '24px 8px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            No activity recorded yet. Focus sessions and blocked events will appear here!
                          </td>
                        </tr>
                      ) : (
                        stats.recentHistory.map((item) => (
                          <tr key={item.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                            <td style={{ padding: '12px 8px', color: 'var(--text-sub)' }}>
                              {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </td>
                            <td style={{ padding: '12px 8px' }}>
                              <span style={{ 
                                padding: '2px 8px', 
                                borderRadius: '4px', 
                                fontSize: '11px',
                                fontWeight: '600',
                                backgroundColor: item.event_type === 'block_prevented' ? 'var(--danger-glow)' : 'var(--success-glow)',
                                color: item.event_type === 'block_prevented' ? 'var(--danger)' : 'var(--success)'
                              }}>
                                {item.event_type === 'block_prevented' ? 'Shielded Attempt' : item.event_type === 'session_completed' ? 'Completed Session' : 'Focus Action'}
                              </span>
                            </td>
                            <td style={{ padding: '12px 8px', fontWeight: '600' }}>
                              {item.event_type === 'block_prevented' ? `Blocked access to ${item.details}` : `Focused for ${item.details}`}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Tab Content: Setup Instructions */}
        {activeTab === 'setup' && (
          <div className="card">
            <h3 className="card-title">Companion Browser Extension</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ 
                backgroundColor: 'var(--bg-secondary)', 
                border: '1px solid var(--border)', 
                padding: '24px', 
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap'
              }}>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>Automatic Extension Bridge</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-sub)' }}>
                    Nirvana bridges connection securely on load. No extension ID or keys required.
                  </p>
                </div>
                <div style={{ 
                  padding: '8px 16px', 
                  borderRadius: '10px', 
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  backgroundColor: isConnected ? 'var(--success-glow)' : 'var(--danger-glow)',
                  color: isConnected ? 'var(--success)' : 'var(--danger)',
                  border: `1px solid ${isConnected ? 'var(--success)' : 'var(--danger)'}`
                }}>
                  {isConnected ? 'Connected' : 'Disconnected'}
                </div>
              </div>

              {/* Step instructions */}
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>Installation / Development Guide</h4>
                
                <div className="help-steps" style={{ marginTop: '0' }}>
                  <div className="step-item">
                    <div className="step-num">1</div>
                    <h5 className="step-title">Load Extensions Dashboard</h5>
                    <p className="step-desc">
                      Open a new tab in Google Chrome and navigate to <span className="code-inline">chrome://extensions</span>.
                    </p>
                  </div>
                  
                  <div className="step-item">
                    <div className="step-num">2</div>
                    <h5 className="step-title">Toggle Developer Mode</h5>
                    <p className="step-desc">
                      Enable the <strong>Developer mode</strong> switch in the top-right corner of the Extensions dashboard.
                    </p>
                  </div>

                  <div className="step-item">
                    <div className="step-num">3</div>
                    <h5 className="step-title">Load Unpacked Directory</h5>
                    <p className="step-desc">
                      Click the <strong>Load unpacked</strong> button on the top-left and select the <span className="code-inline">extension</span> folder of this project: <br/>
                      <span className="code-inline" style={{ wordBreak: 'break-all' }}>c:\Projects\Focusify Final\extension</span>
                    </p>
                  </div>
                </div>

                <div className="step-item" style={{ marginTop: '20px' }}>
                  <h5 className="step-title">Deploying to Chrome Web Store</h5>
                  <p className="step-desc" style={{ fontSize: '13px', lineHeight: '1.6' }}>
                    When publishing your extension to the Chrome Web Store:
                    <br />
                    1. Zip the files inside the <span className="code-inline">extension/</span> folder and upload it to the Developer Dashboard.
                    <br />
                    2. The bridge will continue to work <strong>automatically</strong> because the content script matches the page headers. No code changes are required on the web server or extension!
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
