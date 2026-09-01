// Popup Script for Nirvana Companion

document.addEventListener('DOMContentLoaded', () => {
  const statusBadge = document.getElementById('status-badge');
  const timerText = document.getElementById('timer-text');
  const toggleBtn = document.getElementById('toggle-btn');
  const blockedCountEl = document.getElementById('blocked-count');
  const avoidedCountEl = document.getElementById('avoided-count');
  const miniListEl = document.getElementById('mini-list');
  const circle = document.getElementById('timer-progress');
  const quickAddForm = document.getElementById('quick-add-form');
  const quickAddInput = document.getElementById('quick-add-input');
  
  // Profile elements
  const profileCard = document.getElementById('profile-card');
  const profileAvatar = document.getElementById('profile-avatar');
  const profileName = document.getElementById('profile-name');
  const profileEmail = document.getElementById('profile-email');
  const authActionBtn = document.getElementById('auth-action-btn');
  const themeRadios = document.querySelectorAll('input[name="theme-choice"]');

  // Setup circular progress
  const radius = circle.r.baseVal.value;
  const circumference = radius * 2 * Math.PI;
  circle.style.strokeDasharray = `${circumference} ${circumference}`;
  circle.style.strokeDashoffset = circumference;

  let countdownInterval = null;

  function setProgress(percent) {
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
  }

  function formatTime(ms) {
    if (ms <= 0) return '00:00';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  // 1. Tab Switching Navigation
  const navButtons = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.target;
      
      navButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(pane => pane.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(`tab-${targetTab}`).classList.add('active');
    });
  });

  // 2. Setup Theme options
  chrome.storage.local.get(['theme'], (state) => {
    const activeTheme = state.theme || 'system';
    document.documentElement.setAttribute('data-theme', activeTheme);
    const radio = document.querySelector(`input[name="theme-choice"][value="${activeTheme}"]`);
    if (radio) radio.checked = true;
  });

  themeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const selectedTheme = e.target.value;
      document.documentElement.setAttribute('data-theme', selectedTheme);
      chrome.runtime.sendMessage({
        type: 'SYNC_CONFIG',
        syncToServer: false,
        data: { theme: selectedTheme }
      });
    });
  });

  // 3. Setup authentication actions
  authActionBtn.addEventListener('click', () => {
    chrome.storage.local.get(['currentUser'], (state) => {
      const user = state.currentUser;
      if (user) {
        // Sign out
        chrome.runtime.sendMessage({
          type: 'SYNC_CONFIG',
          syncToServer: false,
          data: { currentUser: null }
        }, () => {
          updateUI();
        });
      } else {
        // Sign in: open Nirvana Web Dashboard
        chrome.tabs.create({ url: 'http://localhost:5173' });
      }
    });
  });

  // 4. Quick Add domain form
  quickAddForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const domain = quickAddInput.value.trim().toLowerCase()
      .replace(/^(https?:\/\/)?(www\.)?/, '')
      .split('/')[0];
      
    if (!domain) return;
    
    chrome.storage.local.get(['blockedSites'], (state) => {
      const sites = state.blockedSites || [];
      if (!sites.includes(domain)) {
        const newSites = [...sites, domain];
        chrome.runtime.sendMessage({
          type: 'SYNC_CONFIG',
          syncToServer: true,
          data: { blockedSites: newSites }
        }, () => {
          quickAddInput.value = '';
          updateUI();
        });
      } else {
        quickAddInput.value = '';
      }
    });
  });

  // 5. Update UI values and states
  function updateUI() {
    chrome.storage.local.get([
      'isFocusActive',
      'blockedSites',
      'sessionEndTime',
      'sessionStartTime',
      'totalDuration',
      'blockedAttemptsCount',
      'currentUser',
      'theme'
    ], (state) => {
      // Clear previous interval
      if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
      }

      const isFocusActive = state.isFocusActive || false;
      const blockedSites = state.blockedSites || [];
      const blockedAttempts = state.blockedAttemptsCount || 0;
      const user = state.currentUser;
      const activeTheme = state.theme || 'system';

      // Update theme UI attribute
      document.documentElement.setAttribute('data-theme', activeTheme);
      const radio = document.querySelector(`input[name="theme-choice"][value="${activeTheme}"]`);
      if (radio) radio.checked = true;

      // Update counters
      blockedCountEl.textContent = blockedSites.length;
      avoidedCountEl.textContent = blockedAttempts;

      // Update profile status
      if (user) {
        profileCard.className = 'profile-card premium';
        profileAvatar.textContent = user.name ? user.name.charAt(0).toUpperCase() : 'U';
        profileAvatar.style.backgroundColor = 'var(--primary-color)';
        profileAvatar.style.color = 'white';
        profileName.textContent = user.name || 'Nirvana Premium User';
        profileEmail.textContent = user.email || 'Premium Plan';
        authActionBtn.textContent = 'Sign Out';
      } else {
        profileCard.className = 'profile-card free';
        profileAvatar.textContent = 'G';
        profileAvatar.style.backgroundColor = 'var(--bg-secondary)';
        profileAvatar.style.color = 'var(--text-secondary)';
        profileName.textContent = 'Guest User';
        profileEmail.textContent = 'Nirvana Free Tier';
        authActionBtn.textContent = 'Sign In';
      }

      // Update shielded list dynamically
      miniListEl.innerHTML = '';
      if (blockedSites.length === 0) {
        miniListEl.innerHTML = '<div class="empty-state">No websites shielded yet.</div>';
      } else {
        blockedSites.forEach(site => {
          const item = document.createElement('div');
          item.className = 'mini-list-item';
          item.innerHTML = `
            <span class="site-domain">${site}</span>
            <button class="btn-tag-delete" title="Unshield website">&times;</button>
          `;
          
          item.querySelector('.btn-tag-delete').addEventListener('click', () => {
            const newSites = blockedSites.filter(s => s !== site);
            chrome.runtime.sendMessage({
              type: 'SYNC_CONFIG',
              syncToServer: true,
              data: { blockedSites: newSites }
            }, () => {
              updateUI();
            });
          });
          
          miniListEl.appendChild(item);
        });
      }

      if (isFocusActive && state.sessionEndTime) {
        // Active focusing state
        statusBadge.textContent = 'Focusing';
        statusBadge.className = 'badge focusing';
        toggleBtn.textContent = 'Stop Focus';
        toggleBtn.className = 'btn btn-danger';

        const runTimer = () => {
          const now = Date.now();
          const remaining = state.sessionEndTime - now;

          if (remaining <= 0) {
            clearInterval(countdownInterval);
            timerText.textContent = '00:00';
            setProgress(100);
            updateUI(); // Reload UI to match background reset
          } else {
            timerText.textContent = formatTime(remaining);
            const total = state.totalDuration || (25 * 60 * 1000);
            const elapsed = total - remaining;
            const percentage = Math.min(100, Math.max(0, (elapsed / total) * 100));
            setProgress(percentage);
          }
        };

        runTimer();
        countdownInterval = setInterval(runTimer, 1000);
      } else {
        // Idle state
        statusBadge.textContent = 'Idle';
        statusBadge.className = 'badge idle';
        toggleBtn.textContent = 'Start Focus';
        toggleBtn.className = 'btn btn-primary';
        timerText.textContent = '25:00';
        setProgress(0);
      }
    });
  }

  // Toggle button action
  toggleBtn.addEventListener('click', () => {
    chrome.storage.local.get(['isFocusActive', 'blockedSites'], (state) => {
      const currentlyActive = state.isFocusActive || false;
      
      if (currentlyActive) {
        // Stop session
        chrome.runtime.sendMessage({
          type: 'SYNC_CONFIG',
          syncToServer: true,
          data: {
            isFocusActive: false,
            sessionEndTime: null,
            sessionStartTime: null,
            totalDuration: 0
          }
        }, () => {
          updateUI();
        });
      } else {
        // Start a default 25 minutes session
        const duration = 25 * 60 * 1000;
        const startTime = Date.now();
        const endTime = startTime + duration;

        chrome.runtime.sendMessage({
          type: 'SYNC_CONFIG',
          syncToServer: true,
          data: {
            isFocusActive: true,
            sessionEndTime: endTime,
            sessionStartTime: startTime,
            totalDuration: duration
          }
        }, () => {
          updateUI();
        });
      }
    });
  });

  // Listen for changes from background
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'STATE_CHANGED') {
      updateUI();
    }
  });

  // Initial load
  updateUI();
});
