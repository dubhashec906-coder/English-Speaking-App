// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { SendIcon, MicrophoneIcon } from './icons.tsx';

interface InputBarProps {
    text: string;
    setText: (text: string) => void;
    onSendMessage: (text: string) => void;
    disabled: boolean;
    onMicClick: () => void;
    isListening: boolean;
    micSupported: boolean;
}

export const InputBar: React.FC<InputBarProps> = ({ text, setText, onSendMessage, disabled, onMicClick, isListening, micSupported }) => {
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSendMessage(text);
    };

    return (
        <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="w-full flex items-center p-2 bg-slate-800/70 rounded-full shadow-inner shadow-black/30 ring-1 ring-slate-700/50 focus-within:ring-2 focus-within:ring-teal-400 transition-all duration-200">
                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={disabled ? "Waiting for CHETSS..." : "Type or speak..."}
                    disabled={disabled}
                    className="flex-1 w-full px-4 py-1.5 bg-transparent text-slate-200 placeholder-slate-400 focus:outline-none"
                    autoComplete="off"
                />
                {text.trim().length > 0 ? (
                    <button
                        type="submit"
                        disabled={disabled}
                        className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 text-white rounded-full flex items-center justify-center hover:from-teal-400 hover:to-cyan-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-400 disabled:bg-slate-600 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg hover:shadow-cyan-500/30"
                        aria-label="Send message"
                    >
                        <SendIcon className="h-5 w-5" />
                    </button>
                ) : micSupported ? (
                    <button
                        type="button"
                        onClick={onMicClick}
                        disabled={disabled}
                        className={`relative flex-shrink-0 w-10 h-10 text-white rounded-full flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-400 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-200 shadow-md ${isListening ? 'bg-red-500' : 'bg-gradient-to-br from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 hover:shadow-lg hover:shadow-cyan-500/30'}`}
                        aria-label={isListening ? 'Stop listening' : 'Start speaking'}
                    >
                        {isListening && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>}
                        <MicrophoneIcon className="h-6 w-6 z-10" />
                    </button>
                ) : null}
            </form>
        </div>
    );
};