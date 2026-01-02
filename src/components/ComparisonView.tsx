'use client';

import { useState } from 'react';
import { AnalysisResult } from '@/lib/types';

interface ComparisonViewProps {
    originalText: string;
    humanizedData: {
        humanizedText: string;
        originalAnalysis: AnalysisResult;
        humanizedAnalysis: AnalysisResult;
    };
    onReset: () => void;
    mode?: 'humanize' | 'break';
}

export default function ComparisonView({ originalText, humanizedData, onReset, mode = 'humanize' }: ComparisonViewProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(humanizedData.humanizedText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const improvement = humanizedData.originalAnalysis.ai_percentage - humanizedData.humanizedAnalysis.ai_percentage;

    const modeConfig = {
        humanize: {
            title: 'Humanized Text',
            bannerColor: 'from-emerald-600/20 to-cyan-600/20 border-emerald-500/30',
            afterBorder: 'border-emerald-500/30',
            label: 'Human Score Improvement',
        },
        break: {
            title: 'Restructured Text',
            bannerColor: 'from-orange-600/20 to-red-600/20 border-orange-500/30',
            afterBorder: 'border-orange-500/30',
            label: 'AI Detection Reduction',
        },
    };

    const config = modeConfig[mode];

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Improvement Banner */}
            <div className={`bg-gradient-to-r ${config.bannerColor} rounded-2xl p-6 text-center`}>
                <div className={`text-5xl font-bold ${improvement > 0 ? 'text-emerald-400' : 'text-red-400'} mb-2`}>
                    {improvement > 0 ? `+${improvement}%` : `${improvement}%`}
                </div>
                <div className="text-slate-300">
                    {config.label}
                </div>
            </div>

            {/* Before/After Stats */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Before */}
                <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="w-3 h-3 rounded-full bg-red-500"></span>
                        <h3 className="text-lg font-semibold text-white">Before</h3>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm text-slate-400 mb-1">
                                <span>AI Detected</span>
                                <span className="text-purple-400 font-medium">{humanizedData.originalAnalysis.ai_percentage}%</span>
                            </div>
                            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"
                                    style={{ width: `${humanizedData.originalAnalysis.ai_percentage}%` }}
                                />
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm text-slate-400 mb-1">
                                <span>Human Score</span>
                                <span className="text-blue-400 font-medium">{humanizedData.originalAnalysis.human_percentage}%</span>
                            </div>
                            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full"
                                    style={{ width: `${humanizedData.originalAnalysis.human_percentage}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* After */}
                <div className={`bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border ${config.afterBorder}`}>
                    <div className="flex items-center gap-2 mb-4">
                        <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                        <h3 className="text-lg font-semibold text-white">After</h3>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm text-slate-400 mb-1">
                                <span>AI Detected</span>
                                <span className="text-purple-400 font-medium">{humanizedData.humanizedAnalysis.ai_percentage}%</span>
                            </div>
                            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"
                                    style={{ width: `${humanizedData.humanizedAnalysis.ai_percentage}%` }}
                                />
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm text-slate-400 mb-1">
                                <span>Human Score</span>
                                <span className="text-blue-400 font-medium">{humanizedData.humanizedAnalysis.human_percentage}%</span>
                            </div>
                            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full"
                                    style={{ width: `${humanizedData.humanizedAnalysis.human_percentage}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Text Comparison */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Original Text */}
                <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
                    <h3 className="text-lg font-semibold text-white mb-4">Original Text</h3>
                    <div className="bg-slate-900/50 rounded-xl p-4 text-slate-300 text-sm leading-relaxed max-h-64 overflow-y-auto">
                        {originalText}
                    </div>
                </div>

                {/* Transformed Text */}
                <div className={`bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border ${config.afterBorder}`}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-white">{config.title}</h3>
                        <button
                            onClick={handleCopy}
                            className="flex items-center gap-2 px-3 py-1.5 bg-slate-700/50 hover:bg-slate-600/50 rounded-lg text-sm text-slate-300 transition-colors"
                        >
                            {copied ? (
                                <>
                                    <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                    Copy
                                </>
                            )}
                        </button>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-4 text-slate-300 text-sm leading-relaxed max-h-64 overflow-y-auto">
                        {humanizedData.humanizedText}
                    </div>
                </div>
            </div>

            {/* Reset Button */}
            <button
                onClick={onReset}
                className="w-full py-4 bg-slate-700/50 hover:bg-slate-600/50 text-white font-semibold rounded-xl transition-all duration-300 border border-slate-600/50 hover:border-slate-500/50"
            >
                ← Analyze New Text
            </button>
        </div>
    );
}
