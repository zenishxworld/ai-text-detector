import OpenAI from 'openai';

// Initialize OpenAI-compatible client
// Supports OpenRouter and other OpenAI-compatible APIs
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL || 'https://openrouter.ai/api/v1',
});

export default openai;
