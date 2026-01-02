'use client';

import { useState } from 'react';
import TextInput from '@/components/TextInput';
import ResultsDisplay from '@/components/ResultsDisplay';
import ComparisonView from '@/components/ComparisonView';
import { AnalysisResult } from '@/lib/types';

type TransformData = {
  transformedText: string;
  originalAnalysis: AnalysisResult;
  transformedAnalysis: AnalysisResult;
  mode: 'humanize' | 'break';
};

export default function Home() {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isHumanizing, setIsHumanizing] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [transformData, setTransformData] = useState<TransformData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError('Please enter some text to analyze');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    setTransformData(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Analysis failed');
      }

      setAnalysisResult(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleHumanize = async () => {
    if (!text.trim()) {
      setError('No text to humanize');
      return;
    }

    setIsHumanizing(true);
    setError(null);

    try {
      const response = await fetch('/api/humanize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Humanization failed');
      }

      setTransformData({
        transformedText: data.data.humanizedText,
        originalAnalysis: data.data.originalAnalysis,
        transformedAnalysis: data.data.humanizedAnalysis,
        mode: 'humanize',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsHumanizing(false);
    }
  };

  const handleBreakStructure = async () => {
    if (!text.trim()) {
      setError('No text to restructure');
      return;
    }

    setIsBreaking(true);
    setError(null);

    try {
      const response = await fetch('/api/break-structure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Structure breaking failed');
      }

      setTransformData({
        transformedText: data.data.brokenText,
        originalAnalysis: data.data.originalAnalysis,
        transformedAnalysis: data.data.brokenAnalysis,
        mode: 'break',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsBreaking(false);
    }
  };

  const handleReset = () => {
    setText('');
    setAnalysisResult(null);
    setTransformData(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-4">
            AI Text Detector
          </h1>
          <p className="text-slate-400 text-lg">
            Analyze text patterns and transform AI-generated content
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-center">
            {error}
          </div>
        )}

        {/* Main Content */}
        {!transformData ? (
          <>
            <TextInput
              text={text}
              setText={setText}
              onAnalyze={handleAnalyze}
              isLoading={isAnalyzing}
            />

            {analysisResult && (
              <ResultsDisplay
                result={analysisResult}
                onHumanize={handleHumanize}
                onBreakStructure={handleBreakStructure}
                isHumanizing={isHumanizing}
                isBreaking={isBreaking}
              />
            )}
          </>
        ) : (
          <ComparisonView
            originalText={text}
            humanizedData={{
              humanizedText: transformData.transformedText,
              originalAnalysis: transformData.originalAnalysis,
              humanizedAnalysis: transformData.transformedAnalysis,
            }}
            onReset={handleReset}
            mode={transformData.mode}
          />
        )}
      </div>
    </main>
  );
}
