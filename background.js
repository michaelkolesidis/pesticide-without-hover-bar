/*
 *  Copyright (c) Michael Kolesidis <michael.kolesidis@gmail.com>
 *  GNU Affero General Public License v3.0
 *
 *  ATTENTION! FREE SOFTWARE
 *  This website is free software (free as in freedom).
 *  If you use any part of this code, you must make your entire project's source code
 *  publicly available under the same license. This applies whether you modify the code
 *  or use it as it is in your own project. This ensures that all modifications and
 *  derivative works remain free software, so that everyone can benefit.
 *  If you are not willing to comply with these terms, you must refrain from using any part of this code.
 *
 *  For full license terms and conditions, you can read the AGPL-3.0 here:
 *  https://www.gnu.org/licenses/agpl-3.0.html
 */

// CSS file to inject.
const CSS_FILE = 'pesticide.css';

// Default toolbar icon.
const DEFAULT_ICON = {
  16: 'icon_16.png',
  48: 'icon_48.png',
  128: 'icon_128.png',
};

// Active toolbar icon.
const ACTIVE_ICON = {
  16: 'images/toolbar-chrome.png',
  32: 'images/toolbar-chrome@2x.png',
};

// Track pending operations to prevent rapid clicks
// from causing overlapping CSS injections.
const pendingToggles = new Map();

// Get the storage key for a specific tab.
function getStateKey(tabId) {
  return `pesticide-${tabId}`;
}

// Update the toolbar icon and tooltip.
async function updateToolbar(tabId, isActive) {
  await chrome.action.setIcon({
    tabId,
    path: isActive ? ACTIVE_ICON : DEFAULT_ICON,
  });

  await chrome.action.setTitle({
    tabId,
    title: isActive ? 'Disable Pesticide' : 'Enable Pesticide',
  });
}

// Toggle Pesticide in a specific tab.
async function togglePesticide(tabId) {
  const stateKey = getStateKey(tabId);

  // Retrieve the current state from session storage.
  const stored = await chrome.storage.session.get(stateKey);
  const isActive = stored[stateKey] === true;

  if (isActive) {
    // Remove Pesticide CSS.
    await chrome.scripting.removeCSS({
      target: { tabId },
      files: [CSS_FILE],
    });

    // Save the inactive state.
    await chrome.storage.session.remove(stateKey);

    await updateToolbar(tabId, false);

    return;
  }

  // Inject Pesticide CSS.
  await chrome.scripting.insertCSS({
    target: { tabId },
    files: [CSS_FILE],
  });

  // Save the active state.
  await chrome.storage.session.set({
    [stateKey]: true,
  });

  await updateToolbar(tabId, true);
}

// Serialize toggles for each tab.
function queueToggle(tabId) {
  const previous = pendingToggles.get(tabId) ?? Promise.resolve();

  const current = previous.catch(() => {}).then(() => togglePesticide(tabId));

  pendingToggles.set(tabId, current);

  return current.finally(() => {
    if (pendingToggles.get(tabId) === current) {
      pendingToggles.delete(tabId);
    }
  });
}

// Listen for toolbar clicks.
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id === undefined) return;

  try {
    await queueToggle(tab.id);
  } catch (error) {
    console.error('Pesticide toggle failed:', error);
  }
});

// Reset state when a tab starts navigating.
// Injected CSS belongs to the old document and disappears
// when that document is replaced.
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status !== 'loading') return;

  void (async () => {
    try {
      await chrome.storage.session.remove(getStateKey(tabId));
      await updateToolbar(tabId, false);
    } catch (error) {
      console.error('Pesticide navigation reset failed:', error);
    }
  })();
});

// Clean up when a tab is closed.
chrome.tabs.onRemoved.addListener((tabId) => {
  void chrome.storage.session.remove(getStateKey(tabId));
});
