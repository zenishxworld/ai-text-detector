'use client';

import { AnalysisResult } from '@/lib/types';

interface ResultsDisplayProps {
    result: AnalysisResult;
    onHumanize: () => void;
    onBreakStructure: () => void;
    isHumanizing: boolean;
    isBreaking: boolean;
}

export default function ResultsDisplay({ result, onHumanize, onBreakStructure, isHumanizing, isBreaking }: ResultsDisplayProps) {
    const getConfidenceColor = (confidence: string) => {
        switch (confidence) {
            case 'high':
                return 'text-emerald-400 bg-emerald-500/20';
            case 'medium':
                return 'text-amber-400 bg-amber-500/20';
            case 'low':
                return 'text-red-400 bg-red-500/20';
            default:
                return 'text-slate-400 bg-slate-500/20';
        }
    };

    const isLoading = isHumanizing || isBreaking;

    return (
        <div className="mt-8 bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 shadow-2xl animate-fadeIn">
            <h2 className="text-2xl font-bold text-white mb-6">Analysis Results</h2>

            {/* Percentage Bars */}
            <div className="space-y-6 mb-8">
                {/* AI Percentage */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-slate-300 font-medium">AI Generated</span>
                        <span className="text-2xl font-bold text-purple-400">{result.ai_percentage}%</span>
                    </div>
                    <div className="h-4 bg-slate-700/50 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full transition-all duration-1000 ease-out"
                            style={{ width: `${result.ai_percentage}%` }}
                        />
                    </div>
                </div>

                {/* Human Percentage */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-slate-300 font-medium">Human Written</span>
                        <span className="text-2xl font-bold text-blue-400">{result.human_percentage}%</span>
                    </div>
                    <div className="h-4 bg-slate-700/50 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full transition-all duration-1000 ease-out"
                            style={{ width: `${result.human_percentage}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Confidence Level */}
            <div className="mb-8">
                <span className="text-slate-400 text-sm">Confidence Level</span>
                <div className="mt-2">
                    <span className={`inline-block px-4 py-2 rounded-lg font-semibold capitalize ${getConfidenceColor(result.confidence)}`}>
                        {result.confidence}
                    </span>
                </div>
            </div>

            {/* Reasons */}
            <div className="mb-8">
                <h3 className="text-lg font-semibold text-white mb-4">Analysis Reasons</h3>
                <ul className="space-y-3">
                    {result.reasons.map((reason, index) => (
                        <li key={index} className="flex items-start gap-3 text-slate-300">
                            <span className="flex-shrink-0 w-6 h-6 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-sm font-medium">
                                {index + 1}
                            </span>
                            <span>{reason}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Action Buttons */}
            <div className="grid md:grid-cols-2 gap-4">
                {/* Humanize Button */}
                <button
                    onClick={onHumanize}
                    disabled={isLoading}
                    className="py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100 shadow-lg hover:shadow-blue-500/25"
                >
                    {isHumanizing ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Humanizing...
                        </span>
                    ) : (
                        '✨ Humanize'
                    )}
                </button>

                {/* Break Structure Button */}
                <button
                    onClick={onBreakStructure}
                    disabled={isLoading}
                    className="py-4 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100 shadow-lg hover:shadow-orange-500/25"
                >
                    {isBreaking ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Breaking...
                        </span>
                    ) : (
                        '🔨 Break Structure'
                    )}
                </button>
            </div>
        </div>
    );
}
