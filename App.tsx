import React, { useEffect, useState } from 'react';
import { PowerButton } from './components/PowerButton';
import { StatusCard } from './components/StatusCard';
import { getStoredState, setStoredState } from './services/storageService';
import { AppState, Platform } from './types';

declare const chrome: any;

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    isEnabled: true,
    scrollDelay: 500,
    enableYouTube: true,
    enableFacebook: true,
    enableInstagram: true,
    enableX: true,
    enableTikTok: true,
    zenMode: false,
    blockAds: true,
    reloadOnChange: false
  });
  
  const [currentPlatform, setCurrentPlatform] = useState<Platform>(Platform.UNKNOWN);

  useEffect(() => {
    // 1. Load initial state
    const loadState = async () => {
      const stored = await getStoredState();
      setState(stored);
    };
    loadState();

    // 2. Check current tab to see if we are on supported platforms
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs: any) => {
        const url = tabs[0]?.url || "";
        if (url.includes("youtube.com/shorts")) {
          setCurrentPlatform(Platform.YOUTUBE);
        } else if (url.includes("facebook.com/reel")) {
          setCurrentPlatform(Platform.FACEBOOK);
        } else if (url.includes("instagram.com/reels") || url.includes("instagram.com/reel")) {
          setCurrentPlatform(Platform.INSTAGRAM);
        } else if (url.includes("x.com") || url.includes("twitter.com")) {
          setCurrentPlatform(Platform.X);
        } else if (url.includes("tiktok.com")) {
          setCurrentPlatform(Platform.TIKTOK);
        } else {
          setCurrentPlatform(Platform.UNKNOWN);
        }
      });
    }
  }, []);

  const togglePower = async () => {
    const newState = { ...state, isEnabled: !state.isEnabled };
    setState(newState);
    await setStoredState(newState);
  };

  const togglePlatform = async (platform: 'YT' | 'FB' | 'IG' | 'X' | 'TT') => {
    const newState = { ...state };
    if (platform === 'YT') newState.enableYouTube = !state.enableYouTube;
    if (platform === 'FB') newState.enableFacebook = !state.enableFacebook;
    if (platform === 'IG') newState.enableInstagram = !state.enableInstagram;
    if (platform === 'X') newState.enableX = !state.enableX;
    if (platform === 'TT') newState.enableTikTok = !state.enableTikTok;
    
    setState(newState);
    await setStoredState(newState);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6 flex flex-col items-center relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-purple-600 rounded-full blur-[80px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-[-50px] right-[-50px] w-32 h-32 bg-indigo-600 rounded-full blur-[80px] opacity-20 pointer-events-none" />

      {/* Header */}
      <div className="text-center mb-8 z-10">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
          FlowFlick
        </h1>
        <p className="text-slate-500 text-xs mt-1">Auto-scroll for Shorts & Reels</p>
      </div>

      {/* Main Control */}
      <div className="flex-1 flex flex-col items-center w-full max-w-xs z-10">
        <PowerButton isEnabled={state.isEnabled} onClick={togglePower} />
        
        <div className="mt-8 w-full">
           <StatusCard platform={currentPlatform} isEnabled={state.isEnabled} />
        </div>

        {/* Toggles */}
        <div className="mt-4 w-full bg-slate-800/50 rounded-xl p-4 backdrop-blur-sm border border-slate-700 space-y-4">
             {/* YouTube */}
             <div className="flex justify-between items-center">
                 <span className="text-sm">YouTube Shorts</span>
                 <button 
                    onClick={() => togglePlatform('YT')}
                    className={`w-10 h-5 rounded-full relative transition-colors ${state.enableYouTube ? 'bg-indigo-500' : 'bg-slate-600'}`}
                 >
                     <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${state.enableYouTube ? 'translate-x-5' : ''}`} />
                 </button>
             </div>
             {/* Facebook */}
             <div className="flex justify-between items-center">
                 <span className="text-sm">Facebook Reels</span>
                 <button 
                    onClick={() => togglePlatform('FB')}
                    className={`w-10 h-5 rounded-full relative transition-colors ${state.enableFacebook ? 'bg-indigo-500' : 'bg-slate-600'}`}
                 >
                     <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${state.enableFacebook ? 'translate-x-5' : ''}`} />
                 </button>
             </div>
             {/* Instagram */}
             <div className="flex justify-between items-center">
                 <span className="text-sm">Instagram Reels</span>
                 <button 
                    onClick={() => togglePlatform('IG')}
                    className={`w-10 h-5 rounded-full relative transition-colors ${state.enableInstagram ? 'bg-indigo-500' : 'bg-slate-600'}`}
                 >
                     <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${state.enableInstagram ? 'translate-x-5' : ''}`} />
                 </button>
             </div>
             {/* X */}
             <div className="flex justify-between items-center">
                 <span className="text-sm">X (Twitter) Media</span>
                 <button 
                    onClick={() => togglePlatform('X')}
                    className={`w-10 h-5 rounded-full relative transition-colors ${state.enableX ? 'bg-indigo-500' : 'bg-slate-600'}`}
                 >
                     <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${state.enableX ? 'translate-x-5' : ''}`} />
                 </button>
             </div>
             {/* TikTok */}
             <div className="flex justify-between items-center">
                 <span className="text-sm">TikTok Web</span>
                 <button 
                    onClick={() => togglePlatform('TT')}
                    className={`w-10 h-5 rounded-full relative transition-colors ${state.enableTikTok ? 'bg-indigo-500' : 'bg-slate-600'}`}
                 >
                     <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${state.enableTikTok ? 'translate-x-5' : ''}`} />
                 </button>
             </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center">
            <p className="text-slate-600 text-xs">
                {currentPlatform === Platform.UNKNOWN 
                  ? "Open YouTube Shorts, FB/Insta Reels, X or TikTok to activate." 
                  : "Extension is ready to control this tab."}
            </p>
        </div>
      </div>
    </div>
  );
};

export default App;