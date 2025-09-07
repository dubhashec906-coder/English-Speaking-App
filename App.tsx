// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React, { useState, useEffect } from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { OnboardingScreen } from './components/OnboardingScreen.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { HomeScreen } from './components/HomeScreen.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { PracticeScreen } from './components/PracticeScreen.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { SpeakingPracticeScreen } from './components/SpeakingPracticeScreen.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { DailyLessonScreen } from './components/DailyLessonScreen.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { VocabularyScreen } from './components/VocabularyScreen.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { ProgressScreen } from './components/ProgressScreen.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { ProfileScreen } from './components/ProfileScreen.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { BottomNavBar } from './components/BottomNavBar.tsx';

// FIX: Export the Screen type to be used by other components like BottomNavBar.
export type Screen = 'home' | 'practice' | 'speak' | 'dailylesson' | 'vocabulary' | 'progress' | 'profile';

const App: React.FC = () => {
    const [isOnboarding, setIsOnboarding] = useState(true);
    const [currentScreen, setCurrentScreen] = useState<Screen>('home');

    useEffect(() => {
        // Check if the user has completed onboarding before
        const hasOnboarded = localStorage.getItem('chetssOnboarded');
        if (hasOnboarded) {
            setIsOnboarding(false);
        }

        // Apply saved theme on startup
        const savedTheme = localStorage.getItem('chetssTheme') || 'dark';
        document.body.className = savedTheme;

    }, []);
    
    const handleOnboardingComplete = () => {
        localStorage.setItem('chetssOnboarded', 'true');
        setIsOnboarding(false);
    };

    const renderScreen = () => {
        switch (currentScreen) {
            case 'home':
                return <HomeScreen setScreen={setCurrentScreen} />;
            case 'practice':
                return <PracticeScreen />;
            case 'speak':
                return <SpeakingPracticeScreen />;
            case 'dailylesson':
                return <DailyLessonScreen />;
            case 'vocabulary':
                return <VocabularyScreen />;
            case 'progress':
                return <ProgressScreen />;
            case 'profile':
                return <ProfileScreen />;
            default:
                return <HomeScreen setScreen={setCurrentScreen} />;
        }
    };

    if (isOnboarding) {
        return <OnboardingScreen onComplete={handleOnboardingComplete} />;
    }

    return (
        <div className="h-screen w-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans flex flex-col transition-colors duration-300">
            <main className="flex-1 overflow-y-auto pb-20">
                {renderScreen()}
            </main>
            <BottomNavBar currentScreen={currentScreen} setScreen={setCurrentScreen} />
        </div>
    );
};

export default App;