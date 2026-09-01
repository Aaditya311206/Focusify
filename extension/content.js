// Content Script to bridge Focusify Dashboard webpage and Background Script

// Check if this is the authorized Nirvana Dashboard (via meta tag)
const isNirvanaDashboard = document.querySelector('meta[name="nirvana-client"]') !== null;

if (isNirvanaDashboard) {
  // Mark document element to let React know the extension is active
  document.documentElement.dataset.nirvanaExtensionInstalled = "true";

  // Dispatch custom event in case React loaded earlier
  window.dispatchEvent(new CustomEvent('NirvanaExtensionReady'));

  // Listen for messages from the React page window
  window.addEventListener('message', (event) => {
    // Only accept messages from our own window
    if (event.source !== window) return;

    const data = event.data;
    if (data && data.source === 'nirvana-dashboard-request') {
      const { requestId, payload } = data;

      // Forward request to background service worker
      chrome.runtime.sendMessage(payload, (response) => {
        // Post response back to page window
        window.postMessage({
          source: 'nirvana-extension-response',
          requestId,
          response
        }, '*');
      });
    }
  });

  // Listen for messages from the background script
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'STATE_CHANGED') {
      // Forward state changes to the dashboard page window
      window.postMessage({
        source: 'nirvana-extension-event',
        type: 'STATE_CHANGED',
        data: message.data
      }, '*');
    }
  });
}
