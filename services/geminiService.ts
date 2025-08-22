import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { ParsedData } from '../types';

export const parseTextWithGemini = async (text: string, apiKey: string): Promise<ParsedData | null> => {
    if (!apiKey) {
        console.error("Gemini API key is not provided.");
        throw new Error("API key is missing.");
    }

    const ai = new GoogleGenAI({ apiKey: apiKey });

    const prompt = `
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

    try {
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
        const parsed = JSON.parse(jsonText) as ParsedData;
        return parsed;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        // Re-throw the error to be handled by the caller
        throw error;
    }
};