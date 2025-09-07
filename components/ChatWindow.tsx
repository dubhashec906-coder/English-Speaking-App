// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React, { useEffect, useRef } from 'react';
// FIX: Added .ts extension to ensure the module is resolved correctly.
import type { ChatMessage } from '../types.ts';
import { MessageBubble } from './MessageBubble.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { BotIcon } from './icons.tsx';

const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-start gap-2">
      <div className="flex-shrink-0 h-8 w-8 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-full flex items-center justify-center text-white shadow-lg">
        <BotIcon className="h-5 w-5" />
      </div>
      <div className="flex-1 bg-slate-700/50 p-3 rounded-2xl rounded-bl-none shadow-lg border border-slate-600/50 max-w-min backdrop-blur-md">
        <div className="flex items-center space-x-1.5">
          <span className="h-2 w-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
          <span className="h-2 w-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
          <span className="h-2 w-2 bg-slate-400 rounded-full animate-pulse"></span>
        </div>
      </div>
    </div>
  );
};

interface ChatWindowProps {
    messages: ChatMessage[];
    isLoading: boolean;
    onSpeak: (text: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, onSpeak }) => {
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="flex-1 overflow-y-auto p-4">
            <div className="max-w-4xl mx-auto space-y-4">
                {messages.map((msg, index) => (
                    <MessageBubble key={index} message={msg} onSpeak={onSpeak} />
                ))}
                {isLoading && messages.length > 0 && (
                   <TypingIndicator />
                )}
                <div ref={endOfMessagesRef} />
            </div>
        </div>
    );
};