// Tab Manager Extension - Main Popup Script
// Demonstrates Chrome Extension API usage and DOM manipulation

// Cache DOM elements
const tabList = document.getElementById('tab-list');
const searchInput = document.getElementById('search-input');
const tabCountElement = document.getElementById('tab-count');
const closeDuplicatesBtn = document.getElementById('close-duplicates');
const closeAllBtn = document.getElementById('close-all');

// Store all tabs for filtering
let allTabs = [];

/**
 * Initialize the extension popup
 * Loads all tabs and sets up event listeners
 */
async function init() {
  await loadTabs();
  setupEventListeners();
}

/**
 * Load all browser tabs using Chrome API
 */
async function loadTabs() {
  try {
    // Query all tabs across all windows
    allTabs = await chrome.tabs.query({});
    
    // Update tab count display
    updateTabCount(allTabs.length);
    
    // Render tabs in the UI
    renderTabs(allTabs);
  } catch (error) {
    console.error('Error loading tabs:', error);
    showError('Failed to load tabs');
  }
}

/**
 * Render tabs in the popup UI
 * @param {Array} tabs - Array of tab objects from Chrome API
 */
function renderTabs(tabs) {
  // Clear existing content
  tabList.innerHTML = '';
  
  if (tabs.length === 0) {
    tabList.innerHTML = '<div style="padding: 20px; text-align: center; color: #999;">No tabs found</div>';
    return;
  }
  
  // Create tab elements
  tabs.forEach(tab => {
    const tabElement = createTabElement(tab);
    tabList.appendChild(tabElement);
  });
}

/**
 * Create a single tab element
 * @param {Object} tab - Chrome tab object
 * @returns {HTMLElement} - Tab list item element
 */
function createTabElement(tab) {
  const tabItem = document.createElement('div');
  tabItem.className = 'tab-item';
  if (tab.active) {
    tabItem.classList.add('active');
  }
  
  // Tab favicon
  const favicon = document.createElement('img');
  favicon.className = 'tab-favicon';
  favicon.src = tab.favIconUrl || 'icons/icon16.png';
  favicon.onerror = () => {
    favicon.src = 'icons/icon16.png';
  };
  
  // Tab info container
  const tabInfo = document.createElement('div');
  tabInfo.className = 'tab-info';
  
  // Tab title
  const title = document.createElement('div');
  title.className = 'tab-title';
  title.textContent = tab.title || 'Untitled';
  
  // Tab URL
  const url = document.createElement('div');
  url.className = 'tab-url';
  url.textContent = getDisplayUrl(tab.url);
  
  tabInfo.appendChild(title);
  tabInfo.appendChild(url);
  
  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.className = 'tab-close';
  closeBtn.innerHTML = '×';
  closeBtn.title = 'Close tab';
  
  // Assemble tab item
  tabItem.appendChild(favicon);
  tabItem.appendChild(tabInfo);
  tabItem.appendChild(closeBtn);
  
  // Event listeners
  tabItem.addEventListener('click', (e) => {
    if (!e.target.classList.contains('tab-close')) {
      switchToTab(tab.id);
    }
  });
  
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeTab(tab.id);
  });
  
  return tabItem;
}

/**
 * Get a clean display URL (remove protocol and truncate if needed)
 * @param {string} url - Full URL
 * @returns {string} - Display-friendly URL
 */
function getDisplayUrl(url) {
  if (!url) return '';
  
  try {
    const urlObj = new URL(url);
    let displayUrl = urlObj.hostname + urlObj.pathname;
    
    // Truncate if too long
    if (displayUrl.length > 50) {
      displayUrl = displayUrl.substring(0, 47) + '...';
    }
    
    return displayUrl;
  } catch {
    return url.substring(0, 50);
  }
}

/**
 * Switch to a specific tab
 * @param {number} tabId - Chrome tab ID
 */
async function switchToTab(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    await chrome.tabs.update(tabId, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
    window.close(); // Close popup after switching
  } catch (error) {
    console.error('Error switching to tab:', error);
  }
}

/**
 * Close a specific tab
 * @param {number} tabId - Chrome tab ID
 */
async function closeTab(tabId) {
  try {
    await chrome.tabs.remove(tabId);
    // Reload tabs to update UI
    await loadTabs();
  } catch (error) {
    console.error('Error closing tab:', error);
  }
}

/**
 * Update the tab count display
 * @param {number} count - Number of tabs
 */
function updateTabCount(count) {
  tabCountElement.textContent = `${count} tab${count !== 1 ? 's' : ''} open`;
}

/**
 * Filter tabs based on search query
 */
function filterTabs() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  
  if (!searchTerm) {
    // Show all tabs if search is empty
    renderTabs(allTabs);
    return;
  }
  
  // Filter tabs by title or URL
  const filteredTabs = allTabs.filter(tab => {
    const title = (tab.title || '').toLowerCase();
    const url = (tab.url || '').toLowerCase();
    return title.includes(searchTerm) || url.includes(searchTerm);
  });
  
  renderTabs(filteredTabs);
}

/**
 * Close duplicate tabs (same URL)
 */
async function closeDuplicateTabs() {
  try {
    const urlMap = new Map();
    const duplicates = [];
    
    // Find duplicates
    allTabs.forEach(tab => {
      if (urlMap.has(tab.url)) {
        // This is a duplicate - mark for closure
        duplicates.push(tab.id);
      } else {
        // First occurrence - keep it
        urlMap.set(tab.url, tab.id);
      }
    });
    
    if (duplicates.length === 0) {
      alert('No duplicate tabs found!');
      return;
    }
    
    // Close duplicate tabs
    await chrome.tabs.remove(duplicates);
    
    // Reload tabs
    await loadTabs();
    
    alert(`Closed ${duplicates.length} duplicate tab${duplicates.length !== 1 ? 's' : ''}!`);
  } catch (error) {
    console.error('Error closing duplicates:', error);
    alert('Failed to close duplicate tabs');
  }
}

/**
 * Close all tabs except the current one
 */
async function closeAllTabs() {
  const confirmed = confirm('Are you sure you want to close all tabs except the current one?');
  
  if (!confirmed) return;
  
  try {
    // Find current active tab
    const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Get IDs of all tabs except current
    const tabsToClose = allTabs
      .filter(tab => tab.id !== currentTab.id)
      .map(tab => tab.id);
    
    if (tabsToClose.length === 0) {
      alert('Only one tab is open!');
      return;
    }
    
    // Close tabs
    await chrome.tabs.remove(tabsToClose);
    
    // Reload tabs
    await loadTabs();
  } catch (error) {
    console.error('Error closing tabs:', error);
    alert('Failed to close tabs');
  }
}

/**
 * Set up event listeners for UI interactions
 */
function setupEventListeners() {
  // Search input - filter tabs as user types
  searchInput.addEventListener('input', filterTabs);
  
  // Close duplicates button
  closeDuplicatesBtn.addEventListener('click', closeDuplicateTabs);
  
  // Close all button
  closeAllBtn.addEventListener('click', closeAllTabs);
}

/**
 * Show error message to user
 * @param {string} message - Error message
 */
function showError(message) {
  tabList.innerHTML = `<div style="padding: 20px; text-align: center; color: #ef4444;">${message}</div>`;
}

// Initialize when popup opens
document.addEventListener('DOMContentLoaded', init);
