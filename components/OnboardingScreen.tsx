// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { GraduationCapIcon } from './icons.tsx';

interface OnboardingScreenProps {
    onComplete: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
    return (
        <div className="h-screen w-screen flex flex-col justify-between items-center p-8 bg-gradient-to-br from-slate-900 via-gray-900 to-black text-center">
            <div />
            <div className="flex flex-col items-center">
                <div className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white p-4 rounded-3xl mb-6 shadow-2xl shadow-cyan-500/20 transform-gpu rotate-[-15deg]">
                    <GraduationCapIcon className="h-12 w-12" />
                </div>
                <h1 className="text-4xl font-bold text-white text-glow [--glow-color:theme(colors.white)]">Chetss AI</h1>
                <p className="text-lg text-slate-400 mt-2">
                    Speak English Confidently – Explained in Marathi
                </p>
            </div>
            <div className="w-full max-w-sm">
                 <button 
                    onClick={onComplete}
                    className="w-full bg-gradient-to-br from-teal-500 to-cyan-600 text-white font-bold py-4 px-6 rounded-full shadow-2xl shadow-cyan-500/40 hover:shadow-cyan-400/50 transition-all transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cyan-300/50"
                >
                    Start Learning
                </button>
            </div>
        </div>
    );
};