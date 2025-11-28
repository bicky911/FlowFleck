// popup.js - Handles UI interactions for FlowFlick
// Updated for Bento Grid / Glassmorphism Theme

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const powerBtn = document.getElementById('power-btn');
    const statusBadge = document.getElementById('status-badge');
    const statusLabel = document.getElementById('status-label');
    
    // Platform Toggles
    const toggleYt = document.getElementById('toggle-yt');
    const toggleFb = document.getElementById('toggle-fb');
    const toggleIg = document.getElementById('toggle-ig');
    const toggleX = document.getElementById('toggle-x');
    const toggleTt = document.getElementById('toggle-tt');

    // Curator Toggles
    const toggleAds = document.getElementById('toggle-ads');
    const toggleZen = document.getElementById('toggle-zen');
    const toggleReload = document.getElementById('toggle-reload');
    
    // State
    let state = {
        isEnabled: true,
        scrollDelay: 500,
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

    // --- CORE LOGIC ---

    // 1. Load State
    chrome.storage.local.get(['reelFlowState'], (result) => {
        if (result.reelFlowState) {
            state = { ...state, ...result.reelFlowState };
        }
        renderUI();
    });

    // 2. Interactions

    const toggleFeature = (key, element) => {
        state[key] = !state[key];
        renderUI();
        saveState();
    };

    powerBtn.addEventListener('click', () => {
        state.isEnabled = !state.isEnabled;
        renderUI(); 
        saveState();
    });

    // Platform Listeners
    toggleYt.addEventListener('click', () => toggleFeature('enableYouTube', toggleYt));
    toggleFb.addEventListener('click', () => toggleFeature('enableFacebook', toggleFb));
    toggleIg.addEventListener('click', () => toggleFeature('enableInstagram', toggleIg));
    toggleX.addEventListener('click', () => toggleFeature('enableX', toggleX));
    toggleTt.addEventListener('click', () => toggleFeature('enableTikTok', toggleTt));
    
    // Curator Listeners
    toggleAds.addEventListener('click', () => toggleFeature('blockAds', toggleAds));
    toggleZen.addEventListener('click', () => toggleFeature('zenMode', toggleZen));
    toggleReload.addEventListener('click', () => toggleFeature('reloadOnChange', toggleReload));

    function saveState() {
        chrome.storage.local.set({ reelFlowState: state }, () => {
            // If Auto-Reload is enabled, reload the active tab
            if (state.reloadOnChange) {
                 chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                     if (tabs[0]?.id) {
                         chrome.tabs.reload(tabs[0].id);
                     }
                 });
            }
        });
    }

    /**
     * Checks the active tab URL to determine if FlowFlick is "Active" or "Waiting"
     */
    function checkActiveTab(callback) {
        if (!chrome.tabs) return callback('unknown');

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const url = tabs[0]?.url || "";
            let isOnValidPlatform = false;

            if (url.includes("youtube.com") && state.enableYouTube) isOnValidPlatform = true;
            if (url.includes("facebook.com") && state.enableFacebook) isOnValidPlatform = true;
            if (url.includes("instagram.com") && state.enableInstagram) isOnValidPlatform = true;
            if ((url.includes("x.com") || url.includes("twitter.com")) && state.enableX) isOnValidPlatform = true;
            if (url.includes("tiktok.com") && state.enableTikTok) isOnValidPlatform = true;

            callback(isOnValidPlatform ? 'active' : 'waiting');
        });
    }

    function renderUI() {
        // Toggles State
        toggleYt.classList.toggle('active', state.enableYouTube);
        toggleFb.classList.toggle('active', state.enableFacebook);
        toggleIg.classList.toggle('active', state.enableInstagram);
        toggleX.classList.toggle('active', state.enableX);
        toggleTt.classList.toggle('active', state.enableTikTok);
        
        toggleAds.classList.toggle('active', state.blockAds);
        toggleZen.classList.toggle('active', state.zenMode);
        toggleReload.classList.toggle('active', state.reloadOnChange);

        // Power Button & Badge Logic
        if (state.isEnabled) {
            powerBtn.classList.add('active');
            
            // Check context to see if we are Active or Waiting
            checkActiveTab((status) => {
                // Remove previous classes
                statusBadge.classList.remove('active', 'waiting');
                
                if (status === 'active') {
                    statusBadge.classList.add('active'); 
                    if(statusLabel) statusLabel.textContent = "Active";
                } else {
                    statusBadge.classList.add('waiting'); 
                    if(statusLabel) statusLabel.textContent = "Ready";
                }
            });

        } else {
            powerBtn.classList.remove('active');
            // Remove everything, default CSS is "Paused" ring
            statusBadge.classList.remove('active', 'waiting');
            if(statusLabel) statusLabel.textContent = "Paused";
        }
    }
});