# Pesticide (without hover bar) - Manifest V3

![Pesticide logo](./icon_128.png)

<a href="https://chromewebstore.google.com/detail/pesticide-without-hover-b/ibaidbcedfbojihflojeekadmebnlbpb"><img src="./images/chrome-store.png"></a>

**Pesticide** is a Chrome extension that helps you visualize the layout and structure of a webpage by outlining its HTML elements. It is a simple but powerful tool for debugging CSS and understanding how elements are nested.

When activated, Pesticide injects a stylesheet into the current tab, adding colored outlines to different HTML elements. This makes it easy to identify spacing, nesting, and potential layout issues at a glance. To remove the outlines, simply click the extension icon again.

## Features

- One-click toggle to enable or disable outlines without reloading the page
- Works on any website  
- Original Pesticide CSS, without hover effects, shadows, or changes to the page's appearance
- Independent state for each tab
- Built with Manifest V3 for enhanced security and performance  
- No content scripts or unnecessary permissions

## How to use

1. Install Pesticide from the Chrome Web Store or load it manually.
2. Click the Pesticide icon in the browser toolbar to enable the outlines.
3. Click it again to disable them.

## Installation

###  Chrome Web Store

Install [Pesticide (without hover bar)](https://chromewebstore.google.com/detail/pesticide-without-hover-b/ibaidbcedfbojihflojeekadmebnlbpb).

### Manual Installation

1. Download and extract or clone this repository.
2. Open `chrome://extensions/` in Chrome.
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder

## Manifest V3 

This version has been updated to use Manifest V3 APIs:

- A service worker (background.js) handles toolbar interactions.
- `chrome.scripting.insertCSS()` and `removeCSS()` inject and remove the stylesheet.
- `chrome.storage.session` maintains the activation state independently for each tab.
- `chrome.action` updates the toolbar icon and tooltip.

## Acknowledgements

Pesticide (without hover bar) is based on the original CSS debugging stylesheet created by Adam Morse (mrmrs).

This version builds upon earlier extensions maintained and developed by Bailey Hadden and Paul Molluzzo.

## License

<a href="https://www.gnu.org/licenses/agpl-3.0.html"><img src="./images/agplv3.svg" height="80px" /></a>

Copyright (c) Michael Kolesidis  
The code is licensed under the [GNU Affero General Public License v3.0](https://www.gnu.org/licenses/agpl-3.0.html).  
