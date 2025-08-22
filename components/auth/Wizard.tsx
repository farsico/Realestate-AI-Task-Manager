import React, { useState } from 'react';
import { Settings, User, AiProviderType } from '../../types';

interface WizardProps {
    onComplete: (settings: Settings, users: User[]) => void;
}

const TOTAL_STEPS = 6;

const Wizard: React.FC<WizardProps> = ({ onComplete }) => {
    const [step, setStep] = useState(1);
    const [settings, setSettings] = useState<Settings>({
        agencyName: '',
        agencyOwner: '',
        contactNumber: '',
        speechApiUrl: 'https://partai.gw.isahab.ir/speechRecognition/v1/file',
        speechApiToken: '',
        aiProvider: AiProviderType.Gemini,
        aiApiKey: '',
        externalDbApiUrl: '',
        externalDbApiKey: ''
    });
    const [admin, setAdmin] = useState({ name: '', username: '', password: '' });
    const [team, setTeam] = useState<{name: string}[]>([]);
    const [newMemberName, setNewMemberName] = useState('');
    const [error, setError] = useState('');

    const handleNext = () => {
        setError('');
        // Validation for each step
        if (step === 1 && (!settings.agencyName || !settings.agencyOwner || !settings.contactNumber)) {
            setError('لطفا تمام فیلدهای اطلاعات بنگاه را پر کنید.');
            return;
        }
        if (step === 2 && (!settings.aiApiKey)) {
            setError('لطفا کلید API هوش مصنوعی را وارد کنید.');
            return;
        }
        if (step === 4 && (!admin.name || !admin.username || !admin.password)) {
            setError('لطفا تمام فیلدهای مدیر اصلی را پر کنید.');
            return;
        }
        setStep(prev => prev + 1);
    };

    const handleBack = () => {
        setError('');
        setStep(prev => prev - 1);
    }
    
    const handleAddMember = () => {
        if(newMemberName.trim()){
            setTeam([...team, {name: newMemberName.trim()}]);
            setNewMemberName('');
        }
    };
    
    const handleRemoveMember = (index: number) => {
        setTeam(team.filter((_, i) => i !== index));
    };

    const handleFinish = () => {
        const adminUser: User = {
            id: 'user_1',
            ...admin,
            role: 'admin'
        };
        
        const teamUsers: User[] = team.map((member, index) => ({
            id: `user_${index + 2}`,
            name: member.name,
            username: member.name.toLowerCase().replace(/\s/g, ''), // simple username generation
            password: 'changeme', // default password, user should change it
            role: 'member'
        }));
        
        const allUsers = [adminUser, ...teamUsers];
        onComplete(settings, allUsers);
    };

    const getApiKeyLabel = () => {
        switch (settings.aiProvider) {
            case AiProviderType.Gemini:
                return "کلید API هوش مصنوعی (Gemini)";
            case AiProviderType.OpenAI:
                return "کلید API هوش مصنوعی (OpenAI)";
            default:
                return "کلید API هوش مصنوعی";
        }
    }

    const renderStep = () => {
        switch (step) {
            case 1: // Agency Info
                return (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">۱. اطلاعات بنگاه</h2>
                        <InputField label="نام بنگاه" value={settings.agencyName} onChange={e => setSettings({...settings, agencyName: e.target.value})} />
                        <InputField label="نام مالک" value={settings.agencyOwner} onChange={e => setSettings({...settings, agencyOwner: e.target.value})} />
                        <InputField label="شماره تماس" type="tel" value={settings.contactNumber} onChange={e => setSettings({...settings, contactNumber: e.target.value})} />
                    </div>
                );
            case 2: // AI & Speech API Keys
                return (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">۲. تنظیمات API</h2>
                         <label className="block mb-4">
                            <span className="text-gray-700">ارائه‌دهنده هوش مصنوعی (AI Provider)</span>
                            <select 
                                value={settings.aiProvider} 
                                onChange={e => setSettings({...settings, aiProvider: e.target.value as AiProviderType})} 
                                className="mt-1 block w-full rounded-lg border border-gray-300 p-2"
                            >
                                <option value={AiProviderType.Gemini}>Google Gemini</option>
                                <option value={AiProviderType.OpenAI}>OpenAI (GPT)</option>
                            </select>
                        </label>
                        <InputField label={getApiKeyLabel()} value={settings.aiApiKey} onChange={e => setSettings({...settings, aiApiKey: e.target.value})} />
                        <hr className="my-4"/>
                        <InputField label="آدرس API گفتار به متن (اختیاری)" value={settings.speechApiUrl} onChange={e => setSettings({...settings, speechApiUrl: e.target.value})} />
                        <InputField label="توکن API گفتار به متن (اختیاری)" value={settings.speechApiToken} onChange={e => setSettings({...settings, speechApiToken: e.target.value})} />
                    </div>
                );
            case 3: // External Database
                return (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">۳. پایگاه داده خارجی (اختیاری)</h2>
                        <p className="text-sm text-gray-600 mb-4">
                            برای داشتن نسخه پشتیبان، می‌توانید یک آدرس API برای ارسال اطلاعات وارد کنید. این برنامه نمی‌تواند مستقیم به دیتابیس وصل شود. شما باید یک API بسازید که اطلاعات را دریافت و ذخیره کند.
                        </p>
                        <InputField label="آدرس API پایگاه داده" placeholder="https://your-backend.com/api/save" value={settings.externalDbApiUrl || ''} onChange={e => setSettings({...settings, externalDbApiUrl: e.target.value})} />
                        <InputField label="کلید API پایگاه داده (اختیاری)" placeholder="برای احراز هویت" value={settings.externalDbApiKey || ''} onChange={e => setSettings({...settings, externalDbApiKey: e.target.value})} />
                    </div>
                );
            case 4: // Admin User
                return (
                     <div>
                        <h2 className="text-2xl font-bold mb-4">۴. ایجاد کاربر مدیر</h2>
                        <p className="text-sm text-gray-600 mb-4">این کاربر برای ورود به پنل تنظیمات استفاده خواهد شد.</p>
                        <InputField label="نام کامل مدیر" value={admin.name} onChange={e => setAdmin({...admin, name: e.target.value})} />
                        <InputField label="نام کاربری" value={admin.username} onChange={e => setAdmin({...admin, username: e.target.value})} />
                        <InputField label="رمز عبور" type="password" value={admin.password} onChange={e => setAdmin({...admin, password: e.target.value})} />
                    </div>
                );
            case 5: // Team Members
                return (
                    <div>
                         <h2 className="text-2xl font-bold mb-4">۵. افزودن همکاران (اختیاری)</h2>
                        <p className="text-sm text-gray-600 mb-4">برای همکاران یک نام کاربری ساده و رمز عبور پیش‌فرض `changeme` ساخته خواهد شد.</p>
                        <div className="flex">
                            <InputField label="" value={newMemberName} onChange={e => setNewMemberName(e.target.value)} placeholder="نام همکار" />
                            <button onClick={handleAddMember} className="mr-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 self-end mb-4">افزودن</button>
                        </div>
                        <ul className="list-disc list-inside mt-2">
                           {team.map((member, index) => (
                               <li key={index} className="flex justify-between items-center">
                                   {member.name}
                                   <button onClick={() => handleRemoveMember(index)} className="text-red-500 text-sm">حذف</button>
                               </li>
                           ))}
                        </ul>
                    </div>
                );
            case 6: // Summary & Finish
                return (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">۶. تایید و پایان</h2>
                        <p className="mb-4">لطفا اطلاعات زیر را بررسی کرده و در صورت صحت، دکمه "پایان نصب" را بزنید.</p>
                        <p><strong>نام بنگاه:</strong> {settings.agencyName}</p>
                        <p><strong>ارائه‌دهنده AI:</strong> {settings.aiProvider}</p>
                        <p><strong>نام کاربری مدیر:</strong> {admin.username}</p>
                        <p><strong>تعداد همکاران:</strong> {team.length}</p>
                    </div>
                );
            default: return null;
        }
    }
    
    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4" dir="rtl">
            <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-8 space-y-6">
                <h1 className="text-center text-3xl font-bold text-gray-800">راه‌اندازی اولیه نرم‌افزار</h1>
                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">{error}</div>}
                
                <div className="my-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-2 bg-blue-600 rounded-full transition-all duration-300" style={{width: `${(step / TOTAL_STEPS) * 100}%`}}></div>
                </div>

                <div className="min-h-[250px]">
                    {renderStep()}
                </div>

                <div className="flex justify-between mt-8">
                    <div>
                         {step > 1 && <button onClick={handleBack} className="px-6 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400">قبلی</button>}
                    </div>
                    <div>
                        {step < TOTAL_STEPS && <button onClick={handleNext} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">بعدی</button>}
                        {step === TOTAL_STEPS && <button onClick={handleFinish} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">پایان نصب</button>}
                    </div>
                </div>
            </div>
        </div>
    );
};


const InputField: React.FC<{label?: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, placeholder?: string}> = ({label, value, onChange, type="text", placeholder}) => (
    <label className="block mb-4">
        {label && <span className="text-gray-700">{label}</span>}
        <input type={type} placeholder={placeholder} value={value} onChange={onChange} className="mt-1 block w-full rounded-lg border border-gray-300 p-2 focus:ring-blue-500 focus:border-blue-500"/>
    </label>
);


export default Wizard;