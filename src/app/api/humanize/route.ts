import { NextRequest, NextResponse } from 'next/server';
import openai from '@/lib/openai';
import { AI_DETECTION_PROMPT, HUMANIZATION_PROMPT } from '@/lib/prompts';
import { AnalysisResult, HumanizeResponse } from '@/lib/types';

async function analyzeText(text: string): Promise<AnalysisResult> {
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
        throw new Error('No response received from AI model');
    }

    // Clean the response
    let cleanedResponse = responseContent.trim();
    if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanedResponse.startsWith('```')) {
        cleanedResponse = cleanedResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const result = JSON.parse(cleanedResponse) as AnalysisResult;

    // Validate and fix percentages
    if (result.ai_percentage + result.human_percentage !== 100) {
        const total = result.ai_percentage + result.human_percentage;
        if (total > 0) {
            result.ai_percentage = Math.round((result.ai_percentage / total) * 100);
            result.human_percentage = 100 - result.ai_percentage;
        } else {
            result.ai_percentage = 50;
            result.human_percentage = 50;
        }
    }

    return result;
}

export async function POST(request: NextRequest): Promise<NextResponse<HumanizeResponse>> {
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

        // First, analyze the original text
        const originalAnalysis = await analyzeText(text);

        // Humanize the text
        const humanizePrompt = HUMANIZATION_PROMPT.replace('<<<USER_TEXT>>>', text);

        const humanizeCompletion = await openai.chat.completions.create({
            model: process.env.AI_MODEL || 'google/gemma-2-9b-it',
            messages: [
                {
                    role: 'user',
                    content: humanizePrompt,
                },
            ],
            temperature: 0.7,
            max_tokens: 2000,
        });

        const humanizedText = humanizeCompletion.choices[0]?.message?.content?.trim();

        if (!humanizedText) {
            return NextResponse.json(
                { success: false, error: 'No humanized text received from AI model' },
                { status: 500 }
            );
        }

        // Analyze the humanized text
        const humanizedAnalysis = await analyzeText(humanizedText);

        return NextResponse.json({
            success: true,
            data: {
                humanizedText,
                originalAnalysis,
                humanizedAnalysis,
            },
        });
    } catch (error) {
        console.error('Humanize error:', error);
        return NextResponse.json(
            { success: false, error: 'An unexpected error occurred during humanization' },
            { status: 500 }
        );
    }
}
