// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React, { useState, useEffect } from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { UserIcon, FireIcon, PaintBrushIcon, SunIcon, MoonIcon, SparklesIcon, TrashIcon, CheckIcon } from './icons.tsx';

type Theme = 'light' | 'dark' | 'neon';

const themes: { name: Theme, icon: React.ReactNode }[] = [
    { name: 'light', icon: <SunIcon className="h-5 w-5"/> },
    { name: 'dark', icon: <MoonIcon className="h-5 w-5"/> },
    { name: 'neon', icon: <SparklesIcon className="h-5 w-5"/> },
];

const ProfileCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
}> = ({ icon, title, children }) => (
    <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl shadow-lg transition-colors duration-300">
        <div className="p-4 border-b border-[var(--border-primary)] flex items-center gap-3">
            <div className="text-[var(--accent-primary)]">
                {icon}
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{title}</h2>
        </div>
        <div className="p-4">
            {children}
        </div>
    </div>
);


export const ProfileScreen: React.FC = () => {
    const [userName, setUserName] = useState('Learner');
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [streak, setStreak] = useState(0);
    const [theme, setTheme] = useState<Theme>('dark');

    useEffect(() => {
        const savedName = localStorage.getItem('chetssUserName') || 'Learner';
        setUserName(savedName);
        setEditName(savedName);

        const savedTheme = (localStorage.getItem('chetssTheme') as Theme) || 'dark';
        setTheme(savedTheme);

        const savedStreak = localStorage.getItem('chetssStreak');
        if (savedStreak) {
            try {
                const streakData = JSON.parse(savedStreak);
                setStreak(streakData.count || 0);
            } catch (e) { console.error("Could not parse streak data", e); }
        }
    }, []);

    const handleThemeChange = (newTheme: Theme) => {
        setTheme(newTheme);
        document.body.className = newTheme;
        localStorage.setItem('chetssTheme', newTheme);
    };
    
    const handleNameSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (editName.trim()) {
            setUserName(editName.trim());
            localStorage.setItem('chetssUserName', editName.trim());
            setIsEditing(false);
        }
    };

    const handleDataReset = (type: 'chat' | 'progress' | 'all') => {
        const confirmation = window.confirm(`Are you sure you want to reset your ${type === 'all' ? 'entire app data' : type + ' history'}? This action cannot be undone.`);
        if (confirmation) {
            if (type === 'chat' || type === 'all') {
                localStorage.removeItem('chetssChatHistory');
                localStorage.removeItem('chetssChatTopic');
            }
            if (type === 'progress' || type === 'all') {
                localStorage.removeItem('chetssProgress');
            }
            if (type === 'all') {
                localStorage.removeItem('chetssUserName');
                localStorage.removeItem('chetssStreak');
                localStorage.removeItem('chetssOnboarded');
                localStorage.removeItem('chetssTheme');
                localStorage.removeItem('chetssWordbook');
            }
            alert('Data has been cleared. The app will now reload.');
            window.location.reload();
        }
    };

    return (
        <div className="p-6">
            <header className="flex items-center gap-3 mb-6">
                <div className="bg-[var(--bg-tertiary)] text-[var(--accent-primary)] p-3 rounded-lg ring-1 ring-[var(--border-primary)] transition-colors duration-300">
                    <UserIcon className="h-6 w-6" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)] transition-colors duration-300">Profile & Settings</h1>
                    <p className="text-[var(--text-secondary)] transition-colors duration-300">Manage your learning experience.</p>
                </div>
            </header>

            <div className="space-y-6">
                <ProfileCard icon={<UserIcon className="h-6 w-6"/>} title="My Profile">
                   {!isEditing ? (
                        <div className="flex items-center justify-between">
                            <p className="text-xl text-[var(--text-secondary)]">Welcome, <span className="font-bold text-[var(--text-primary)]">{userName}</span>!</p>
                            <button onClick={() => setIsEditing(true)} className="text-sm font-semibold text-[var(--accent-primary)] hover:underline">Edit</button>
                        </div>
                   ) : (
                       <form onSubmit={handleNameSave} className="flex items-center gap-2">
                           <input 
                             type="text"
                             value={editName}
                             onChange={(e) => setEditName(e.target.value)}
                             className="flex-1 px-3 py-2 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-md text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                             autoFocus
                           />
                           <button type="submit" className="p-2 bg-green-500 text-white rounded-md"><CheckIcon className="h-5 w-5"/></button>
                       </form>
                   )}
                </ProfileCard>

                <ProfileCard icon={<FireIcon className="h-6 w-6"/>} title="Learning Streak">
                    <div className="flex items-center gap-4">
                         <FireIcon className="h-10 w-10 text-orange-400" />
                         <div>
                            <p className="text-3xl font-bold text-[var(--text-primary)]">{streak} <span className="text-xl text-[var(--text-secondary)]">day streak</span></p>
                            <p className="text-[var(--text-secondary)]">{streak > 0 ? "Keep up the great work!" : "Start a conversation to build your streak!"}</p>
                         </div>
                    </div>
                </ProfileCard>
                
                <ProfileCard icon={<PaintBrushIcon className="h-6 w-6"/>} title="Appearance">
                     <p className="text-sm text-[var(--text-secondary)] mb-3">Choose your preferred theme.</p>
                     <div className="flex justify-around bg-[var(--bg-primary)] p-1 rounded-full border border-[var(--border-primary)]">
                        {themes.map(t => (
                            <button 
                                key={t.name}
                                onClick={() => handleThemeChange(t.name)}
                                className={`w-full flex items-center justify-center gap-2 capitalize py-2 rounded-full text-sm font-semibold transition-all ${theme === t.name ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'}`}
                                aria-pressed={theme === t.name}
                            >
                                {t.icon}
                                {t.name}
                            </button>
                        ))}
                     </div>
                </ProfileCard>

                <ProfileCard icon={<TrashIcon className="h-6 w-6"/>} title="Data Management">
                    <div className="space-y-3">
                        <p className="text-sm text-red-400 bg-red-500/10 p-3 rounded-md border border-red-500/20">
                            Warning: These actions are permanent and cannot be undone.
                        </p>
                        <button onClick={() => handleDataReset('chat')} className="w-full text-left font-semibold text-yellow-400 bg-yellow-500/10 p-3 rounded-md border border-yellow-500/20 hover:bg-yellow-500/20">Reset Chat History</button>
                        <button onClick={() => handleDataReset('progress')} className="w-full text-left font-semibold text-yellow-400 bg-yellow-500/10 p-3 rounded-md border border-yellow-500/20 hover:bg-yellow-500/20">Reset Progress Log</button>
                        <button onClick={() => handleDataReset('all')} className="w-full text-left font-bold text-red-400 bg-red-500/10 p-3 rounded-md border border-red-500/20 hover:bg-red-500/20">Reset Entire App</button>
                    </div>
                </ProfileCard>
            </div>
        </div>
    );
};