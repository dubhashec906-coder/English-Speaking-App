// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';
// FIX: Added .ts extension to ensure the module is resolved correctly.
import type { LexiconEntry } from '../types.ts';

interface LexiconChipProps {
    item: LexiconEntry;
}

export const LexiconChip: React.FC<LexiconChipProps> = ({ item }) => {
    const tooltipText = `मराठी: ${item.meaning_mr}\nउदाहरण: "${item.easy_example}"`;

    return (
        <div 
            className="relative group bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full cursor-pointer hover:bg-blue-200 transition-colors"
        >
            {item.word}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs p-3 bg-gray-800 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-pre-wrap">
                <p><strong className="font-bold">मराठी:</strong> {item.meaning_mr}</p>
                <p><strong className="font-bold">उदाहरण:</strong> "{item.easy_example}"</p>
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-gray-800"></div>
            </div>
        </div>
    );
};