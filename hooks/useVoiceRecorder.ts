
import { useState, useRef, useCallback } from 'react';

type RecorderControls = {
    isRecording: boolean;
    startRecording: () => Promise<void>;
    stopRecording: () => void;
    error: string | null;
};

export const useVoiceRecorder = (onStop: (audioBlob: Blob) => void): RecorderControls => {
    const [isRecording, setIsRecording] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const startRecording = useCallback(async () => {
        if (isRecording) return;
        
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setError('مرورگر شما از ضبط صدا پشتیبانی نمی‌کند.');
            return;
        }
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            
            const options = { mimeType: 'audio/webm' };
            if (MediaRecorder.isTypeSupported('audio/wav')) {
                options.mimeType = 'audio/wav';
            }
            
            const recorder = new MediaRecorder(stream, options);
            mediaRecorderRef.current = recorder;
            
            const audioChunks: Blob[] = [];
            recorder.ondataavailable = event => {
                audioChunks.push(event.data);
            };

            recorder.onstop = () => {
                const audioBlob = new Blob(audioChunks, { type: options.mimeType });
                onStop(audioBlob);
                streamRef.current?.getTracks().forEach(track => track.stop());
                streamRef.current = null;
                mediaRecorderRef.current = null;
            };

            recorder.start();
            setIsRecording(true);
            setError(null);
        } catch (err) {
            console.error('Error accessing microphone:', err);
            setError('دسترسی به میکروفون امکان‌پذیر نیست.');
        }
    }, [isRecording, onStop]);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    }, [isRecording]);

    return { isRecording, startRecording, stopRecording, error };
};
