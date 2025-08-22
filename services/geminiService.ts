import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { ParsedData, Settings, AiProviderType } from '../types';

const getJsonPrompt = (text: string) => `
    اطلاعات مربوط به وظیفه املاک را از متن زیر استخراج کن. پاسخ باید یک شیء JSON با فرمت دقیق زیر و مقادیر کاملاً فارسی باشد:
    {
        "name": "نام فروشنده یا خریدار",
        "phone": "شماره تماس",
        "intent": "قصد (مقادیر مجاز: 'فروشنده' یا 'خریدار')",
        "propertyType": "نوع ملک (مقادیر مجاز: 'آپارتمان', 'خانه', 'ویلا', 'زمین', 'تجاری', 'سوله')",
        "specs": "مشخصات ملک (متراژ، تعداد خواب، امکانات)",
        "price": "قیمت",
        "location": "مکان ملک (شهرک، خیابان)",
        "notes": "توضیحات اضافی"
    }
    اگر اطلاعاتی پیدا نکردی، مقدار آن را یک رشته خالی بگذار. فقط و فقط شیء JSON را برگردان.

    متن ورودی: "${text}"
`;

const _parseWithGemini = async (text: string, apiKey: string): Promise<ParsedData | null> => {
    const ai = new GoogleGenAI({ apiKey: apiKey });
    const prompt = getJsonPrompt(text);
    
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    "name": { "type": Type.STRING },
                    "phone": { "type": Type.STRING },
                    "intent": { "type": Type.STRING },
                    "propertyType": { "type": Type.STRING },
                    "specs": { "type": Type.STRING },
                    "price": { "type": Type.STRING },
                    "location": { "type": Type.STRING },
                    "notes": { "type": Type.STRING },
                },
                 required: ["name", "phone", "intent", "propertyType", "specs", "price", "location", "notes"]
            }
        }
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as ParsedData;
};

const _parseWithOpenAI = async (text: string, apiKey: string): Promise<ParsedData | null> => {
    const prompt = getJsonPrompt(text);
    
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: "gpt-3.5-turbo-0125", // A model that supports JSON mode
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" }
        })
    });

    if (!response.ok) {
        const errorBody = await response.json();
        console.error("OpenAI API Error:", errorBody);
        throw new Error(`OpenAI API Error: ${errorBody.error?.message || response.statusText}`);
    }

    const result = await response.json();
    const jsonText = result.choices[0]?.message?.content;
    
    if (jsonText) {
        return JSON.parse(jsonText) as ParsedData;
    }
    
    return null;
};

export const parseTextWithAi = async (text: string, settings: Settings): Promise<ParsedData | null> => {
    if (!settings.aiApiKey) {
        console.error("AI API key is not provided.");
        throw new Error("API key is missing.");
    }

    try {
        switch (settings.aiProvider) {
            case AiProviderType.Gemini:
                return await _parseWithGemini(text, settings.aiApiKey);
            case AiProviderType.OpenAI:
                return await _parseWithOpenAI(text, settings.aiApiKey);
            default:
                throw new Error(`Unsupported AI provider: ${settings.aiProvider}`);
        }
    } catch (error) {
        console.error(`Error calling ${settings.aiProvider} API:`, error);
        throw error;
    }
};