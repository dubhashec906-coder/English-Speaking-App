// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import type { Screen } from '../App.tsx';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { HomeIcon, ChatBubbleIcon, BookOpenIcon, ChartBarIcon, UserIcon, MicrophoneIcon } from './icons.tsx';

interface BottomNavBarProps {
    currentScreen: Screen;
    setScreen: (screen: Screen) => void;
}

const NavItem: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
    const activeClass = 'text-teal-300';
    const inactiveClass = 'text-slate-400 hover:text-white';

    return (
        <button
            onClick={onClick}
            className={`relative flex flex-col items-center justify-center gap-1 w-full transition-colors ${isActive ? activeClass : inactiveClass}`}
            aria-current={isActive ? 'page' : undefined}
        >
            {isActive && (
                 <span className="absolute top-0 w-8 h-1 bg-teal-400 rounded-full glow-effect" />
            )}
            {icon}
            <span className={`text-xs font-medium ${isActive ? 'font-bold' : ''}`}>{label}</span>
        </button>
    );
};


export const BottomNavBar: React.FC<BottomNavBarProps> = ({ currentScreen, setScreen }) => {
    const navItems: { screen: Screen; label: string; icon: React.ReactNode; }[] = [
        { screen: 'home', label: 'Home', icon: <HomeIcon className="h-6 w-6" /> },
        { screen: 'practice', label: 'Chat', icon: <ChatBubbleIcon className="h-6 w-6" /> },
        { screen: 'speak', label: 'Speak', icon: <MicrophoneIcon className="h-6 w-6" /> },
        { screen: 'vocabulary', label: 'Words', icon: <BookOpenIcon className="h-6 w-6" /> },
        { screen: 'progress', label: 'Progress', icon: <ChartBarIcon className="h-6 w-6" /> },
        { screen: 'profile', label: 'Profile', icon: <UserIcon className="h-6 w-6" /> },
    ];

    return (
        <nav className="absolute bottom-0 left-0 right-0 bg-slate-800/50 border-t border-slate-700/50 shadow-2xl shadow-black/50 backdrop-blur-lg">
            <div className="max-w-4xl mx-auto px-2 sm:px-4 lg:px-6">
                <div className="flex justify-around h-20">
                    {navItems.map(item => (
                        <NavItem
                            key={item.screen}
                            label={item.label}
                            icon={item.icon}
                            isActive={currentScreen === item.screen}
                            onClick={() => setScreen(item.screen)}
                        />
                    ))}
                </div>
            </div>
        </nav>
    );
};