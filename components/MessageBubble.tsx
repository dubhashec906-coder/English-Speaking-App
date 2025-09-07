// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';
// FIX: Added .ts extension to ensure the module is resolved correctly.
import type { ChatMessage, ChetssResponse, LexiconEntry } from '../types.ts';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { BotIcon, UserIcon, TargetIcon, SparklesIcon, ChevronRightIcon, LightBulbIcon, SpeakerIcon } from './icons.tsx';

const LexiconChip: React.FC<{ item: LexiconEntry }> = ({ item }) => {
    return (
        <div 
            className="relative group bg-cyan-400/20 text-cyan-200 text-sm font-semibold px-3 py-1 rounded-full cursor-pointer hover:bg-cyan-400/30 transition-colors"
        >
            {item.word}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs p-3 bg-slate-800 border border-slate-600 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-pre-wrap">
                <p><strong className="font-bold text-cyan-400">मराठी:</strong> {item.meaning_mr}</p>
                <p><strong className="font-bold text-cyan-400">उदाहरण:</strong> "{item.easy_example}"</p>
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-slate-800"></div>
            </div>
        </div>
    );
};

interface MessageBubbleProps {
    message: ChatMessage;
    onSpeak: (text: string) => void;
}

const ModelMessage: React.FC<{ content: ChetssResponse; onSpeak: (text: string) => void; }> = ({ content, onSpeak }) => {
    const hasCorrection = content.corrected_user_sentence && content.correction_explanation_mr;

    return (
        <div className="flex items-start gap-2">
            <div className="flex-shrink-0 h-8 w-8 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-full flex items-center justify-center text-white shadow-lg">
                <BotIcon className="h-5 w-5" />
            </div>
            <div className="flex-1 bg-slate-700/50 p-4 rounded-2xl rounded-bl-none shadow-lg border border-slate-600/50 max-w-2xl backdrop-blur-md">
                {content.feedback && !hasCorrection && (
                    <div className="mb-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                        <div className="flex items-center gap-2 font-bold text-green-300 mb-1">
                           <SparklesIcon className="h-5 w-5"/>
                           <span>Feedback</span>
                        </div>
                        <p className="text-slate-300 whitespace-pre-wrap text-sm">{content.feedback}</p>
                    </div>
                )}
                
                 {hasCorrection && (
                    <div className="mb-3 space-y-2">
                        {/* Corrected Sentence Card */}
                        <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg relative overflow-hidden">
                            <div className="absolute -inset-px bg-green-400/40 blur-lg animate-pulse" style={{ animationDuration: '4s' }}></div>
                            <p className="relative font-semibold text-green-300 text-glow [--glow-color:theme(colors.green.400)] text-sm">
                                ✅ {content.corrected_user_sentence}
                            </p>
                        </div>
                        {/* Explanation Card */}
                        <div className="p-3 bg-sky-500/10 border border-sky-500/30 rounded-lg">
                             <p className="text-sky-300 text-sm">{content.correction_explanation_mr}</p>
                        </div>
                    </div>
                )}

                <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-base font-semibold text-white">{content.english}</p>
                    <button 
                        onClick={() => onSpeak(content.english)} 
                        className="flex-shrink-0 h-8 w-8 rounded-full text-slate-300 hover:bg-slate-600/50 hover:text-white flex items-center justify-center transition-colors"
                        aria-label="Read text aloud"
                    >
                        <SpeakerIcon className="h-5 w-5"/>
                    </button>
                </div>
                <p className="text-sm text-teal-400 font-medium mb-4">{content.marathi}</p>

                {content.lexicon && content.lexicon.length > 0 && (
                    <div className="mb-4 border-t border-slate-600/50 pt-3">
                        <p className="text-xs font-semibold text-slate-300 mb-2">New Words:</p>
                        <div className="flex flex-wrap gap-2">
                            {content.lexicon.map(item => <LexiconChip key={item.word} item={item} />)}
                        </div>
                    </div>
                )}
                
                <div className="space-y-2 bg-slate-800/60 p-3 rounded-lg border border-slate-600/50 mt-3">
                     <div className="flex items-start gap-2 text-sm text-slate-300">
                        <LightBulbIcon className="h-4 w-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <span className="font-semibold">Hint: </span>
                            <span>{content.hint}</span>
                        </div>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-slate-200">
                        <TargetIcon className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <span className="font-semibold">Your Task: </span>
                            <span className="font-bold">{content.task}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 mt-2 border-t border-slate-600/50">
                     <div className="flex items-center gap-2">
                        <span className="bg-slate-600 text-teal-300 px-2 py-0.5 rounded-full font-medium">{content.cefr}</span>
                        <span className="bg-slate-600 text-sky-300 px-2 py-0.5 rounded-full font-medium">{content.target_tense}</span>
                        <span className="bg-slate-600 text-purple-300 px-2 py-0.5 rounded-full font-medium">{content.focus}</span>
                     </div>
                     <div className="group flex items-center gap-1 cursor-pointer" title={`Next up: ${content.next_checkpoint}`}>
                        <span>Next</span>
                        <ChevronRightIcon className="h-4 w-4 transform transition-transform group-hover:translate-x-1" />
                     </div>
                </div>
            </div>
        </div>
    );
};

const UserMessage: React.FC<{ content: string }> = ({ content }) => {
    return (
        <div className="flex justify-end">
            <div className="flex items-start gap-2">
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white p-3 rounded-2xl rounded-br-none shadow-lg max-w-lg">
                    <p className="text-base">{content}</p>
                </div>
                 <div className="flex-shrink-0 h-8 w-8 bg-slate-600 rounded-full flex items-center justify-center text-slate-300 shadow-md">
                    <UserIcon className="h-5 w-5" />
                </div>
            </div>
        </div>
    );
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onSpeak }) => {
    if (message.role === 'user') {
        return <UserMessage content={message.content as string} />;
    }
    return <ModelMessage content={message.content as ChetssResponse} onSpeak={onSpeak} />;
};