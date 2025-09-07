// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';
import { BotIcon } from './icons';

export const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 h-10 w-10 bg-indigo-500 rounded-full flex items-center justify-center text-white">
        <BotIcon className="h-6 w-6" />
      </div>
      <div className="flex-1 bg-white p-4 rounded-2xl rounded-bl-none shadow-md border border-gray-100 max-w-min">
        <div className="flex items-center space-x-1.5">
          <span className="h-2.5 w-2.5 bg-gray-300 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
          <span className="h-2.5 w-2.5 bg-gray-300 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
          <span className="h-2.5 w-2.5 bg-gray-300 rounded-full animate-pulse"></span>
        </div>
      </div>
    </div>
  );
};