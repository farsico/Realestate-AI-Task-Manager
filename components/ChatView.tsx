import React, { useState, useEffect } from 'react';
import { User, ParsedData, Settings } from '../types';
import { parseTextWithAi } from '../services/geminiService';
import { sendAudioToApi } from '../services/speechService';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';

interface ChatViewProps {
    users: User[];
    onCreateTask: (taskData: ParsedData, assignedTo: string | null) => void;
    showAlert: (message: string, type: 'success' | 'error') => void;
    settings: Settings;
}

const ChatView: React.FC<ChatViewProps> = ({ users, onCreateTask, showAlert, settings }) => {
    const [message, setMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [parsedData, setParsedData] = useState<Partial<ParsedData>>({});
    const [assignedTo, setAssignedTo] = useState<string | null>(null);
    const [microphoneMessage, setMicrophoneMessage] = useState('');

    useEffect(() => {
        if (users.length > 0 && !assignedTo) {
            setAssignedTo(users[0].id);
        }
    }, [users, assignedTo]);
    
    const handleAudioStop = async (audioBlob: Blob) => {
        setMicrophoneMessage('در حال پردازش صوت...');
        
        if (!settings.speechApiUrl || !settings.speechApiToken) {
            showAlert('لطفا آدرس و توکن API تبدیل گفتار به متن را در بخش تنظیمات وارد کنید.', 'error');
            setMicrophoneMessage('');
            return;
        }

        try {
            const transcribedText = await sendAudioToApi(audioBlob, settings.speechApiUrl, settings.speechApiToken);
            if (transcribedText) {
                setMessage(transcribedText);
                await handleParseText(transcribedText);
            } else {
                showAlert('متنی از صوت شما تشخیص داده نشد.', 'error');
            }
        } catch (error: any) {
            let errorMessage = 'خطا در تبدیل گفتار به متن. لطفا دوباره تلاش کنید.';
            if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
                errorMessage = 'خطا: ارتباط با سرویس گفتار به دلیل محدودیت امنیتی مرورگر (CORS) برقرار نشد.';
            } else if (error?.message) {
                const lowerCaseError = error.message.toLowerCase();
                if (lowerCaseError.includes('404') || lowerCaseError.includes('not found')) {
                    errorMessage = 'خطا: آدرس API گفتار به متن اشتباه است (404 Not Found). لطفا آن را در تنظیمات بررسی کنید.';
                } else if (lowerCaseError.includes('401') || lowerCaseError.includes('unauthorized')) {
                    errorMessage = 'خطا: توکن API گفتار به متن نامعتبر است (401 Unauthorized). لطفا آن را در تنظیمات بررسی کنید.';
                } else if (lowerCaseError.includes('400') || lowerCaseError.includes('bad request')) {
                    errorMessage = 'خطا: درخواست ارسال شده به سرویس گفتار نامعتبر است (400 Bad Request).';
                } else {
                    errorMessage = 'خطا در ارتباط با سرویس گفتار. لطفا از اعتبار آدرس و توکن خود مطمئن شوید.';
                }
            }
            showAlert(errorMessage, 'error');
        } finally {
            setMicrophoneMessage('');
        }
    };
    
    const { isRecording, startRecording, stopRecording, error: recorderError } = useVoiceRecorder(handleAudioStop);
    
    useEffect(() => {
        if (recorderError) {
            showAlert(recorderError, 'error');
        }
    }, [recorderError, showAlert]);


    const handleParseText = async (text: string) => {
        if (!text.trim()) return;

        if (!settings.aiApiKey) {
            showAlert('لطفا کلید API هوش مصنوعی را در بخش تنظیمات وارد کنید.', 'error');
            return;
        }

        setIsTyping(true);
        try {
            const result = await parseTextWithAi(text, settings);
            if (result) {
                setParsedData(result);
            } else {
                showAlert('پاسخ هوش مصنوعی قابل پردازش نبود.', 'error');
            }
        } catch (error: any) {
            console.error("AI API Error:", error);
            let errorMessage = 'خطا در ارتباط با سرویس هوش مصنوعی. لطفاً دوباره تلاش کنید.';
            if (error?.message) {
                 if (error.message.includes('API key not valid') || error.message.includes('Incorrect API key')) {
                    errorMessage = 'خطای هوش مصنوعی: کلید API معتبر نیست. لطفا از تنظیم صحیح آن در بخش تنظیمات اطمینان حاصل کنید.';
                } else if (error.message.includes('429')) {
                    errorMessage = 'خطای هوش مصنوعی: تعداد درخواست‌ها بیش از حد مجاز است. لطفا کمی بعد دوباره تلاش کنید.';
                } else if (error.message.includes('400')) {
                    errorMessage = 'خطای هوش مصنوعی: درخواست نامعتبر است. ممکن است ورودی مشکلی داشته باشد.';
                } else if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
                    errorMessage = 'خطای شبکه: اتصال به سرویس هوش مصنوعی برقرار نشد. ممکن است مشکل از CORS یا شبکه شما باشد.';
                } else if (error.message.toLowerCase().includes('billing')) {
                    errorMessage = 'خطای هوش مصنوعی: صورتحساب (billing) برای پروژه شما فعال نیست یا مشکلی وجود دارد.';
                } else if (error.message.includes('API key is missing')) {
                    errorMessage = 'خطای هوش مصنوعی: کلید API یافت نشد. لطفا آن را در بخش تنظیمات وارد کنید.';
                }
            }
            showAlert(errorMessage, 'error');
        } finally {
            setIsTyping(false);
        }
    };
    
    const handleVoiceInput = () => {
        if (isRecording) {
            stopRecording();
            setMicrophoneMessage('');
        } else {
            startRecording();
            setMicrophoneMessage('در حال ضبط... برای توقف دوباره کلیک کنید.');
        }
    };

    const handleCreateClick = () => {
        if (!parsedData.name && !parsedData.propertyType) {
            return showAlert('لطفا ابتدا اطلاعات ملک را وارد یا استخراج کنید.', 'error');
        }
        onCreateTask(parsedData as ParsedData, assignedTo);
        setMessage('');
        setParsedData({});
    };

    const updateParsedData = <K extends keyof ParsedData,>(key: K, value: ParsedData[K]) => {
        setParsedData(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="flex flex-col h-full">
            <div className="bg-white p-4 border-b border-gray-200 shadow-sm rounded-b-xl">
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="شرح وظیفه را بنویسید..."
                        className="flex-1 p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                        onKeyDown={(e) => e.key === 'Enter' && handleParseText(message)}
                    />
                    <button
                        onClick={() => handleParseText(message)}
                        className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition-colors duration-200"
                    >
                        {/* Send Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 transform rotate-90 rtl:rotate-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </button>
                </div>
                 <button
                    onClick={handleVoiceInput}
                    className={`w-full mt-2 p-3 rounded-xl flex items-center justify-center transition-colors duration-200 ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                >
                    {/* Mic Icon */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a4 4 0 01-4-4V6a4 4 0 014-4v2a2 2 0 002 2v2a2 2 0 002 2v4a4 4 0 01-4 4z" /></svg>
                    <span>{isRecording ? 'توقف ضبط' : 'اعلام وظیفه با صدا'}</span>
                </button>
                {isTyping && <div className="text-center text-gray-500 mt-2">در حال استخراج اطلاعات...</div>}
                {microphoneMessage && <div className="text-center text-blue-600 mt-2">{microphoneMessage}</div>}
                <div className="mt-4 mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">ارجاع وظیفه به:</label>
                    <select
                        className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={assignedTo || ''}
                        onChange={(e) => setAssignedTo(e.target.value)}
                    >
                        {users.length > 0 ? (
                            users.map(member => (
                                <option key={member.id} value={member.id}>{member.name}</option>
                            ))
                        ) : (
                            <option value="">هیچ کاربری اضافه نشده</option>
                        )}
                    </select>
                </div>
                <button
                    onClick={handleCreateClick}
                    className="w-full bg-green-600 text-white p-3 rounded-xl hover:bg-green-700 transition-colors duration-200 shadow-md font-bold"
                >
                    ثبت وظیفه جدید
                </button>
            </div>
            <div className="flex-1 overflow-auto p-4 space-y-4">
                <div className="bg-white p-4 rounded-xl shadow-md">
                    <p className="font-bold mb-4">اطلاعات استخراج شده:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Form Fields */}
                        <InputField label="نام فروشنده/خریدار" value={parsedData.name || ''} onChange={e => updateParsedData('name', e.target.value)} />
                        <InputField label="شماره تماس" value={parsedData.phone || ''} onChange={e => updateParsedData('phone', e.target.value)} type="tel" />
                        <InputField label="قصد" value={parsedData.intent || ''} onChange={e => updateParsedData('intent', e.target.value)} />
                        <InputField label="نوع ملک" value={parsedData.propertyType || ''} onChange={e => updateParsedData('propertyType', e.target.value)} />
                        <InputField label="قیمت" value={parsedData.price || ''} onChange={e => updateParsedData('price', e.target.value)} />
                        <InputField label="مکان" value={parsedData.location || ''} onChange={e => updateParsedData('location', e.target.value)} />
                        <div className="md:col-span-2">
                             <TextAreaField label="مشخصات" value={parsedData.specs || ''} onChange={e => updateParsedData('specs', e.target.value)} />
                        </div>
                        <div className="md:col-span-2">
                             <TextAreaField label="توضیحات" value={parsedData.notes || ''} onChange={e => updateParsedData('notes', e.target.value)} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Helper components for form fields to avoid repetition
const InputField: React.FC<{label: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string}> = ({label, value, onChange, type = "text"}) => (
    <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <input type={type} value={value} onChange={onChange} className="mt-1 w-full p-2 border border-gray-300 rounded-lg"/>
    </div>
);

const TextAreaField: React.FC<{label: string, value: string, onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void}> = ({label, value, onChange}) => (
    <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <textarea value={value} onChange={onChange} className="mt-1 w-full p-2 border border-gray-300 rounded-lg" rows={2}/>
    </div>
);

export default ChatView;