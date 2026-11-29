/*
 *  Copyright (c) Michael Kolesidis <michael.kolesidis@gmail.com>
 *  GNU Affero General Public License v3.0
 *
 *  ATTENTION! FREE SOFTWARE
 *  Pesticide (without hover bar) is free software (free as in freedom).
 *  If you use any part of this code, you must make your entire project's source code
 *  publicly available under the same license. This applies whether you modify the code
 *  or use it as it is in your own project. This ensures that all modifications and
 *  derivative works remain free software, so that everyone can benefit.
 *  If you are not willing to comply with these terms, you must refrain from using any part of this code.
 *
 *  For full license terms and conditions, you can read the AGPL-3.0 here:
 *  https://www.gnu.org/licenses/agpl-3.0.html
 */

const CSS_FILE = 'pesticide.css';
const pendingOperations = new Map();

function getStateKey(tabId) {
  return `pesticide-${tabId}`;
}

// Update the toolbar tooltip.
async function updateToolbar(tabId, isActive) {
  await chrome.action.setTitle({
    tabId,
    title: isActive ? 'Disable Pesticide' : 'Enable Pesticide',
  });
}

// Toggle Pesticide in a tab.
async function togglePesticide(tabId) {
  const key = getStateKey(tabId);
  const stored = await chrome.storage.session.get(key);
  const isActive = stored[key] === true;

  if (isActive) {
    try {
      await chrome.scripting.removeCSS({
        target: { tabId },
        files: [CSS_FILE],
      });
    } finally {
      await chrome.storage.session.remove(key);
      await updateToolbar(tabId, false);
    }
  } else {
    await chrome.scripting.insertCSS({
      target: { tabId },
      files: [CSS_FILE],
    });

    try {
      await chrome.storage.session.set({ [key]: true });
      await updateToolbar(tabId, true);
    } catch (error) {
      // Roll back CSS if saving the state fails.
      await chrome.scripting
        .removeCSS({
          target: { tabId },
          files: [CSS_FILE],
        })
        .catch(() => {});

      await chrome.storage.session.remove(key);
      throw error;
    }
  }
}

// Serialize operations for each tab.
function queueOperation(tabId, operation) {
  const previous = pendingOperations.get(tabId) ?? Promise.resolve();
  const current = previous.catch(() => {}).then(operation);

  pendingOperations.set(tabId, current);

  return current.finally(() => {
    if (pendingOperations.get(tabId) === current) {
      pendingOperations.delete(tabId);
    }
  });
}

// Handle toolbar clicks.
chrome.action.onClicked.addListener((tab) => {
  if (tab.id === undefined || tab.status === 'loading') return;

  queueOperation(tab.id, () => togglePesticide(tab.id)).catch((error) => {
    console.error('Pesticide toggle failed:', error);
  });
});

// Reset state when navigation starts.
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status !== 'loading') return;

  queueOperation(tabId, async () => {
    await chrome.storage.session.remove(getStateKey(tabId));
    await updateToolbar(tabId, false);
  }).catch((error) => {
    console.error('Pesticide navigation reset failed:', error);
  });
});

// Clean up when a tab closes.
chrome.tabs.onRemoved.addListener((tabId) => {
  queueOperation(tabId, () =>
    chrome.storage.session.remove(getStateKey(tabId)),
  ).catch((error) => {
    console.error('Pesticide cleanup failed:', error);
  });
});
