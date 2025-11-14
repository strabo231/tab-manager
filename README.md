# Simple Tab Manager - Chrome Extension

A clean, intuitive Chrome extension for managing browser tabs efficiently.

## Features

- **Tab Overview**: View all open tabs across all windows in one place
- **Quick Search**: Filter tabs by title or URL in real-time
- **Smart Navigation**: Click any tab to switch to it instantly
- **Close Duplicates**: Automatically detect and close duplicate tabs
- **Bulk Actions**: Close all tabs except the current one
- **Clean UI**: Modern, responsive interface with smooth animations

## Technologies Used

- **JavaScript (ES6+)**: Modern async/await patterns and Chrome Extension APIs
- **HTML5/CSS3**: Semantic markup and responsive design
- **Chrome Extension Manifest V3**: Latest extension platform
- **Chrome Tabs API**: For tab management and window focus control

## Installation

### For Development

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `tab-manager` directory

### For Use

*This extension is a portfolio demonstration project*

## Project Structure

```
tab-manager/
├── manifest.json       # Extension configuration and permissions
├── popup.html          # Main popup interface structure
├── popup.js            # Core functionality and Chrome API interactions
├── styles.css          # UI styling and layout
├── icons/              # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md          # This file
```

## Code Highlights

### Chrome Extension APIs
- `chrome.tabs.query()` - Retrieve all browser tabs
- `chrome.tabs.update()` - Switch to specific tabs
- `chrome.windows.update()` - Focus windows
- `chrome.tabs.remove()` - Close tabs programmatically

### Key Features Implementation

**Search Functionality**: Real-time filtering using JavaScript array methods
```javascript
const filteredTabs = allTabs.filter(tab => {
  const title = (tab.title || '').toLowerCase();
  const url = (tab.url || '').toLowerCase();
  return title.includes(searchTerm) || url.includes(searchTerm);
});
```

**Duplicate Detection**: URL-based duplicate identification using Map
```javascript
const urlMap = new Map();
allTabs.forEach(tab => {
  if (urlMap.has(tab.url)) {
    duplicates.push(tab.id);
  } else {
    urlMap.set(tab.url, tab.id);
  }
});
```

## Development Approach

This project demonstrates:
- Clean, well-documented code with descriptive comments
- Proper error handling with try-catch blocks
- Modern JavaScript patterns (async/await, arrow functions)
- Responsive UI design principles
- Chrome Extension best practices (Manifest V3)
- DOM manipulation and event handling
- User experience considerations (confirmations, visual feedback)

## Potential Enhancements

Future improvements could include:
- Tab grouping by domain
- Bookmark integration
- Session saving/restoration
- Keyboard shortcuts
- Tab sorting options
- Custom themes
- Statistics tracking

## Browser Compatibility

- Chrome/Chromium: ✅ Fully supported
- Edge: ✅ Compatible (Chromium-based)
- Firefox: ⚠️ Requires manifest conversion for Firefox extension format
- Safari: ⚠️ Requires Safari extension conversion

## License

MIT License - Free for personal and commercial use

## Author

Sean - Chrome Extension Developer

**Skills Demonstrated**: JavaScript, Chrome Extension Development, DOM Manipulation, API Integration, UI/UX Design

---

*This is a portfolio demonstration project showcasing Chrome extension development capabilities.*
# tab-manager
