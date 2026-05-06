// 护士站交班大屏 - 前端逻辑

const API_BASE = '';
let refreshInterval = 60000; // 1 minute default
let ttsEnabled = true;
let currentItems = [];
let lastFetchTime = null;

// DOM Elements
const elements = {
  deptName: document.getElementById('dept-name'),
  shiftType: document.getElementById('shift-type'),
  currentTime: document.getElementById('current-time'),
  btnRefresh: document.getElementById('btn-refresh'),
  btnMute: document.getElementById('btn-mute'),
  ordersList: document.getElementById('orders-list'),
  appointmentsList: document.getElementById('appointments-list'),
  billingList: document.getElementById('billing-list'),
  ordersCount: document.getElementById('orders-count'),
  appointmentsCount: document.getElementById('appointments-count'),
  billingCount: document.getElementById('billing-count'),
  totalCount: document.getElementById('total-count'),
  highPriorityCount: document.getElementById('high-priority-count'),
  lastRefreshTime: document.getElementById('last-refresh-time')
};

// Initialize
function initScreen() {
  updateTime();
  setInterval(updateTime, 1000);

  // Set up event listeners
  elements.btnRefresh.addEventListener('click', refreshNow);
  elements.btnMute.addEventListener('click', toggleMute);

  // Load initial data
  pollData();

  // Set up auto-refresh
  setInterval(pollData, refreshInterval);

  // Set up TTS listener from main process
  if (window.addEventListener) {
    window.addEventListener('message', handleTTSMessage);
  }
}

// Update clock
function updateTime() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  elements.currentTime.textContent = timeStr;
}

// Fetch data from API
async function pollData() {
  try {
    const response = await fetch(`${API_BASE}/api/handoff-items`);
    if (!response.ok) throw new Error('Failed to fetch');

    const data = await response.json();
    const newItems = data.items || [];

    // Check for new items
    if (newItems.length > 0) {
      const newItemIds = newItems.filter(n => !currentItems.find(c => c.id === n.id)).map(n => n.id);
      renderItems(newItems);

      if (newItemIds.length > 0 && ttsEnabled) {
        highlightNew(newItemIds);
        speakNewItems(newItems.filter(n => newItemIds.includes(n.id)));
      }
    } else {
      renderItems([]);
    }

    lastFetchTime = new Date();
    elements.lastRefreshTime.textContent = lastFetchTime.toLocaleTimeString('zh-CN');

    // Show notification if there are new high priority items
    if (Notification.permission === 'granted') {
      const highPriorityNew = newItems.filter(n =>
        n.priority === 'HIGH' && !currentItems.find(c => c.id === n.id)
      );
      if (highPriorityNew.length > 0) {
        showNotification(`${highPriorityNew.length} 个高优先级待办`);
      }
    }
  } catch (error) {
    console.error('[App] 获取数据失败:', error);
  }
}

// Render items in three columns
function renderItems(items) {
  currentItems = items;

  const orders = items.filter(i => i.category === 'orders');
  const appointments = items.filter(i => i.category === 'appointments');
  const billing = items.filter(i => i.category === 'billing');

  elements.ordersList.innerHTML = renderCardList(orders);
  elements.appointmentsList.innerHTML = renderCardList(appointments);
  elements.billingList.innerHTML = renderCardList(billing);

  // Update counts
  elements.ordersCount.textContent = orders.length;
  elements.appointmentsCount.textContent = appointments.length;
  elements.billingCount.textContent = billing.length;
  elements.totalCount.textContent = items.length;
  elements.highPriorityCount.textContent = items.filter(i => i.priority === 'HIGH').length;
}

// Render card list HTML
function renderCardList(items) {
  if (items.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">📋</div>
        <div>暂无待办</div>
      </div>
    `;
  }

  return items.map(item => {
    const priorityClass = `priority-${item.priority.toLowerCase()}`;
    return `
      <div class="card ${priorityClass}" data-item-id="${item.id}">
        <div class="card-header">
          <div class="patient-info">
            <span class="patient-name">${escapeHtml(item.patientName)}</span>
            <span class="bed-number">${escapeHtml(item.bedNumber)}</span>
          </div>
          <span class="card-time">${formatTime(item.time)}</span>
        </div>
        <div class="card-content">${escapeHtml(item.content)}</div>
        <div class="card-footer">
          <span class="priority-badge ${item.priority.toLowerCase()}">${getPriorityLabel(item.priority)}</span>
        </div>
      </div>
    `;
  }).join('');
}

// Highlight new items
function highlightNew(newItemIds) {
  newItemIds.forEach(id => {
    const card = document.querySelector(`[data-item-id="${id}"]`);
    if (card) {
      card.classList.add('new');
      setTimeout(() => card.classList.remove('new'), 3000);
    }
  });
}

// Speak new items using Web Speech API
function speakNewItems(items) {
  if (!('speechSynthesis' in window)) return;

  const highPriority = items.filter(i => i.priority === 'HIGH');
  if (highPriority.length === 0) return;

  const utterance = new SpeechSynthesisUtterance();
  utterance.lang = 'zh-CN';
  utterance.rate = 1.0;
  utterance.volume = 1.0;

  const texts = highPriority.map(item =>
    `注意：患者 ${item.patientName}，床号 ${item.bedNumber}，${item.content}`
  );

  let index = 0;
  function speakNext() {
    if (index < texts.length) {
      utterance.text = texts[index];
      utterance.onend = () => {
        index++;
        speakNext();
      };
      speechSynthesis.speak(utterance);
    }
  }

  speakNext();
}

// Setup TTS from Web Speech API
function setupTTS() {
  if ('speechSynthesis' in window) {
    console.log('[App] Web Speech API 可用');
  }
}

// Show browser notification
function showNotification(message) {
  if (Notification.permission === 'default') {
    Notification.requestPermission();
  }

  if (Notification.permission === 'granted') {
    new Notification('护士站交班大屏', {
      body: message,
      icon: ''
    });
  }
}

// Manual refresh
function refreshNow() {
  console.log('[App] 手动刷新');
  pollData();
}

// Toggle mute
function toggleMute() {
  ttsEnabled = !ttsEnabled;
  elements.btnMute.textContent = ttsEnabled ? '🔊 声音' : '🔇 静音';
  elements.btnMute.classList.toggle('muted', !ttsEnabled);

  // Update server
  fetch(`${API_BASE}/api/tts-toggle`, { method: 'POST' });

  console.log(`[App] TTS ${ttsEnabled ? '开启' : '静音'}`);
}

// Handle TTS messages from main process (for web mode)
function handleTTSMessage(event) {
  if (event.data && event.data.type === 'TTS_SPEAK') {
    const utterance = new SpeechSynthesisUtterance(event.data.text);
    utterance.lang = 'zh-CN';
    speechSynthesis.speak(utterance);
  }
}

// Utility: escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Utility: format time
function formatTime(timeStr) {
  const date = new Date(timeStr);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Utility: get priority label
function getPriorityLabel(priority) {
  switch (priority) {
    case 'HIGH': return '高';
    case 'MEDIUM': return '中';
    case 'LOW': return '低';
    default: return '未知';
  }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScreen);
} else {
  initScreen();
}