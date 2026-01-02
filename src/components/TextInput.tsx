'use client';

interface TextInputProps {
    text: string;
    setText: (text: string) => void;
    onAnalyze: () => void;
    isLoading: boolean;
}

export default function TextInput({ text, setText, onAnalyze, isLoading }: TextInputProps) {
    return (
        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 shadow-2xl">
            <label className="block text-slate-300 text-sm font-medium mb-3">
                Enter your text to analyze
            </label>
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste or type the text you want to analyze for AI-generated patterns..."
                className="w-full h-64 p-4 bg-slate-900/50 border border-slate-600/50 rounded-xl text-slate-200 placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                disabled={isLoading}
            />
            <div className="flex justify-between items-center mt-4">
                <span className="text-slate-500 text-sm">
                    {text.length} characters • {text.split(/\s+/).filter(Boolean).length} words
                </span>
                <button
                    onClick={onAnalyze}
                    disabled={isLoading || !text.trim()}
                    className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 disabled:hover:scale-100 shadow-lg hover:shadow-purple-500/25"
                >
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Analyzing...
                        </span>
                    ) : (
                        'Analyze Text'
                    )}
                </button>
            </div>
        </div>
    );
}
