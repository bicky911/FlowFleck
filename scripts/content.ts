
// content.js
// Logic for ReelFlow - Auto Scroller
// Runs on youtube.com, facebook.com, instagram.com, x.com, and tiktok.com

(() => {
    // Fix: Declare chrome for TS
    declare const chrome: any;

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
      chrome.storage.local.get(['reelFlowState'], (result: any) => {
        if (result.reelFlowState) {
          Object.assign(config, result.reelFlowState);
          applyZenMode();
        }
      });

      chrome.storage.onChanged.addListener((changes: any, namespace: string) => {
        if (namespace === 'local' && changes.reelFlowState) {
          Object.assign(config, changes.reelFlowState.newValue);
          applyZenMode();
        }
      });
    }

    // --- Logic ---

    const PROCESSED_ATTRIBUTE = 'data-reelflow-attached';
    let scrollTimeout: any = null;

    /**
     * Zen Mode: Injects CSS to hide UI clutter.
     * Enhanced to include Background Gradients, Blur effects, and Caption hiding.
     */
    const applyZenMode = () => {
        let style = document.getElementById('reelflow-zen-style');
        
        if (config.zenMode && config.isEnabled) {
            if (!style) {
                style = document.createElement('style');
                style.id = 'reelflow-zen-style';
                document.head.appendChild(style);
            }
            
            // Darkened version of the Teal/Coral theme for viewing comfort
            // Teal: #469DAB -> Darker: #1D4E56
            // Coral: #EF6E5E -> Darker: #66221A
            style.textContent = `
                /* --- YouTube Shorts --- */
                
                /* Calming Background Gradient (Signature Feature) */
                ytd-shorts {
                    background: linear-gradient(135deg, #1D4E56 0%, #1a1a1a 50%, #66221A 100%) !important;
                }

                /* Hide Right Actions, Bottom Overlay, Captions, and Progress Bar */
                ytd-reel-video-renderer ytd-reel-player-overlay-renderer,
                ytd-reel-video-renderer .ytp-caption-window-container,
                ytd-reel-video-renderer .ytp-chrome-bottom,
                ytd-reel-video-renderer .ytp-gradient-bottom { 
                    opacity: 0 !important; 
                    transition: opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1), filter 0.4s ease;
                    filter: blur(8px); /* Blur distractions when hidden */
                    pointer-events: none; /* Prevent accidental clicks when hidden */
                }
                
                /* Reveal on Hover */
                ytd-reel-video-renderer:hover ytd-reel-player-overlay-renderer,
                ytd-reel-video-renderer:hover .ytp-caption-window-container,
                ytd-reel-video-renderer:hover .ytp-chrome-bottom,
                ytd-reel-video-renderer:hover .ytp-gradient-bottom { 
                    opacity: 1 !important;
                    filter: blur(0px); /* Unblur on reveal */
                    pointer-events: auto;
                }

                /* --- Facebook Reels --- */
                /* Hide the overlay container */
                [data-pagelet="ReelsVideo"] div[style*="position: absolute; bottom: 0"],
                [data-pagelet="ReelsVideo"] h3, 
                [data-pagelet="ReelsVideo"] div[role="button"] { 
                    opacity: 0 !important; 
                    transition: opacity 0.3s; 
                }
                [data-pagelet="ReelsVideo"]:hover div[style*="position: absolute; bottom: 0"],
                [data-pagelet="ReelsVideo"]:hover h3,
                [data-pagelet="ReelsVideo"]:hover div[role="button"] { 
                    opacity: 1 !important; 
                }

                /* --- Instagram Reels --- */
                /* Hide Right Buttons, Bottom Info, and Audio Indicators */
                main[role="main"] div[role="presentation"] > div:last-child,
                main[role="main"] div[role="presentation"] > div:nth-last-child(2) {
                    opacity: 0 !important;
                    transition: opacity 0.3s;
                    filter: blur(5px);
                }
                
                /* Reveal on Hover */
                main[role="main"] div[role="presentation"]:hover > div {
                    opacity: 1 !important;
                    filter: blur(0px);
                }

                /* --- TikTok --- */
                /* Right Side Buttons, Bottom Description, and Captions */
                div[data-e2e="interaction-bar-container"],
                div[data-e2e="video-info-area"],
                .xm-caption-container, 
                .tiktok-caption-container {
                    opacity: 0 !important; 
                    transition: opacity 0.3s;
                    filter: blur(5px);
                }
                
                /* Reveal on Hover */
                div[data-e2e="recommend-list-item-container"]:hover div[data-e2e="interaction-bar-container"],
                div[data-e2e="recommend-list-item-container"]:hover div[data-e2e="video-info-area"],
                div[data-e2e="recommend-list-item-container"]:hover .xm-caption-container,
                div[data-e2e="recommend-list-item-container"]:hover .tiktok-caption-container {
                    opacity: 1 !important;
                    filter: blur(0px);
                }

                /* --- X (Twitter) --- */
                /* Hide playback controls and text overlay */
                div[aria-label="Image"] ~ div, 
                div[aria-label="Video"] ~ div {
                    opacity: 0 !important;
                    transition: opacity 0.3s;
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
    const checkForAds = (video: HTMLVideoElement) => {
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
                    const meta = shortContainer.querySelector('.ytd-shorts-player-overlay-model') as HTMLElement;
                    if (meta && /Sponsored/i.test(meta.innerText)) {
                         triggerNextVideo(true);
                         return true;
                    }
                }
            }

            // --- Facebook Reels ---
            if (isFB) {
                const reelContainer = video.closest('[data-pagelet="ReelsVideo"]') as HTMLElement;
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
                 const container = video.closest('div[role="presentation"]') as HTMLElement;
                 if (container && /Sponsored/i.test(container.innerText)) {
                     triggerNextVideo(true);
                     return true;
                 }
            }

            // --- TikTok ---
            if (isTT) {
                const container = video.closest('div[data-e2e="recommend-list-item-container"]') as HTMLElement;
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
    const handleTimeUpdate = (event: Event) => {
      const video = event.target as HTMLVideoElement;
      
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
    const attachListener = (video: HTMLVideoElement) => {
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
            if (node.nodeType === 1) { // Node.ELEMENT_NODE
                const element = node as Element;
                if (element.tagName === 'VIDEO') {
                  attachListener(element as HTMLVideoElement);
                }
                const videos = element.querySelectorAll('video');
                videos.forEach((v) => attachListener(v as HTMLVideoElement));
            }
          });
        }
      }
    });

    const init = () => {
      const initialVideos = document.querySelectorAll('video');
      initialVideos.forEach((v) => attachListener(v as HTMLVideoElement));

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
})();
