// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import type { Screen } from '../App.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { ChatBubbleIcon, GraduationCapIcon, SparklesIcon, MicrophoneIcon } from './icons.tsx';

interface HomeScreenProps {
    setScreen: (screen: Screen) => void;
}

const FeatureCard: React.FC<{ title: string; description: string; icon: React.ReactNode; onClick: () => void; }> = ({ title, description, icon, onClick }) => (
    <button onClick={onClick} className="bg-slate-800/50 p-6 rounded-2xl w-full text-left flex items-start gap-4 hover:bg-slate-700/50 border border-slate-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-400">
        <div className="bg-slate-700 text-teal-400 p-3 rounded-lg ring-1 ring-slate-600">
            {icon}
        </div>
        <div>
            <h3 className="font-bold text-white text-lg">{title}</h3>
            <p className="text-slate-400 text-sm">{description}</p>
        </div>
    </button>
);


export const HomeScreen: React.FC<HomeScreenProps> = ({ setScreen }) => {
    return (
        <div className="p-6">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-white text-glow [--glow-color:theme(colors.white)]">Welcome to CHETSS AI</h1>
                <p className="text-slate-400 mt-1">Your personal English tutor, in Marathi.</p>
            </header>

            <div className="space-y-4">
                <div className="bg-gradient-to-br from-teal-500/80 to-cyan-600/80 p-6 rounded-2xl shadow-2xl shadow-cyan-500/20">
                    <div className="flex items-center gap-3 mb-2">
                        <SparklesIcon className="h-6 w-6 text-white"/>
                        <h2 className="text-xl font-bold text-white">Start Your Journey</h2>
                    </div>
                    <p className="text-cyan-100 mb-4">Jump into a guided conversation and improve your English speaking skills today.</p>
                    <button 
                        onClick={() => setScreen('practice')}
                        className="bg-white text-teal-600 font-bold py-3 px-6 rounded-full shadow-lg hover:bg-slate-200 transition-transform transform hover:scale-105"
                    >
                        Start Practicing
                    </button>
                </div>
                
                <FeatureCard 
                    title="Daily Lesson"
                    description="A new, curated lesson will appear here every day to guide your learning."
                    icon={<GraduationCapIcon className="h-6 w-6"/>}
                    onClick={() => setScreen('dailylesson')}
                />

                <FeatureCard 
                    title="Speaking Practice"
                    description="Improve your pronunciation and fluency with voice-guided exercises."
                    icon={<MicrophoneIcon className="h-6 w-6"/>}
                    onClick={() => setScreen('speak')}
                />

                <FeatureCard 
                    title="Practice Chat"
                    description="Engage in open-ended conversations on various topics to practice your skills."
                    icon={<ChatBubbleIcon className="h-6 w-6"/>}
                    onClick={() => setScreen('practice')}
                />
            </div>
        </div>
    );
};