// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Chat } from "@google/genai";
import { createSpeakChat, getChetssSpeakResponse } from '../services/geminiService.ts';
import type { ChetssSpeakResponse } from '../types.ts';
import { MicrophoneIcon, SparklesIcon, BotIcon } from './icons.tsx';

// FIX: Define a minimal SpeechRecognition interface and correctly type the constructors on the Window object.
// This resolves two issues:
// 1. It breaks a circular type reference between this declaration and the `SpeechRecognition` constant.
// 2. It provides a `SpeechRecognition` type that can be used for the `recognitionRef`, fixing the "value as type" error.
declare global {
  interface SpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: (event: any) => void;
    onerror: (event: any) => void;
    onend: () => void;
    start: () => void;
    stop: () => void;
  }
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const micSupported = !!SpeechRecognitionAPI;

const LoadingIndicator: React.FC = () => (
    <div className="flex flex-col items-center justify-center text-center p-8 text-slate-400">
         <div className="relative flex items-center justify-center h-16 w-16 mb-4">
             <div className="absolute h-full w-full bg-teal-500/30 rounded-full animate-ping"></div>
             <BotIcon className="h-8 w-8 text-teal-300" />
         </div>
        <p className="font-semibold text-white">CHETSS is thinking...</p>
        <p className="text-sm">Getting the next prompt ready for you.</p>
    </div>
);

const FeedbackCard: React.FC<{ feedback: { en: string; mr: string; }; onClose: () => void; }> = ({ feedback, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="w-full max-w-2xl mx-auto p-4 bg-slate-800/60 border border-slate-700 rounded-xl shadow-lg backdrop-blur-md animate-fade-in">
             <div className="flex items-start gap-3">
                <div className="bg-green-500/20 text-green-300 p-2 rounded-full mt-1">
                    <SparklesIcon className="h-5 w-5"/>
                </div>
                <div>
                    <p className="font-semibold text-green-300">{feedback.en}</p>
                    <p className="text-sm text-slate-300">{feedback.mr}</p>
                </div>
            </div>
        </div>
    );
}

export const SpeakingPracticeScreen: React.FC = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [currentPrompt, setCurrentPrompt] = useState<ChetssSpeakResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isListening, setIsListening] = useState(false);
    const [feedback, setFeedback] = useState<{en: string, mr: string} | null>(null);
    const [transcript, setTranscript] = useState<string | null>(null);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    const startConversation = useCallback(async () => {
        setIsLoading(true);
        setCurrentPrompt(null);
        setFeedback(null);
        setTranscript(null);
        const newChat = createSpeakChat("Daily Routine"); // Using a default topic for now
        setChat(newChat);
        const response = await getChetssSpeakResponse(newChat, "Start speaking practice about Daily Routine");
        setCurrentPrompt(response);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        startConversation();
    }, [startConversation]);

    const handleSendTranscript = useCallback(async (text: string) => {
        if (!chat) return;
        setIsListening(false);
        setIsLoading(true);
        setTranscript(text);
        
        const response = await getChetssSpeakResponse(chat, text);

        if (response.feedback_english && response.feedback_marathi) {
            setFeedback({ en: response.feedback_english, mr: response.feedback_marathi });
        }
        
        // Wait a moment before showing the next prompt to let user read feedback
        setTimeout(() => {
            setCurrentPrompt(response);
            setIsLoading(false);
            setTranscript(null);
        }, 1500);

    }, [chat]);

    useEffect(() => {
        if (!micSupported) return;
        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        recognition.onresult = (event) => {
            const text = event.results[0][0].transcript;
            handleSendTranscript(text);
        };
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };
        recognition.onend = () => setIsListening(false);
        recognitionRef.current = recognition;
    }, [handleSendTranscript]);

    const handleMicClick = () => {
        if (!micSupported || isLoading) return;
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            setFeedback(null);
            recognitionRef.current?.start();
            setIsListening(true);
        }
    };

    return (
        <div className="h-full w-full flex flex-col items-center justify-between p-6 text-center">
            {/* Header */}
            <header className="w-full">
                <h1 className="text-2xl font-bold text-white">Speaking Practice</h1>
                <p className="text-slate-400">Listen to the prompt and speak the answer.</p>
            </header>

            {/* Main Content */}
            <main className="w-full flex-1 flex flex-col items-center justify-center">
                {isLoading && !currentPrompt ? <LoadingIndicator /> : (
                    <div className="w-full max-w-2xl space-y-6">
                        {/* AI Prompt */}
                        <div className="space-y-2">
                             <p className="text-slate-400">CHETSS asks:</p>
                             <p className="text-2xl md:text-3xl font-bold text-white">{currentPrompt?.prompt_english}</p>
                             <p className="text-teal-400">{currentPrompt?.prompt_marathi}</p>
                        </div>
                        
                        {/* Suggested Answer */}
                        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 shadow-lg">
                            <p className="text-slate-300 font-semibold mb-2">You should say:</p>
                            <p className="text-xl md:text-2xl font-bold text-cyan-300 text-glow [--glow-color:theme(colors.cyan.400)]">{currentPrompt?.suggested_answer_english}</p>
                            <p className="text-slate-400 mt-1">{currentPrompt?.suggested_answer_marathi}</p>
                        </div>
                        
                        {/* Transcript & Feedback */}
                        {transcript && (
                             <p className="text-slate-300 italic">You said: "{transcript}"</p>
                        )}
                        {feedback && (
                            <FeedbackCard feedback={feedback} onClose={() => setFeedback(null)} />
                        )}
                    </div>
                )}
            </main>

            {/* Footer with Mic Button */}
            <footer className="w-full flex flex-col items-center justify-center pt-6">
                <button
                    onClick={handleMicClick}
                    disabled={isLoading || !micSupported}
                    className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 transform focus:outline-none focus:ring-4 focus:ring-cyan-400/50 disabled:opacity-50 disabled:cursor-not-allowed
                    ${isListening ? 'bg-red-500 scale-110' : 'bg-gradient-to-br from-teal-500 to-cyan-600 hover:scale-105'}
                    `}
                    aria-label={isListening ? 'Stop listening' : 'Start speaking'}
                >
                    {isListening && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>}
                    <MicrophoneIcon className="h-10 w-10 text-white z-10" />
                </button>
                <p className="mt-4 text-sm text-slate-400 h-5">
                    {isListening ? "Listening..." : (isLoading ? " " : "Tap the mic to speak")}
                </p>
            </footer>
        </div>
    );
};