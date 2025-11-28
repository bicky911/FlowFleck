import React from 'react';
import { Platform } from '../types';

interface StatusCardProps {
  platform: Platform;
  isEnabled: boolean;
}

export const StatusCard: React.FC<StatusCardProps> = ({ platform, isEnabled }) => {
  const getStatusText = () => {
    if (!isEnabled) return "Extension Paused";
    if (platform === Platform.YOUTUBE) return "Monitoring Shorts";
    if (platform === Platform.FACEBOOK) return "Monitoring Reels";
    if (platform === Platform.INSTAGRAM) return "Monitoring Reels";
    if (platform === Platform.X) return "Monitoring Media";
    if (platform === Platform.TIKTOK) return "Monitoring TikTok";
    return "No Video Detected";
  };

  const getStatusColor = () => {
    if (!isEnabled) return "text-slate-500";
    if (platform !== Platform.UNKNOWN) return "text-emerald-400";
    return "text-amber-400";
  };

  return (
    <div className="w-full bg-slate-800/50 rounded-xl p-4 backdrop-blur-sm border border-slate-700 mt-6">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Status</span>
        <div className="flex items-center space-x-2">
          <span className={`relative flex h-3 w-3`}>
            {isEnabled && platform !== Platform.UNKNOWN && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isEnabled ? (platform !== Platform.UNKNOWN ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-slate-600'}`}></span>
          </span>
        </div>
      </div>
      <p className={`text-lg font-semibold mt-1 ${getStatusColor()} transition-colors duration-300`}>
        {getStatusText()}
      </p>
    </div>
  );
};