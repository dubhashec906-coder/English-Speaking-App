// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { GraduationCapIcon } from './icons.tsx';

export const DailyLessonScreen: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="bg-slate-700/50 text-teal-400 p-4 rounded-full mb-4 ring-1 ring-slate-600">
                <GraduationCapIcon className="h-10 w-10 text-glow [--glow-color:theme(colors.teal.400)]" />
            </div>
            <h1 className="text-2xl font-bold text-white">Daily Lesson</h1>
            <p className="text-slate-400 mt-2 max-w-xs">A new, curated lesson will appear here every day to guide your learning.</p>
            <p className="mt-6 text-sm font-semibold text-cyan-300 bg-cyan-500/10 px-4 py-2 rounded-full border border-cyan-500/20">
                This feature is coming soon!
            </p>
        </div>
    );
};