export interface AnalysisResult {
    ai_percentage: number;
    human_percentage: number;
    confidence: 'low' | 'medium' | 'high';
    reasons: string[];
}

export interface AnalyzeRequest {
    text: string;
}

export interface AnalyzeResponse {
    success: boolean;
    data?: AnalysisResult;
    error?: string;
}

export interface HumanizeRequest {
    text: string;
}

export interface HumanizeResponse {
    success: boolean;
    data?: {
        humanizedText: string;
        originalAnalysis: AnalysisResult;
        humanizedAnalysis: AnalysisResult;
    };
    error?: string;
}
