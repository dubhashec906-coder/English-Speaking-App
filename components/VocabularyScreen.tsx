
// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React, { useState, useEffect } from 'react';
// FIX: Added .ts extension to ensure the module is resolved correctly.
import { getDailyVocabulary } from '../services/geminiService.ts';
// FIX: Added .ts extension to ensure the module is resolved correctly.
import type { LexiconEntry, VocabularyResponse } from '../types.ts';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { BookOpenIcon, SpeakerIcon, PlusIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, SparklesIcon } from './icons.tsx';

const Flashcard: React.FC<{ word: LexiconEntry, onSpeak: (text: string) => void }> = ({ word, onSpeak }) => {
    const [isFlipped, setIsFlipped] = useState(false);

    useEffect(() => {
        setIsFlipped(false);
    }, [word]);

    return (
        <div className="w-full h-48 perspective-1000" onClick={() => setIsFlipped(!isFlipped)} role="button" tabIndex={0} aria-label={`Flashcard for ${word.word}. Tap to flip.`}>
            <div className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                {/* Front */}
                <div className="absolute w-full h-full backface-hidden bg-slate-700 rounded-xl flex flex-col items-center justify-center p-4 border border-slate-600">
                    <h2 className="text-3xl font-bold text-white">{word.word}</h2>
                    <p className="text-slate-400 mt-2">Tap to see meaning</p>
                </div>
                {/* Back */}
                <div className="absolute w-full h-full backface-hidden bg-teal-800/50 rounded-xl flex flex-col items-center justify-center p-4 border border-teal-600 rotate-y-180">
                    <h3 className="text-2xl font-bold text-teal-300">{word.meaning_mr}</h3>
                    <p className="text-slate-300 mt-2 text-center text-sm">"{word.easy_example}"</p>
                    <button onClick={(e) => { e.stopPropagation(); onSpeak(word.word); }} className="absolute bottom-4 right-4 p-2 rounded-full bg-slate-700/50 hover:bg-slate-600" aria-label={`Pronounce ${word.word}`}>
                        <SpeakerIcon className="h-5 w-5 text-white" />
                    </button>
                </div>
            </div>
        </div>
    );
};

const LoadingSkeleton: React.FC = () => (
    <div className="animate-pulse">
        <div className="bg-slate-800/50 p-4 rounded-xl mb-8">
            <div className="h-6 w-1/3 bg-slate-700 rounded-md mb-3"></div>
            <div className="h-8 w-1/2 bg-slate-700 rounded-md mb-2"></div>
            <div className="h-5 w-1/4 bg-slate-700 rounded-md"></div>
        </div>
        <div>
            <div className="h-6 w-1/2 bg-slate-700 rounded-md mb-4"></div>
            <div className="flex gap-2 mb-4">
                <div className="h-8 w-20 bg-slate-700 rounded-full"></div>
                <div className="h-8 w-20 bg-slate-700 rounded-full"></div>
                <div className="h-8 w-20 bg-slate-700 rounded-full"></div>
            </div>
            <div className="w-full h-48 bg-slate-700 rounded-xl"></div>
        </div>
    </div>
);


