import React from 'react';

interface PowerButtonProps {
  isEnabled: boolean;
  onClick: () => void;
}

export const PowerButton: React.FC<PowerButtonProps> = ({ isEnabled, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`
        relative group flex items-center justify-center w-24 h-24 rounded-full
        transition-all duration-500 ease-in-out border-4 shadow-2xl
        ${isEnabled 
          ? 'bg-gradient-to-br from-indigo-500 to-purple-600 border-indigo-400 shadow-indigo-500/50' 
          : 'bg-slate-800 border-slate-600 shadow-black'
        }
      `}
    >
      <div className={`
        absolute inset-0 rounded-full blur-xl opacity-40 transition-opacity duration-500
        ${isEnabled ? 'bg-indigo-400 opacity-60' : 'opacity-0'}
      `} />
      
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="currentColor" 
        className={`w-10 h-10 transition-all duration-300 z-10 ${isEnabled ? 'text-white scale-110' : 'text-slate-500'}`}
      >
        <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
      </svg>
    </button>
  );
};