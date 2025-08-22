
/**
 * Converts a Blob to a Base64 encoded string.
 * @param blob The blob to convert.
 * @returns A promise that resolves with the base64 string (without the data URL prefix).
 */
const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result !== 'string') {
                return reject(new Error("Failed to read blob as a data URL."));
            }
            // result is a data URL like "data:audio/wav;base64,..."
            // We need to strip the prefix to get just the base64 content.
            const base64String = reader.result.split(',')[1];
            if (!base64String) {
                return reject(new Error("Could not extract base64 string from data URL."));
            }
            resolve(base64String);
        };
        reader.onerror = (error) => {
            reject(error);
        };
        reader.readAsDataURL(blob);
    });
};


export const sendAudioToApi = async (audioBlob: Blob, apiUrl: string, apiToken: string): Promise<string | null> => {
    try {
        const audioBase64 = await blobToBase64(audioBlob);

        const payload = {
            file: audioBase64,
            language: 'fa',
        };

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'gateway-token': apiToken,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`API Error: ${response.statusText} - ${errorBody}`);
        }

        const result = await response.json();
        const transcribedText = result?.data?.text;
        
        return transcribedText || null;

    } catch (error) {
        console.error("Speech to text API error:", error);
        // Re-throw the error to be handled by the caller
        throw error;
    }
};
