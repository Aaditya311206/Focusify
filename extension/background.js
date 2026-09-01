// Background Service Worker for Focusify with API Sync

const API_BASE = 'http://localhost:5050/api';

// Default state
const DEFAULT_STATE = {
  isFocusActive: false,
  blockedSites: [],
  sessionEndTime: null,
  sessionStartTime: null,
  totalDuration: 0,
  blockedAttemptsCount: 0,
  currentUser: null,
  theme: 'system'
};

// Initialize storage on installation & sync from server
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(Object.keys(DEFAULT_STATE), (result) => {
    const updates = {};
    for (const key in DEFAULT_STATE) {
      if (result[key] === undefined) {
        updates[key] = DEFAULT_STATE[key];
      }
    }
    if (Object.keys(updates).length > 0) {
      chrome.storage.local.set(updates, () => {
        syncFromServer();
      });
    } else {
      syncFromServer();
    }
  });
});

// Periodic sync with Express Backend (every 10 seconds)
chrome.alarms.create('syncAlarm', { periodInMinutes: 0.15 }); // approx 9 seconds

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'syncAlarm') {
    syncFromServer();
  } else if (alarm.name === 'focusTimer') {
    endFocusSession();
  }
});

function syncFromServer() {
  fetch(`${API_BASE}/config`)
    .then(res => res.json())
    .then(config => {
      chrome.storage.local.get(['isFocusActive', 'sessionEndTime'], (local) => {
        const updates = {
          isFocusActive: config.is_focus_active || false,
          blockedSites: config.blocked_sites || [],
          sessionEndTime: config.session_end_time,
          sessionStartTime: config.session_start_time,
          totalDuration: config.total_duration || 0
        };

        chrome.storage.local.set(updates);

        // Manage alarms
        if (updates.isFocusActive && updates.sessionEndTime) {
          // If the alarm timestamp changed or isn't set, reset alarm
          if (local.sessionEndTime !== updates.sessionEndTime || !local.isFocusActive) {
            chrome.alarms.clear('focusTimer', () => {
              const remaining = updates.sessionEndTime - Date.now();
              if (remaining > 0) {
                chrome.alarms.create('focusTimer', { when: updates.sessionEndTime });
              } else {
                endFocusSession();
              }
            });
          }
        } else {
          chrome.alarms.clear('focusTimer');
        }

        notifyStateChange(updates);
      });
    })
    .catch(() => {
      // Backend is offline, ignore and fallback to local state
    });
}

// Helper: Check if a URL matches any blocked site
function isBlocked(urlStr, blockedSites) {
  if (!urlStr) return false;
  
  // Don't block extension pages or chrome:// URLs
  if (urlStr.startsWith('chrome-extension://') || urlStr.startsWith('chrome://')) {
    return false;
  }

  try {
    const url = new URL(urlStr);
    const hostname = url.hostname.toLowerCase();
    const cleanHostname = hostname.startsWith('www.') ? hostname.substring(4) : hostname;
    
    return blockedSites.some(site => {
      const cleanSite = site.trim().toLowerCase().replace(/^www\./, '');
      if (!cleanSite) return false;
      return cleanHostname === cleanSite || cleanHostname.endsWith('.' + cleanSite);
    });
  } catch (e) {
    return false;
  }
}

