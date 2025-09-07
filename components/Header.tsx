// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { BookOpenIcon, ArrowPathIcon, FireIcon } from './icons.tsx';

interface HeaderProps {
    onShowProgress: () => void;
    onNewChat: () => void;
    streak: number;
}

export const Header: React.FC<HeaderProps> = ({ onShowProgress, onNewChat, streak }) => {
    return (
        <header className="bg-slate-900/70 backdrop-blur-lg border-b border-slate-700/50 flex-shrink-0 sticky top-0 z-20">
            <div className="max-w-4xl mx-auto py-3 px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-white text-glow [--glow-color:theme(colors.white)]">
                            CHETSS AI
                        </h1>
                         <p className="hidden sm:block text-sm text-slate-400">Your Personal English Language Tutor</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {streak > 0 && (
                             <div 
                                className="flex items-center gap-1.5 bg-slate-700/50 border border-slate-600 px-3 py-1.5 rounded-full text-white font-bold text-sm"
                                title={`${streak}-day learning streak!`}
                            >
                                <FireIcon className="h-5 w-5 text-orange-400" />
                                <span>{streak}</span>
                            </div>
                        )}
                        <button
                            onClick={onShowProgress}
                            className="p-2 rounded-full text-slate-300 hover:bg-slate-700/80 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400"
                            aria-label="Show my progress"
                        >
                            <BookOpenIcon className="h-6 w-6" />
                        </button>
                         <button
                            onClick={onNewChat}
                            className="p-2 rounded-full text-slate-300 hover:bg-slate-700/80 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400"
                            aria-label="Start new chat"
                        >
                            <ArrowPathIcon className="h-6 w-6" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};