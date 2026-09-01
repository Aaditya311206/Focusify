// Script for blocked.html redirect page

document.addEventListener('DOMContentLoaded', () => {
  // Apply active theme
  chrome.storage.local.get(['theme'], (state) => {
    if (state.theme) {
      document.documentElement.setAttribute('data-theme', state.theme);
    }
  });
  const targetSiteEl = document.getElementById('target-site');
  const blockedTimerEl = document.getElementById('blocked-timer');
  const quoteTextEl = document.getElementById('quote-text');
  const quoteAuthorEl = document.getElementById('quote-author');
  const backBtn = document.getElementById('back-btn');
  const dashboardBtn = document.getElementById('dashboard-btn');

  // Quotes Database
  const quotes = [
    { text: "Concentrate every minute like a Roman and a man on doing what's before you with perfect and simple dignity.", author: "Marcus Aurelius" },
    { text: "Focus is a matter of deciding what things you're not going to do.", author: "John Carmack" },
    { text: "The successful warrior is the average man, with laser-like focus.", author: "Bruce Lee" },
    { text: "Deep work is the superpower of the 21st century.", author: "Cal Newport" },
    { text: "It is not that we have a short time to live, but that we waste a lot of it.", author: "Seneca" },
    { text: "You will never reach your destination if you stop and throw stones at every dog that barks.", author: "Winston Churchill" },
    { text: "Simplicity is the ultimate sophistication. When you focus, you can achieve anything.", author: "Leonardo da Vinci" }
  ];

  // Set random quote
  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
  quoteTextEl.textContent = `"${randomQuote.text}"`;
  quoteAuthorEl.textContent = `— ${randomQuote.author}`;

  // Parse original URL from query string
  const urlParams = new URLSearchParams(window.location.search);
  const originalUrl = urlParams.get('originalUrl');
  let cleanHostname = 'the site';

  if (originalUrl) {
    try {
      const url = new URL(originalUrl);
      cleanHostname = url.hostname;
      // Remove www.
      if (cleanHostname.startsWith('www.')) {
        cleanHostname = cleanHostname.substring(4);
      }
    } catch (e) {
      cleanHostname = originalUrl;
    }
  }
  targetSiteEl.textContent = cleanHostname;

  function formatTime(ms) {
    if (ms <= 0) return '00:00';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  let timerInterval = null;

  function updateTimer() {
    chrome.storage.local.get(['isFocusActive', 'sessionEndTime'], (state) => {
      const isFocusActive = state.isFocusActive || false;
      const endTime = state.sessionEndTime;

      if (!isFocusActive || !endTime) {
        // Focus mode disabled, auto redirect back to the target site!
        if (originalUrl) {
          window.location.href = originalUrl;
        } else {
          window.close();
        }
        return;
      }

      const now = Date.now();
      const remaining = endTime - now;

      if (remaining <= 0) {
        clearInterval(timerInterval);
        blockedTimerEl.textContent = '00:00';
        // Auto redirect back
        if (originalUrl) {
          window.location.href = originalUrl;
        }
      } else {
        blockedTimerEl.textContent = formatTime(remaining);
      }
    });
  }

  // Setup periodic check
  updateTimer();
  timerInterval = setInterval(updateTimer, 1000);

  // Button Action - Go Back (or close if no history)
  backBtn.addEventListener('click', () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.close();
    }
  });

  // Button Action - Open dashboard
  dashboardBtn.addEventListener('click', () => {
    window.location.href = 'http://localhost:5173';
  });

  // Listen for state changes (e.g., if user turns off focus session on the dashboard)
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'STATE_CHANGED') {
      updateTimer();
    }
  });
});