export const VocabularyScreen: React.FC = () => {
    const [wordbook, setWordbook] = useState<LexiconEntry[]>([]);
    const [vocabData, setVocabData] = useState<VocabularyResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [activeList, setActiveList] = useState<LexiconEntry[]>([]);
    const [activeTheme, setActiveTheme] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const fetchVocabulary = async () => {
            setIsLoading(true);
            try {
                const todayStr = new Date().toISOString().split('T')[0];
                const cachedDataJSON = localStorage.getItem('chetssDailyVocab');
                
                if (cachedDataJSON) {
                    const { date, data } = JSON.parse(cachedDataJSON);
                    if (date === todayStr && data) {
                        setVocabData(data);
                        return; // Exit early if valid cache found
                    }
                }
                
                // If no valid cache, fetch from API
                const freshData = await getDailyVocabulary();
                setVocabData(freshData);
                localStorage.setItem('chetssDailyVocab', JSON.stringify({ date: todayStr, data: freshData }));

            } catch (error) {
                console.error("Failed to fetch vocabulary:", error);
                // Can set an error state here to show a message to the user
            } finally {
                setIsLoading(false);
            }
        };

        fetchVocabulary();
        
        try {
            const saved = localStorage.getItem('chetssWordbook');
            if (saved) setWordbook(JSON.parse(saved));
        } catch(e) { console.error("Failed to load wordbook:", e); }
    }, []);

    // Effect to initialize the active list once data is loaded
    useEffect(() => {
        if (vocabData?.themedLists && vocabData.themedLists.length > 0) {
            setActiveTheme(vocabData.themedLists[0].theme);
            setActiveList(vocabData.themedLists[0].words);
            setCurrentIndex(0);
        }
    }, [vocabData]);

    const handleSpeak = (text: string) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
        }
    };

    const toggleWordbook = (word: LexiconEntry) => {
        setWordbook(prev => {
            const exists = prev.some(item => item.word === word.word);
            const newBook = exists ? prev.filter(item => item.word !== word.word) : [...prev, word];
            localStorage.setItem('chetssWordbook', JSON.stringify(newBook));
            return newBook;
        });
    };
    
    const isWordInBook = (word: LexiconEntry) => wordbook.some(item => item.word === word.word);

    const handleThemeChange = (theme: string) => {
        if (!vocabData) return;
        const listData = vocabData.themedLists.find(list => list.theme === theme);
        if (listData) {
            setActiveTheme(listData.theme);
            setActiveList(listData.words);
            setCurrentIndex(0);
        }
    }
    
    const nextCard = () => activeList.length > 0 && setCurrentIndex(prev => (prev + 1) % activeList.length);
    const prevCard = () => activeList.length > 0 && setCurrentIndex(prev => (prev - 1 + activeList.length) % activeList.length);

    return (
        <div className="p-6">
            <header className="flex items-center gap-3 mb-6">
                <div className="bg-slate-700/50 text-teal-400 p-3 rounded-lg ring-1 ring-slate-600">
                    <BookOpenIcon className="h-6 w-6" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">Vocabulary</h1>
                    <p className="text-slate-400">Build your word power with new words daily.</p>
                </div>
            </header>

            {isLoading ? <LoadingSkeleton /> : !vocabData ? (
                 <div className="text-center py-12 text-slate-400">
                    <p className="font-semibold text-lg mb-2">Could not load vocabulary.</p>
                    <p>Please check your connection and try again later.</p>
                </div>
            ) : (
                <>
                    <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 p-4 rounded-xl shadow-lg border border-slate-700 mb-8 backdrop-blur-md">
                        <div className="flex items-center gap-2 font-bold text-white mb-3 text-lg">
                             <SparklesIcon className="h-5 w-5 text-yellow-400"/>
                             <h2>Word of the Day</h2>
                        </div>
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-2xl font-semibold text-teal-300">{vocabData.wordOfTheDay.word}</p>
                                <p className="text-slate-400">{vocabData.wordOfTheDay.meaning_mr}</p>
                            </div>
                            <button onClick={() => toggleWordbook(vocabData.wordOfTheDay)} className="p-2 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors" aria-label={`Add ${vocabData.wordOfTheDay.word} to wordbook`}>
                                {isWordInBook(vocabData.wordOfTheDay) ? <CheckIcon className="h-6 w-6 text-green-400" /> : <PlusIcon className="h-6 w-6 text-slate-300" />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <h2 className="font-bold text-white mb-3 text-lg">Flashcard Practice</h2>
                        <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-2">
                            {vocabData.themedLists.map(list => (
                                <button key={list.theme} onClick={() => handleThemeChange(list.theme)} className={`px-4 py-1.5 text-sm font-semibold rounded-full flex-shrink-0 transition-colors ${activeTheme === list.theme ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
                                    {list.theme}
                                </button>
                            ))}
                        </div>
                        <div className="relative">
                            {activeList.length > 0 ? (
                                <>
                                    <Flashcard word={activeList[currentIndex]} onSpeak={handleSpeak} />
                                    <div className="flex justify-between items-center mt-4">
                                        <button onClick={prevCard} className="p-3 rounded-full bg-slate-700 hover:bg-slate-600 text-white" aria-label="Previous card"><ChevronLeftIcon className="h-6 w-6"/></button>
                                        <span className="text-slate-400 font-medium">{currentIndex + 1} / {activeList.length}</span>
                                        <button onClick={nextCard} className="p-3 rounded-full bg-slate-700 hover:bg-slate-600 text-white" aria-label="Next card"><ChevronRightIcon className="h-6 w-6"/></button>
                                    </div>
                                </>
                            ) : (
                                <div className="w-full h-48 bg-slate-700 rounded-xl flex items-center justify-center">
                                    <p className="text-slate-400">No words in this list.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
