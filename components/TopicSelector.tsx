// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';

interface TopicSelectorProps {
    topics: string[];
    selectedTopic: string;
    onSelectTopic: (topic: string) => void;
    disabled: boolean;
}

export const TopicSelector: React.FC<TopicSelectorProps> = ({ topics, selectedTopic, onSelectTopic, disabled }) => {
    return (
        <div className="bg-slate-800/50 border-b border-slate-700/50">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-2 -mb-2 no-scrollbar">
                    <p className="text-sm font-semibold text-slate-400 mr-2 flex-shrink-0">Topics:</p>
                    {topics.map(topic => (
                        <button
                            key={topic}
                            onClick={() => onSelectTopic(topic)}
                            disabled={disabled}
                            className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-all duration-200 flex-shrink-0 ${
                                selectedTopic === topic
                                    ? 'bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-lg shadow-cyan-500/20'
                                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                            aria-pressed={selectedTopic === topic}
                        >
                            {topic}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

// Simple utility to hide scrollbars on webkit/mozilla
const style = document.createElement('style');
style.innerHTML = `
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
`;
document.head.appendChild(style);