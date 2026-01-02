import { NextRequest, NextResponse } from 'next/server';
import openai from '@/lib/openai';
import { AI_DETECTION_PROMPT, STRUCTURE_BREAKER_PROMPT } from '@/lib/prompts';
import { AnalysisResult } from '@/lib/types';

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

    let cleanedResponse = responseContent.trim();
    if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanedResponse.startsWith('```')) {
        cleanedResponse = cleanedResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const result = JSON.parse(cleanedResponse) as AnalysisResult;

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

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { text } = body;

        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            return NextResponse.json(
                { success: false, error: 'Text is required' },
                { status: 400 }
            );
        }

        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json(
                { success: false, error: 'API key not configured' },
                { status: 500 }
            );
        }

        // Analyze original text
        const originalAnalysis = await analyzeText(text);

        // Break the structure
        const breakerPrompt = STRUCTURE_BREAKER_PROMPT.replace('<<<USER_TEXT>>>', text);

        const breakerCompletion = await openai.chat.completions.create({
            model: process.env.AI_MODEL || 'google/gemma-2-9b-it',
            messages: [
                {
                    role: 'user',
                    content: breakerPrompt,
                },
            ],
            temperature: 0.8,
            max_tokens: 2000,
        });

        const brokenText = breakerCompletion.choices[0]?.message?.content?.trim();

        if (!brokenText) {
            return NextResponse.json(
                { success: false, error: 'No restructured text received' },
                { status: 500 }
            );
        }

        // Analyze the restructured text
        const brokenAnalysis = await analyzeText(brokenText);

        return NextResponse.json({
            success: true,
            data: {
                brokenText,
                originalAnalysis,
                brokenAnalysis,
            },
        });
    } catch (error) {
        console.error('Structure breaker error:', error);
        return NextResponse.json(
            { success: false, error: 'An error occurred during restructuring' },
            { status: 500 }
        );
    }
}
