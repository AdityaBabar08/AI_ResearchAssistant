const API_URL = 'http://localhost:8080/api/research/process';

const $ = (id) => document.getElementById(id);

const els = {
  input: $('contentInput'),
  summarizeBtn: $('summarizeBtn'),
  suggestBtn: $('suggestBtn'),
  refreshBtn: $('refreshBtn'),
  clearBtn: $('clearBtn'),
  sourceInfo: $('sourceInfo'),
  sourceInfoText: $('sourceInfo').querySelector('.source-info-text'),
  outputType: $('outputType'),
  loading: $('loading'),
  error: $('error'),
  errorMessage: $('errorMessage'),
  result: $('result'),
  resultContent: $('resultContent'),
  emptyState: $('emptyState'),
  status: $('status'),
};

function showState(state) {
  els.loading.hidden = state !== 'loading';
  els.error.hidden = state !== 'error';
  els.result.hidden = state !== 'result';
  els.emptyState.hidden = state !== 'empty';
}

function setSourceInfo(type, text) {
  els.sourceInfo.className = 'source-info';
  if (type === 'success') {
    els.sourceInfo.classList.add('success');
    els.sourceInfo.querySelector('.source-info-dot').style.background = '#51cf66';
  } else {
    els.sourceInfo.classList.add('empty');
    els.sourceInfo.querySelector('.source-info-dot').style.background = '';
  }
  els.sourceInfoText.textContent = text;
  els.sourceInfo.hidden = false;
}

function hideSourceInfo() {
  els.sourceInfo.hidden = true;
}

function updateStatus(connected) {
  const dot = els.status.querySelector('.status-dot');
  const txt = els.status.querySelector('.status-text');
  if (connected) {
    dot.style.background = '#51cf66';
    dot.style.boxShadow = '0 0 8px rgba(81,207,102,0.5)';
    txt.textContent = 'Ready';
    txt.style.color = '#51cf66';
  } else {
    dot.style.background = '#ff6b6b';
    dot.style.boxShadow = '0 0 8px rgba(255,107,107,0.5)';
    txt.textContent = 'Offline';
    txt.style.color = '#ff6b6b';
  }
}

let lastSelection = '';

async function getSelectedText() {
  try {
    const res = await chrome.runtime.sendMessage({ action: 'getSelectedText' });
    if (res?.text) {
      els.input.value = res.text;
      lastSelection = res.text;
      setSourceInfo('success', 'Text loaded from page');
      return res;
    }
  } catch (e) {
    console.debug('getSelectedText:', e.message);
  }
  return null;
}

async function processContent(operation) {
  const currentVal = els.input.value.trim();
  if (!currentVal || currentVal === lastSelection.trim()) {
    await getSelectedText();
  }

  const content = els.input.value.trim();
  if (!content) {
    setSourceInfo('empty', 'Enter or select text, then choose an action');
    return;
  }

  showState('loading');
  els.outputType.textContent = operation;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, operation: operation }),
    });

    if (!response.ok) {
      throw new Error(`Server error (${response.status})`);
    }

    const text = await response.text();
    els.resultContent.textContent = text;
    showState('result');
    updateStatus(true);
  } catch (e) {
    els.errorMessage.textContent = e.message;
    showState('error');
    updateStatus(false);
  }
}

els.summarizeBtn.addEventListener('click', () => processContent('Summarize'));
els.suggestBtn.addEventListener('click', () => processContent('Suggest'));

els.refreshBtn.addEventListener('click', async () => {
  hideSourceInfo();
  const res = await getSelectedText();
  if (!res?.text) {
    setSourceInfo('empty', 'No text selected. Select text on the page and try again.');
  }
});

els.clearBtn.addEventListener('click', () => {
  els.input.value = '';
  showState('empty');
  hideSourceInfo();
  updateStatus(true);
});

document.addEventListener('DOMContentLoaded', async () => {
  showState('empty');

  const res = await getSelectedText();
  if (!res?.text) {
    await new Promise((r) => setTimeout(r, 300));
    await getSelectedText();
  }

  if (els.input.value.trim()) {
    els.summarizeBtn.focus();
  }

  updateStatus(true);
});
