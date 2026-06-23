chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getSelectedText') {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab) {
        sendResponse({ text: '', title: '', url: '' });
        return;
      }
      chrome.scripting.executeScript(
        {
          target: { tabId: tab.id },
          func: () => {
            const sel = window.getSelection().toString();
            return {
              text: sel,
              title: document.title,
              url: window.location.href,
            };
          },
        },
        (results) => {
          if (chrome.runtime.lastError || !results?.[0]?.result) {
            sendResponse({ text: '', title: '', url: '' });
          } else {
            sendResponse(results[0].result);
          }
        }
      );
    });
    return true;
  }
});
