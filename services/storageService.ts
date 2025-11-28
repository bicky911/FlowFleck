import { AppState, StorageSchema } from '../types';

declare const chrome: any;

const DEFAULT_STATE: AppState = {
  isEnabled: true,
  scrollDelay: 500, // milliseconds
  
  enableYouTube: true,
  enableFacebook: true,
  enableInstagram: true,
  enableX: true,
  enableTikTok: true,

  // Curator Defaults
  zenMode: false,
  blockAds: true,
  reloadOnChange: false
};

// Mock chrome.storage for local development environment if 'chrome' is undefined
const isExtensionEnv = typeof chrome !== 'undefined' && !!chrome.storage;

export const getStoredState = (): Promise<AppState> => {
  return new Promise((resolve) => {
    if (!isExtensionEnv) {
      const local = localStorage.getItem('reelFlowState');
      resolve(local ? JSON.parse(local) : DEFAULT_STATE);
      return;
    }

    chrome.storage.local.get(['reelFlowState'], (result: any) => {
      if (result.reelFlowState) {
        // Merge with default to ensure new keys exist if updating from old version
        resolve({ ...DEFAULT_STATE, ...result.reelFlowState });
      } else {
        resolve(DEFAULT_STATE);
      }
    });
  });
};

export const setStoredState = (newState: AppState): Promise<void> => {
  return new Promise((resolve) => {
    if (!isExtensionEnv) {
      localStorage.setItem('reelFlowState', JSON.stringify(newState));
      resolve();
      return;
    }

    chrome.storage.local.set({ reelFlowState: newState }, () => {
      resolve();
    });
  });
};