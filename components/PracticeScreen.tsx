// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Chat, Content } from "@google/genai";

import { Header } from './Header.tsx';
import { ChatWindow } from './ChatWindow.tsx';
import { InputBar } from './InputBar.tsx';
// FIX: Added .ts extension to ensure the module is resolved correctly.
import { createChat, getChetssResponse } from '../services/geminiService.ts';
// FIX: Added .ts extension to ensure the module is resolved correctly.
import type { ChatMessage, ChetssResponse, ProgressEntry } from '../types.ts';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { XMarkIcon, LightBulbIcon, ArrowLongRightIcon } from './icons.tsx';
import { TopicSelector } from './TopicSelector.tsx';
import { StreakToast } from './StreakToast.tsx';
// FIX: Added .ts extension to ensure the module is resolved correctly.
import { TOPICS } from '../constants.ts';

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

// A simple mock for speech recognition for browsers that don't support it
// to avoid runtime errors.
const mockSpeechRecognition = {
    start: () => {},
    stop: () => {},
    onresult: () => {},
    onerror: () => {},
    onend: () => {},
};

// FIX: Rename the constant to `SpeechRecognitionAPI` to avoid shadowing the `SpeechRecognition` interface type.
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const micSupported = !!SpeechRecognitionAPI;


// --- Progress View Components ---

const ProgressCard: React.FC<{ entry: ProgressEntry }> = ({ entry }) => (
    <div className="relative pl-8">
      <div className="absolute left-0 top-1 h-full border-l-2 border-slate-600"></div>
      <div className="absolute left-[-9px] top-2 h-5 w-5 rounded-full bg-slate-700 border-4 border-slate-800 ring-2 ring-teal-400"></div>
      <div className="bg-slate-800/50 p-4 rounded-lg shadow-lg border border-slate-700 space-y-3 backdrop-blur-sm">
        <p className="text-xs text-slate-400">{new Date(entry.date).toLocaleString()}</p>
        <div className="text-slate-300">
            <p className="line-through text-red-400">{entry.user_sentence}</p>
            <div className="flex items-center gap-2 my-1">
                <ArrowLongRightIcon className="h-5 w-5 text-slate-500" />
                <p className="font-semibold text-green-400">{entry.corrected_sentence}</p>
            </div>
        </div>
        <div className="flex items-start gap-2 text-sm text-sky-300 bg-sky-500/10 p-3 rounded-md border border-sky-500/20">
            <LightBulbIcon className="h-5 w-5 text-sky-400 flex-shrink-0 mt-0.5" />
            <p>{entry.explanation_marathi}</p>
        </div>
      </div>
    </div>
);


