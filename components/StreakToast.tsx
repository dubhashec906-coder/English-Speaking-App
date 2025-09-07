// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React, { useEffect } from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { FireIcon } from './icons.tsx';

interface StreakToastProps {
    streak: number;
    onClose: () => void;
}

const messages = [
    "Way to go!",
    "You're on a roll!",
    "Awesome! Keep it up!",
    "You're making great progress!",
    "Fantastic! Another day of learning!",
    "Consistency is key!",
];

export const StreakToast: React.FC<StreakToastProps> = ({ streak, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 3500);
        return () => clearTimeout(timer);
    }, [onClose]);

    const message = messages[(streak - 1) % messages.length];

    return (
        <div 
            className="fixed top-24 left-1/2 -translate-x-1/2 bg-gradient-to-br from-slate-700/50 to-slate-800/50 text-white px-5 py-3 rounded-full shadow-2xl shadow-black/50 z-[100] animate-bounce backdrop-blur-lg border border-slate-600"
            role="alert"
            aria-live="assertive"
        >
            <div className="flex items-center gap-3">
                <FireIcon className="h-6 w-6 text-orange-400 text-glow [--glow-color:theme(colors.orange.400)]" />
                <p className="font-bold text-lg text-glow [--glow-color:theme(colors.white)]">{`${streak}-day streak! ${message}`}</p>
            </div>
        </div>
    );
};