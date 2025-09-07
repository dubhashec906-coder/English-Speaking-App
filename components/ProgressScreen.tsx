// FIX: Add a triple-slash directive to ensure JSX types are correctly recognized.
/// <reference types="react" />

import React, { useState, useEffect, useMemo } from 'react';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import type { ProgressEntry } from '../types.ts';
// FIX: Added .tsx extension to ensure the module is resolved correctly.
import { ChartBarIcon, LightBulbIcon, ArrowLongRightIcon } from './icons.tsx';

const ErrorTypeChart: React.FC<{ progress: ProgressEntry[] }> = ({ progress }) => {
    const errorCounts = useMemo(() => {
        // FIX: Annotate accumulator type in reduce to resolve "Untyped function calls may not accept type arguments" error.
        return progress.reduce((acc: Record<string, number>, entry) => {
            acc[entry.error_type] = (acc[entry.error_type] || 0) + 1;
            return acc;
        }, {});
    }, [progress]);

    const sortedErrors = useMemo(() => {
        // FIX: Change sort implementation to help TypeScript infer types correctly and resolve arithmetic operation errors.
        return Object.entries(errorCounts).sort((a, b) => b[1] - a[1]);
    }, [errorCounts]);

    const maxCount = sortedErrors.length > 0 ? sortedErrors[0][1] : 0;

    if (sortedErrors.length === 0) return null;

    return (
        <div className="space-y-3">
            {sortedErrors.map(([type, count]) => (
                <div key={type} className="flex items-center gap-3 text-sm">
                    <div className="w-28 text-right flex-shrink-0 text-slate-300 truncate" title={type}>{type}</div>
                    <div className="flex-1 bg-slate-700/50 rounded-full h-4">
                         <div 
                            className="bg-gradient-to-r from-teal-500 to-cyan-500 h-4 rounded-full" 
                            style={{ width: `${maxCount > 0 ? (count / maxCount) * 100 : 0}%` }}
                        />
                    </div>
                    <div className="w-8 font-bold text-white">{count}</div>
                </div>
            ))}
        </div>
    );
};

const ProgressCard: React.FC<{ entry: ProgressEntry }> = ({ entry }) => (
    <div className="relative pl-8 animate-fade-in">
      <div className="absolute left-0 top-1 h-full border-l-2 border-slate-600"></div>
      <div className="absolute left-[-9px] top-2 h-5 w-5 rounded-full bg-slate-700 border-4 border-slate-800 ring-2 ring-teal-400"></div>
      <div className="bg-slate-800/50 p-4 rounded-lg shadow-lg border border-slate-700 space-y-3 backdrop-blur-sm">
        <div className="flex justify-between items-center">
            <p className="text-xs text-slate-400">{new Date(entry.date).toLocaleString()}</p>
            <span className="text-xs font-semibold bg-red-500/10 text-red-300 px-2 py-1 rounded-full">{entry.error_type}</span>
        </div>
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

export const ProgressScreen: React.FC = () => {
    const [progress, setProgress] = useState<ProgressEntry[]>([]);
    const [filter, setFilter] = useState<string | null>(null);

    useEffect(() => {
        try {
            const savedProgress = localStorage.getItem('chetssProgress');
            if (savedProgress) {
                setProgress(JSON.parse(savedProgress));
            }
        } catch (e) {
            console.error("Failed to load progress from localStorage:", e);
        }
    }, []);

    const errorTypes = useMemo(() => {
        const types = new Set(progress.map(p => p.error_type));
        return ['All', ...Array.from(types)];
    }, [progress]);

    const filteredProgress = useMemo(() => {
        if (!filter || filter === 'All') {
            return progress;
        }
        return progress.filter(p => p.error_type === filter);
    }, [progress, filter]);

    return (
        <div className="p-6">
            <header className="flex items-center gap-3 mb-6">
                 <div className="bg-slate-700/50 text-teal-400 p-3 rounded-lg ring-1 ring-slate-600">
                    <ChartBarIcon className="h-6 w-6" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">My Progress</h1>
                    <p className="text-slate-400">Review your past corrections and learning patterns.</p>
                </div>
            </header>
            
            {progress.length > 0 ? (
                <>
                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 mb-6">
                        <h2 className="font-bold text-white mb-3 text-lg">Error Analysis</h2>
                        <div className="flex items-center justify-around text-center mb-4">
                             <div>
                                <p className="text-3xl font-bold text-teal-300 text-glow [--glow-color:theme(colors.teal.400)]">{progress.length}</p>
                                <p className="text-sm text-slate-400">Total Corrections</p>
                            </div>
                             <div>
                                <p className="text-3xl font-bold text-sky-300 text-glow [--glow-color:theme(colors.sky.400)]">{errorTypes.length - 1}</p>
                                <p className="text-sm text-slate-400">Mistake Types</p>
                            </div>
                        </div>
                        <ErrorTypeChart progress={progress} />
                    </div>

                    <div>
                        <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-2">
                            {errorTypes.map(type => (
                                <button
                                    key={type}
                                    onClick={() => setFilter(type)}
                                    className={`px-4 py-1.5 text-sm font-semibold rounded-full flex-shrink-0 transition-colors ${
                                        (filter === type || (filter === null && type === 'All'))
                                            ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                    }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-6">
                        {[...filteredProgress].reverse().map((entry, index) => <ProgressCard key={index} entry={entry} />)}
                    </div>
                </>
            ) : (
                <div className="text-center py-12 text-slate-400">
                    <p className="font-semibold text-lg mb-2">Your progress log is empty.</p>
                    <p>Start chatting, and any corrections will appear here!</p>
                </div>
            )}
        </div>
    );
};