// content.js
// Logic for ReelFlow - Auto Scroller
// Runs on youtube.com, facebook.com, instagram.com, x.com, and tiktok.com

const config = {
  isEnabled: true,
  scrollDelay: 500, // Time to wait before scrolling
  enableYouTube: true,
  enableFacebook: true,
  enableInstagram: true,
  enableX: true,
  enableTikTok: true,
  zenMode: false,
  blockAds: true
};

// --- Storage Sync ---
if (typeof chrome !== 'undefined' && chrome.storage) {
  chrome.storage.local.get(['reelFlowState'], (result) => {
    if (result.reelFlowState) {
      Object.assign(config, result.reelFlowState);
      applyZenMode();
    }
  });

  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local' && changes.reelFlowState) {
      Object.assign(config, changes.reelFlowState.newValue);
      applyZenMode();
    }
  });
}

// --- Logic ---

const PROCESSED_ATTRIBUTE = 'data-reelflow-attached';
let scrollTimeout = null;

/**
 * Zen Mode: Injects CSS to hide UI clutter.
 * Hides overlays (Like, Comment, Title) and reveals them on HOVER.
 */
const applyZenMode = () => {
    let style = document.getElementById('reelflow-zen-style');
    
    if (config.zenMode && config.isEnabled) {
        if (!style) {
            style = document.createElement('style');
            style.id = 'reelflow-zen-style';
            document.head.appendChild(style);
        }
        
        // CSS Selectors for all supported platforms
        // We set opacity to 0 by default, and 1 on hover of the main container
        style.textContent = `
            /* --- YouTube Shorts --- */
            /* Hide Right Actions (Like, Dislike, Comment) & Bottom Overlay (Title, Sub) */
            ytd-reel-video-renderer ytd-reel-player-overlay-renderer { 
                opacity: 0 !important; 
                transition: opacity 0.2s ease-in-out; 
            }
            /* Reveal on Hover */
            ytd-reel-video-renderer:hover ytd-reel-player-overlay-renderer { 
                opacity: 1 !important; 
            }

            /* --- Facebook Reels --- */
            /* Hide the overlay container */
            /* This targets the layer containing text and buttons */
            [data-pagelet="ReelsVideo"] div[style*="position: absolute; bottom: 0"] { 
                opacity: 0 !important; 
                transition: opacity 0.2s; 
            }
            [data-pagelet="ReelsVideo"]:hover div[style*="position: absolute; bottom: 0"] { 
                opacity: 1 !important; 
            }

            /* --- Instagram Reels --- */
            /* Target the info area (bottom) and interaction buttons (right side) */
            /* Instagram classes are messy, usually children of the main flex container */
            
            /* Hide Right Buttons (Like/Comment) */
            main[role="main"] div[role="presentation"] > div:last-child {
                opacity: 0 !important;
                transition: opacity 0.2s;
            }
            /* Hide Bottom Info (Username/Description) */
            main[role="main"] div[role="presentation"] > div:nth-last-child(2) {
                opacity: 0 !important;
                transition: opacity 0.2s;
            }
            
            /* Reveal on Hover */
            main[role="main"] div[role="presentation"]:hover > div {
                opacity: 1 !important;
            }

            /* --- TikTok --- */
            /* Right Side Buttons (Like/Share) */
            div[data-e2e="interaction-bar-container"] {
                opacity: 0 !important; 
                transition: opacity 0.2s;
            }
            /* Bottom Description/Sound */
            div[data-e2e="video-info-area"] {
                opacity: 0 !important;
                transition: opacity 0.2s;
            }
            /* Reveal on Hover of main container */
            div[data-e2e="recommend-list-item-container"]:hover div[data-e2e="interaction-bar-container"],
            div[data-e2e="recommend-list-item-container"]:hover div[data-e2e="video-info-area"] {
                opacity: 1 !important;
            }

            /* --- X (Twitter) --- */
            /* Hide playback controls and text overlay on immersive media */
            div[aria-label="Image"] ~ div, 
            div[aria-label="Video"] ~ div {
                opacity: 0 !important;
                transition: opacity 0.2s;
            }
            div[aria-label="Image"]:hover ~ div,
            div[aria-label="Video"]:hover ~ div {
                 opacity: 1 !important;
            }
        `;
    } else {
        // Remove style if Zen Mode is off or Extension is disabled
        if (style) style.remove();
    }
};

/**
 * Simulates a key press to navigate to the next video.
 */
const triggerNextVideo = (force = false) => {
  if (!config.isEnabled && !force) return;

  const hostname = window.location.hostname;
  const isYT = hostname.includes('youtube.com');
  const isFB = hostname.includes('facebook.com');
  const isIG = hostname.includes('instagram.com');
  const isX = hostname.includes('x.com') || hostname.includes('twitter.com');
  const isTT = hostname.includes('tiktok.com');

  if (isYT && !config.enableYouTube) return;
  if (isFB && !config.enableFacebook) return;
  if (isIG && !config.enableInstagram) return;
  if (isX && !config.enableX) return;
  if (isTT && !config.enableTikTok) return;

  console.log('[ReelFlow] Scrolling to next video...');
  
  const eventOptions = {
    key: 'ArrowDown',
    code: 'ArrowDown',
    keyCode: 40,
    bubbles: true,
    cancelable: true,
    composed: true,
  };

  const keydown = new KeyboardEvent('keydown', eventOptions);
  const keyup = new KeyboardEvent('keyup', eventOptions);

  document.dispatchEvent(keydown);
  setTimeout(() => {
    document.dispatchEvent(keyup);
  }, 50);
};

