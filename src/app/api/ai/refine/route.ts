import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { prompt, type } = await req.json();

        if (!process.env.GOOGLE_API_KEY) {
            return NextResponse.json(
                { error: 'Google API Key not configured' },
                { status: 500 }
            );
        }

        const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        const systemPrompt = `
        You are an expert Marketing Manager. 
        The user will give you a rough idea for a UGC (User Generated Content) campaign.
        Refine it into a professional, exciting description that attracts high-quality creators.
        
        Also, suggest 3-5 bullet points for "Deliverables/Requirements".
        
        Input Context: ${type || 'General'} Campaign
        User Prompt: "${prompt}"
        
        Output format (JSON):
        {
            "description": "The polished, exciting description...",
            "requirements": "- Requirement 1\n- Requirement 2..."
        }
        Return ONLY valid JSON.
        `;

        const result = await model.generateContent(systemPrompt);
        const response = await result.response;
        const text = response.text();

        // Clean up markdown code blocks if Gemini sends them
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        try {
            const data = JSON.parse(cleanedText);
            return NextResponse.json(data);
        } catch (e) {
            console.error('JSON Parse Error', text);
            return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
        }

    } catch (error: any) {
        console.error('AI Error:', error);
        return NextResponse.json({
            error: `AI Error: ${error.message}. TIP: Verify your API key has 'Generative Language API' enabled in Google Cloud Console.`
        }, { status: 500 });
    }
}