// Redirect tab if it is a blocked site
function checkAndRedirectTab(tabId, url) {
  if (!url) return;

  chrome.storage.local.get(['isFocusActive', 'blockedSites', 'blockedAttemptsCount'], (state) => {
    if (state.isFocusActive && isBlocked(url, state.blockedSites || [])) {
      // Increment blocked count locally
      const newCount = (state.blockedAttemptsCount || 0) + 1;
      chrome.storage.local.set({ blockedAttemptsCount: newCount });

      // Extract hostname
      let host = url;
      try {
        host = new URL(url).hostname;
      } catch (e) {}

      // Log block prevented event to backend server
      fetch(`${API_BASE}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'block_prevented',
          details: host
        })
      }).catch(() => {});

      // Notify external scripts if any are listening
      notifyStateChange({ blockedAttemptsCount: newCount });

      // Redirect to blocked page
      const blockedUrl = chrome.runtime.getURL('blocked.html') + 
        `?originalUrl=${encodeURIComponent(url)}`;
      chrome.tabs.update(tabId, { url: blockedUrl });
    }
  });
}

// Listen for tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    checkAndRedirectTab(tabId, changeInfo.url);
  }
});

// Listen for navigation attempts
chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  // Only redirect main frame navigation
  if (details.frameId === 0) {
    checkAndRedirectTab(details.tabId, details.url);
  }
});

function endFocusSession() {
  chrome.storage.local.get(['totalDuration'], (state) => {
    const durationMin = Math.round((state.totalDuration || 25 * 60 * 1000) / 60000);
    
    // Update server
    fetch(`${API_BASE}/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        is_focus_active: false,
        session_start_time: null,
        session_end_time: null,
        total_duration: 0
      })
    })
    .then(() => {
      // Log session completed event
      return fetch(`${API_BASE}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'session_completed',
          details: String(durationMin)
        })
      });
    })
    .catch(() => {});
  });

  chrome.storage.local.set({
    isFocusActive: false,
    sessionEndTime: null,
    sessionStartTime: null,
    totalDuration: 0
  }, () => {
    chrome.alarms.clear('focusTimer');
    
    // Show a browser notification
    chrome.notifications?.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Focus Session Completed!',
      message: 'Excellent work staying focused! Take a short break now.',
      priority: 2
    });

    notifyStateChange({
      isFocusActive: false,
      sessionEndTime: null,
      sessionStartTime: null,
      totalDuration: 0
    });
  });
}

// Helper: Broadcast state changes
function notifyStateChange(updatedState) {
  chrome.runtime.sendMessage({ type: 'STATE_CHANGED', data: updatedState }).catch(() => {
    // Ignore error if no listeners
  });
}

// Listen for messages (both from popup and externally from webpage dashboard)
function handleMessage(message, sender, sendResponse) {
  if (!message || !message.type) return false;

  if (message.type === 'GET_CONFIG') {
    chrome.storage.local.get(Object.keys(DEFAULT_STATE), (state) => {
      sendResponse({ success: true, data: state });
    });
    return true; // Keep channel open
  }

  if (message.type === 'SYNC_CONFIG') {
    const newState = message.data || {};
    
    const updates = {};
    if (newState.isFocusActive !== undefined) updates.isFocusActive = newState.isFocusActive;
    if (newState.blockedSites !== undefined) updates.blockedSites = newState.blockedSites;
    if (newState.sessionEndTime !== undefined) updates.sessionEndTime = newState.sessionEndTime;
    if (newState.sessionStartTime !== undefined) updates.sessionStartTime = newState.sessionStartTime;
    if (newState.totalDuration !== undefined) updates.totalDuration = newState.totalDuration;
    if (newState.currentUser !== undefined) updates.currentUser = newState.currentUser;
    if (newState.theme !== undefined) updates.theme = newState.theme;
    
    if (updates.isFocusActive && !newState.isFocusActivePrev) {
      updates.blockedAttemptsCount = 0;
    }

    chrome.storage.local.set(updates, () => {
      if (updates.isFocusActive && updates.sessionEndTime) {
        chrome.alarms.clear('focusTimer', () => {
          chrome.alarms.create('focusTimer', { when: updates.sessionEndTime });
        });
      } else if (updates.isFocusActive === false) {
        chrome.alarms.clear('focusTimer');
      }

      if (message.syncToServer) {
        // Sync config back to the Express API server
        fetch(`${API_BASE}/config`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            is_focus_active: updates.isFocusActive,
            session_end_time: updates.sessionEndTime,
            session_start_time: updates.sessionStartTime,
            total_duration: updates.totalDuration
          })
        })
        .then(() => {
          // Log start/stop history event
          const eventType = updates.isFocusActive ? 'session_started' : 'session_stopped_early';
          const details = updates.isFocusActive 
            ? `${Math.round(updates.totalDuration / 60000)} minutes`
            : 'User aborted';
            
          return fetch(`${API_BASE}/history`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_type: eventType, details })
          });
        })
        .catch(err => console.error("Error syncing with backend:", err));
      }

      notifyStateChange(updates);
      sendResponse({ success: true, data: updates });
    });
    return true;
  }

  if (message.type === 'RESET_STATS') {
    chrome.storage.local.set({ blockedAttemptsCount: 0 }, () => {
      notifyStateChange({ blockedAttemptsCount: 0 });
      sendResponse({ success: true });
    });
    return true;
  }

  return false;
}

// Listen for internal extension messages
chrome.runtime.onMessage.addListener(handleMessage);

// Listen for external messages (from webpage dashboard)
chrome.runtime.onMessageExternal.addListener(handleMessage);