const ProgressView: React.FC<{ progress: ProgressEntry[], onClose: () => void }> = ({ progress, onClose }) => {
    return (
        <div 
            className="fixed inset-0 bg-black/70 z-50 flex justify-center items-center p-4 backdrop-blur-sm"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-slate-800/80 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-slate-700 backdrop-blur-lg"
                onClick={e => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <header className="flex items-center justify-between p-4 border-b border-slate-700 flex-shrink-0">
                    <h2 className="text-xl font-bold text-white">My Progress (माझी प्रगती)</h2>
                    <button 
                        onClick={onClose} 
                        className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                        aria-label="Close progress view"
                    >
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </header>
                <div className="overflow-y-auto p-6 space-y-6">
                    {progress.length > 0 ? (
                        [...progress].reverse().map((entry, index) => <ProgressCard key={index} entry={entry} />)
                    ) : (
                        <div className="text-center py-12 text-slate-400">
                            <p className="font-semibold text-lg mb-2">Your progress log is empty.</p>
                            <p>Start chatting, and any corrections will appear here!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};


// --- Main Practice Screen Component ---

const convertMessagesToHistory = (messages: ChatMessage[]): Content[] => {
    return messages.map(msg => {
        const role = msg.role === 'user' ? 'user' : 'model';
        const text = typeof msg.content === 'string'
            ? msg.content
            : JSON.stringify(msg.content);
        return { role, parts: [{ text }] };
    });
};

export const PracticeScreen: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [chat, setChat] = useState<Chat | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [showProgress, setShowProgress] = useState(false);
  const [currentTopic, setCurrentTopic] = useState<string>(TOPICS[0]);
  const [streak, setStreak] = useState(0);
  const [showStreakToast, setShowStreakToast] = useState(false);


  const recognitionRef = useRef<SpeechRecognition | typeof mockSpeechRecognition>(mockSpeechRecognition);

  const handleStreakUpdate = useCallback(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    let streakData = { count: 0, lastInteractionDate: '' };
    
    try {
        const savedStreak = localStorage.getItem('chetssStreak');
        if (savedStreak) streakData = JSON.parse(savedStreak);
    } catch(e) { console.error("Failed to parse streak data"); }
    
    // If already practiced today, nothing to do.
    if (streakData.lastInteractionDate === todayStr) return;

    // Check if yesterday was the last practice day
    const today = new Date(todayStr);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const lastDate = streakData.lastInteractionDate ? new Date(streakData.lastInteractionDate) : null;
    
    const isContinuing = lastDate && 
                         lastDate.getFullYear() === yesterday.getFullYear() &&
                         lastDate.getMonth() === yesterday.getMonth() &&
                         lastDate.getDate() === yesterday.getDate();
    
    const newCount = isContinuing ? streakData.count + 1 : 1;

    setStreak(newCount);
    if (newCount > 0) {
       setShowStreakToast(true);
    }
    
    const newStreakData = { count: newCount, lastInteractionDate: todayStr };
    localStorage.setItem('chetssStreak', JSON.stringify(newStreakData));
  }, []);

  const startNewConversation = useCallback(async (topic: string) => {
    setIsLoading(true);
    setMessages([]);
    setChat(null);
    localStorage.removeItem('chetssChatHistory');
    localStorage.removeItem('chetssChatTopic');
    setCurrentTopic(topic);
    try {
        const newChat = createChat([], topic);
        const response = await getChetssResponse(newChat, `Let's start a new conversation about ${topic}.`);
        const firstMessage: ChatMessage = { role: 'model', content: response };
        setMessages([firstMessage]);
        setChat(newChat);
        handleStreakUpdate();
    } catch (error) {
        console.error("Failed to start new conversation:", error);
        const errorMessage: ChatMessage = { 
            role: 'model',
            content: {
              english: "Welcome! I'm having trouble starting our session. Please check your connection or API key and refresh the page.",
              marathi: "स्वागत आहे! मला सत्र सुरू करण्यात अडचण येत आहे. कृपया आपले कनेक्शन किंवा API की तपासा आणि पृष्ठ रीफ्रेश करा.",
              lexicon: [],
              feedback: "",
// FIX: Added missing properties to conform to the ChetssResponse type.
              corrected_user_sentence: null,
              correction_explanation_mr: null,
              error_type: null,
              hint: "Refresh the page.",
              task: "Refresh the page",
              cefr: "N/A",
              target_tense: "N/A",
              focus: "Error",
              next_checkpoint: "System Recovery"
        }};
        setMessages([errorMessage]);
    } finally {
        setIsLoading(false);
    }
  }, [handleStreakUpdate]);

  const handleSelectTopic = (topic: string) => {
    if (topic !== currentTopic) {
        startNewConversation(topic);
    }
  };

  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim() || isLoading || !chat) return;

    const userMessage: ChatMessage = { role: 'user', content: message };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await getChetssResponse(chat, message);
      const modelMessage: ChatMessage = { role: 'model', content: response };
      setMessages(prev => [...prev, modelMessage]);

      if (response.corrected_user_sentence && response.correction_explanation_mr && response.error_type) {
          const newEntry: ProgressEntry = {
              date: new Date().toISOString(),
              user_sentence: userMessage.content as string,
              corrected_sentence: response.corrected_user_sentence,
              explanation_marathi: response.correction_explanation_mr,
              error_type: response.error_type,
          };
          setProgress(prevProgress => {
              const updatedProgress = [...prevProgress, newEntry];
              try {
                  localStorage.setItem('chetssProgress', JSON.stringify(updatedProgress));
              } catch (e) {
                  console.error("Failed to save progress to localStorage:", e);
              }
              return updatedProgress;
          });
      }

      handleStreakUpdate();

    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = {
        role: 'model',
        content: { 
          english: "I'm sorry, I encountered an error. Please try again.",
          marathi: "क्षमस्व, मला एक त्रुटटी आली. कृपया पुन्हा प्रयत्न करा.",
          lexicon: [],
          feedback: "An error occurred while communicating with the AI.",
// FIX: Added missing properties to conform to the ChetssResponse type.
          corrected_user_sentence: null,
          correction_explanation_mr: null,
          error_type: null,
          hint: "Try sending your message again or refresh the page.",
          task: "Try again",
          cefr: "N/A",
          target_tense: "N/A",
          focus: "Error",
          next_checkpoint: "System Recovery"
      }};
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [chat, isLoading, handleStreakUpdate]);

  useEffect(() => {
    if (micSupported) {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        handleSendMessage(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [handleSendMessage]);
  
  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Text-to-speech is not supported in your browser.');
    }
  };

  const handleMicClick = () => {
    if (!micSupported || isLoading) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  useEffect(() => {
    const initializeChat = () => {
        setIsLoading(true);
        try {
            const savedHistory = localStorage.getItem('chetssChatHistory');
            const savedTopic = localStorage.getItem('chetssChatTopic');
            if (savedHistory && savedTopic && TOPICS.includes(savedTopic)) {
                const loadedMessages: ChatMessage[] = JSON.parse(savedHistory);
                if (loadedMessages.length > 0) {
                    setMessages(loadedMessages);
                    setCurrentTopic(savedTopic);
                    const genaiHistory = convertMessagesToHistory(loadedMessages);
                    const newChat = createChat(genaiHistory, savedTopic);
                    setChat(newChat);
                    setIsLoading(false);
                    return;
                }
            }
        } catch (e) {
            console.error("Failed to load or parse chat history:", e);
        }
        startNewConversation(TOPICS[0]);
    };

    try {
        const savedProgress = localStorage.getItem('chetssProgress');
        if (savedProgress) {
            setProgress(JSON.parse(savedProgress));
        }
    } catch (e) {
        console.error("Failed to load progress from localStorage:", e);
    }
    
    try {
        const savedStreak = localStorage.getItem('chetssStreak');
        if (savedStreak) {
            const streakData = JSON.parse(savedStreak);
            const today = new Date();
            const yesterday = new Date(today);
            yesterday.setDate(today.getDate() - 1);
            const lastDate = new Date(streakData.lastInteractionDate);

            const isToday = lastDate.toISOString().split('T')[0] === today.toISOString().split('T')[0];
            const isYesterday = lastDate.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0];

            if (isToday || isYesterday) {
                setStreak(streakData.count);
            } else {
                localStorage.removeItem('chetssStreak');
            }
        }
    } catch(e) {
        console.error("Failed to load streak from localStorage:", e);
    }

    initializeChat();
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Note: startNewConversation is memoized and doesn't need to be in deps

  useEffect(() => {
    if (messages.length > 0) {
        try {
            localStorage.setItem('chetssChatHistory', JSON.stringify(messages));
            localStorage.setItem('chetssChatTopic', currentTopic);
        } catch (e) {
            console.error("Failed to save chat state to localStorage:", e);
        }
    }
  }, [messages, currentTopic]);

  return (
    <div className="h-full w-full flex flex-col bg-slate-900/50">
      {showStreakToast && <StreakToast streak={streak} onClose={() => setShowStreakToast(false)} />}
      <Header 
        streak={streak}
        onShowProgress={() => setShowProgress(true)} 
        onNewChat={() => startNewConversation(currentTopic)} 
      />
      <TopicSelector 
        topics={TOPICS}
        selectedTopic={currentTopic}
        onSelectTopic={handleSelectTopic}
        disabled={isLoading}
      />
      <ChatWindow messages={messages} isLoading={isLoading} onSpeak={handleSpeak} />
      <div className="bg-slate-800/50 border-t border-slate-700/50 p-4 backdrop-blur-lg">
        <InputBar 
            text={inputText}
            setText={setInputText}
            onSendMessage={handleSendMessage}
            disabled={isLoading}
            onMicClick={handleMicClick}
            isListening={isListening}
            micSupported={micSupported}
        />
      </div>
      {showProgress && <ProgressView progress={progress} onClose={() => setShowProgress(false)} />}
    </div>
  );
};