/**
 * Checks for Ads/Sponsored content.
 */
const checkForAds = (video) => {
    if (!config.blockAds) return false;

    try {
        const hostname = window.location.hostname;
        const isYT = hostname.includes('youtube.com');
        const isFB = hostname.includes('facebook.com');
        const isIG = hostname.includes('instagram.com');
        const isTT = hostname.includes('tiktok.com');

        // Permissions Check
        if (isYT && !config.enableYouTube) return false;
        if (isFB && !config.enableFacebook) return false;
        if (isIG && !config.enableInstagram) return false;
        if (isTT && !config.enableTikTok) return false;

        // --- YouTube Shorts ---
        if (isYT) {
            const shortContainer = video.closest('ytd-reel-video-renderer');
            if (shortContainer) {
                if (shortContainer.querySelector('ytd-ad-badge-renderer') || 
                    shortContainer.querySelector('.ytd-ad-badge-renderer') ||
                    shortContainer.querySelector('ytd-ad-slot-renderer')) {
                    triggerNextVideo(true);
                    return true;
                }
                const meta = shortContainer.querySelector('.ytd-shorts-player-overlay-model');
                if (meta && /Sponsored/i.test(meta.innerText)) {
                     triggerNextVideo(true);
                     return true;
                }
            }
        }

        // --- Facebook Reels ---
        if (isFB) {
            const reelContainer = video.closest('[data-pagelet="ReelsVideo"]');
            if (reelContainer) {
                if (/Sponsored/i.test(reelContainer.innerText)) {
                    triggerNextVideo(true);
                    return true;
                }
                if (reelContainer.querySelector('[aria-label="Install Now"], [aria-label="Shop Now"], [aria-label="Sign Up"]')) {
                    triggerNextVideo(true);
                    return true;
                }
            }
        }

        // --- Instagram Reels ---
        if (isIG) {
             const container = video.closest('div[role="presentation"]');
             if (container && /Sponsored/i.test(container.innerText)) {
                 triggerNextVideo(true);
                 return true;
             }
        }

        // --- TikTok ---
        if (isTT) {
            const container = video.closest('div[data-e2e="recommend-list-item-container"]');
            if (container) {
                const text = container.innerText;
                if (/Sponsored/i.test(text) || /Promoted/i.test(text)) {
                     triggerNextVideo(true);
                     return true;
                }
            }
        }

    } catch (e) {
        console.debug('[ReelFlow] Error checking for ads:', e);
    }
    return false;
};

/**
 * Handles the video time update event.
 */
const handleTimeUpdate = (event) => {
  const video = event.target;
  
  if (!config.isEnabled || !video) return;
  
  // Basic duration check
  if (Number.isNaN(video.duration)) return;

  const hostname = window.location.hostname;
  const isYT = hostname.includes('youtube.com');
  const isFB = hostname.includes('facebook.com');
  const isIG = hostname.includes('instagram.com');
  const isX = hostname.includes('x.com') || hostname.includes('twitter.com');
  const isTT = hostname.includes('tiktok.com');

  if (isYT && !config.enableYouTube) return;
  if (isFB && !config.enableFacebook) return;
  if (isIG && !config.enableInstagram) return;
  if (isX && !config.enableX) return;
  if (isTT && !config.enableTikTok) return;

  // 1. Ad Skipping
  if (video.currentTime < 2) {
      if (checkForAds(video)) return;
  }

  // 2. Core: Auto Scroll on End
  const timeRemaining = video.duration - video.currentTime;
  
  // TikTok live check (infinite duration)
  if (isTT && !isFinite(video.duration)) return;

  // Trigger when 0.4s remains
  if (timeRemaining < 0.4 && !video.paused && !scrollTimeout) {
     scrollTimeout = setTimeout(() => {
       triggerNextVideo();
       scrollTimeout = null;
     }, config.scrollDelay); 
  }
};

/**
 * Attaches listeners to a video element.
 */
const attachListener = (video) => {
  if (video.hasAttribute(PROCESSED_ATTRIBUTE)) return;
  
  video.addEventListener('timeupdate', handleTimeUpdate);
  video.setAttribute(PROCESSED_ATTRIBUTE, 'true');
  
  // Apply Zen Mode immediately upon finding a video (in case config loaded late)
  applyZenMode();
};

/**
 * Observer to handle SPA navigation
 */
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    if (mutation.type === 'childList') {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) { 
            if (node.tagName === 'VIDEO') {
              attachListener(node);
            }
            const videos = node.querySelectorAll('video');
            videos.forEach(attachListener);
        }
      });
    }
  }
});

const init = () => {
  const initialVideos = document.querySelectorAll('video');
  initialVideos.forEach(attachListener);

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
  
  // Initial Zen Mode application
  setTimeout(applyZenMode, 1000);
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}