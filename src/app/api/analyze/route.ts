import { NextRequest, NextResponse } from 'next/server';
import openai from '@/lib/openai';
import { AI_DETECTION_PROMPT } from '@/lib/prompts';
import { AnalysisResult, AnalyzeResponse } from '@/lib/types';

export async function POST(request: NextRequest): Promise<NextResponse<AnalyzeResponse>> {
    try {
        const body = await request.json();
        const { text } = body;

        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            return NextResponse.json(
                { success: false, error: 'Text is required and must be a non-empty string' },
                { status: 400 }
            );
        }

        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json(
                { success: false, error: 'OpenAI API key is not configured' },
                { status: 500 }
            );
        }

        // Replace placeholder with actual user text
        const prompt = AI_DETECTION_PROMPT.replace('<<<USER_TEXT>>>', text);

        const completion = await openai.chat.completions.create({
            model: process.env.AI_MODEL || 'google/gemma-2-9b-it',
            messages: [
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            temperature: 0.3,
            max_tokens: 1000,
        });
        const responseContent = completion.choices[0]?.message?.content;

        if (!responseContent) {
            return NextResponse.json(
                { success: false, error: 'No response received from AI model' },
                { status: 500 }
            );
        }

        // Parse JSON response
        let analysisResult: AnalysisResult;
        try {
            // Clean the response - remove any markdown code blocks if present
            let cleanedResponse = responseContent.trim();
            if (cleanedResponse.startsWith('```json')) {
                cleanedResponse = cleanedResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
            } else if (cleanedResponse.startsWith('```')) {
                cleanedResponse = cleanedResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
            }

            analysisResult = JSON.parse(cleanedResponse);
        } catch {
            return NextResponse.json(
                { success: false, error: 'Failed to parse AI response as JSON' },
                { status: 500 }
            );
        }

        // Validate the response structure
        if (
            typeof analysisResult.ai_percentage !== 'number' ||
            typeof analysisResult.human_percentage !== 'number' ||
            !['low', 'medium', 'high'].includes(analysisResult.confidence) ||
            !Array.isArray(analysisResult.reasons)
        ) {
            return NextResponse.json(
                { success: false, error: 'Invalid response structure from AI model' },
                { status: 500 }
            );
        }

        // Validate percentages sum to 100
        if (analysisResult.ai_percentage + analysisResult.human_percentage !== 100) {
            // Auto-correct if close
            const total = analysisResult.ai_percentage + analysisResult.human_percentage;
            if (total > 0) {
                analysisResult.ai_percentage = Math.round((analysisResult.ai_percentage / total) * 100);
                analysisResult.human_percentage = 100 - analysisResult.ai_percentage;
            } else {
                analysisResult.ai_percentage = 50;
                analysisResult.human_percentage = 50;
            }
        }

        return NextResponse.json({
            success: true,
            data: analysisResult,
        });
    } catch (error) {
        console.error('Analysis error:', error);
        return NextResponse.json(
            { success: false, error: 'An unexpected error occurred during analysis' },
            { status: 500 }
        );
    }
}
