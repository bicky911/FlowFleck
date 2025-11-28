export interface AppState {
  isEnabled: boolean; // Master switch
  scrollDelay: number;
  
  // Platform Switches
  enableYouTube: boolean;
  enableFacebook: boolean;
  enableInstagram: boolean;
  enableX: boolean;
  enableTikTok: boolean;

  // Curator Controls
  zenMode: boolean;      // Hides UI overlay
  blockAds: boolean;     // Skips sponsored content
  reloadOnChange: boolean; // Auto-reload page when settings change
}

export interface StorageSchema {
  reelFlowState: AppState;
}

export enum Platform {
  YOUTUBE = 'YOUTUBE',
  FACEBOOK = 'FACEBOOK',
  INSTAGRAM = 'INSTAGRAM',
  X = 'X',
  TIKTOK = 'TIKTOK',
  UNKNOWN = 'UNKNOWN'
}