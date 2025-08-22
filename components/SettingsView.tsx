import React, { useState } from 'react';
import { Settings, User, Task, AiProviderType } from '../types';
import ReassignMemberModal from './modals/ReassignMemberModal';

interface SettingsViewProps {
    settings: Settings;
    onSave: (settings: Settings) => void;
    users: User[];
    onAddUser: (user: Omit<User, 'id' | 'password'> & {password: string}) => void;
    onDeleteUser: (userId: string, reassignToId: string | null) => void;
    tasks: Task[];
    showAlert: (message: string, type: 'success' | 'error') => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSave, users, onAddUser, onDeleteUser, tasks, showAlert }) => {
    const [localSettings, setLocalSettings] = useState<Settings>(settings);
    const [newUser, setNewUser] = useState({ name: '', username: '', password: '', role: 'member' as 'admin' | 'member' });
    const [userToDelete, setUserToDelete] = useState<User | null>(null);

    const handleSave = () => {
        onSave(localSettings);
    };

    const handleAddUser = () => {
        if (newUser.name.trim() && newUser.username.trim() && newUser.password.trim()) {
            if (users.some(u => u.username.toLowerCase() === newUser.username.trim().toLowerCase())) {
                showAlert('این نام کاربری قبلا استفاده شده است.', 'error');
                return;
            }
            onAddUser(newUser);
            setNewUser({ name: '', username: '', password: '', role: 'member' });
        } else {
             showAlert('لطفا تمام فیلدهای کاربر جدید را پر کنید.', 'error');
        }
    };

    const handleDeleteRequest = (user: User) => {
        if (users.filter(u => u.role === 'admin').length <= 1 && user.role === 'admin') {
            showAlert('امکان حذف آخرین مدیر وجود ندارد.', 'error');
            return;
        }
        const tasksAssigned = tasks.some(task => task.assignedTo === user.id);
        const availableUsers = users.filter(u => u.id !== user.id);
        if (tasksAssigned && availableUsers.length === 0) {
            showAlert('برای ارجاع مجدد وظایف، حداقل یک کاربر دیگر باید وجود داشته باشد.', 'error');
            return;
        }

        if (tasksAssigned) {
            setUserToDelete(user);
        } else {
            onDeleteUser(user.id, null);
        }
    };
    
    const handleReassignAndClose = (reassignToId: string | null) => {
        if(userToDelete) {
            if(reassignToId) {
                onDeleteUser(userToDelete.id, reassignToId);
            }
            setUserToDelete(null);
        }
    };
    
    const getApiKeyLabel = () => {
        switch (localSettings.aiProvider) {
            case AiProviderType.Gemini:
                return "کلید API هوش مصنوعی (Gemini):";
            case AiProviderType.OpenAI:
                return "کلید API هوش مصنوعی (OpenAI):";
            default:
                return "کلید API هوش مصنوعی:";
        }
    }


    return (
        <div className="p-4">
            <div className="bg-white p-6 rounded-xl shadow-md space-y-6 max-w-4xl mx-auto">
                <SettingsSection title="اطلاعات بنگاه">
                    <InputField label="نام بنگاه:" value={localSettings.agencyName || ''} onChange={(e) => setLocalSettings({ ...localSettings, agencyName: e.target.value })} />
                    <InputField label="نام مالک:" value={localSettings.agencyOwner || ''} onChange={(e) => setLocalSettings({ ...localSettings, agencyOwner: e.target.value })} />
                    <InputField label="شماره تماس:" type="tel" value={localSettings.contactNumber || ''} onChange={(e) => setLocalSettings({ ...localSettings, contactNumber: e.target.value })} />
                </SettingsSection>
                
                <SettingsSection title="تنظیمات API">
                     <label className="block">
                        <span className="text-gray-700">ارائه‌دهنده هوش مصنوعی (AI Provider):</span>
                        <select 
                            value={localSettings.aiProvider} 
                            onChange={e => setLocalSettings({...localSettings, aiProvider: e.target.value as AiProviderType})} 
                            className="mt-1 block w-full rounded-lg border border-gray-300 p-2"
                        >
                            <option value={AiProviderType.Gemini}>Google Gemini</option>
                            <option value={AiProviderType.OpenAI}>OpenAI (GPT)</option>
                        </select>
                    </label>
                    <InputField label={getApiKeyLabel()} placeholder="کلید API خود را اینجا وارد کنید" value={localSettings.aiApiKey || ''} onChange={(e) => setLocalSettings({ ...localSettings, aiApiKey: e.target.value })} />
                    <hr/>
                    <InputField label="آدرس API گفتار به متن:" placeholder="https://partai.gw.isahab.ir/speechRecognition/v1/file" value={localSettings.speechApiUrl || ''} onChange={(e) => setLocalSettings({ ...localSettings, speechApiUrl: e.target.value })} />
                    <InputField label="توکن (Token) گفتار به متن:" placeholder="توکن دریافتی از سرویس‌دهنده" value={localSettings.speechApiToken || ''} onChange={(e) => setLocalSettings({ ...localSettings, speechApiToken: e.target.value })} />
                </SettingsSection>

                <SettingsSection title="همگام‌سازی با پایگاه داده خارجی (اختیاری)">
                     <p className="text-sm text-gray-500">
                        برای پشتیبان‌گیری، می‌توانید اطلاعات را به API اختصاصی خود ارسال کنید. برنامه پس از هر تغییر، داده‌ها را به این آدرس POST می‌کند.
                     </p>
                    <InputField label="آدرس API پایگاه داده:" placeholder="https://your-backend.com/api/save" value={localSettings.externalDbApiUrl || ''} onChange={(e) => setLocalSettings({ ...localSettings, externalDbApiUrl: e.target.value })} />
                    <InputField label="کلید API پایگاه داده (اختیاری):" placeholder="برای احراز هویت در هدر 'Authorization: Bearer'" value={localSettings.externalDbApiKey || ''} onChange={(e) => setLocalSettings({ ...localSettings, externalDbApiKey: e.target.value })} />
                </SettingsSection>

                <SettingsSection title="مدیریت کاربران">
                    <div className="p-4 border rounded-lg">
                        <p className="font-bold mb-2">افزودن کاربر جدید</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <InputField label="نام کامل" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
                             <InputField label="نام کاربری" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
                             <InputField label="رمز عبور" type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
                             <label className="block"><span className="text-gray-700">نقش</span>
                                <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as 'admin'|'member'})} className="mt-1 block w-full rounded-lg border border-gray-300 p-2">
                                    <option value="member">همکار</option>
                                    <option value="admin">مدیر</option>
                                </select>
                            </label>
                        </div>
                        <button onClick={handleAddUser} className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">افزودن کاربر</button>
                    </div>

                    <p className="text-sm font-medium pt-4">لیست کاربران فعلی:</p>
                    <ul className="space-y-2">
                        {users.map(user => (
                            <li key={user.id} className="flex justify-between items-center text-gray-700 p-2 border rounded-lg">
                                <div>
                                    <span className="font-bold">{user.name}</span>
                                    <span className="text-sm text-gray-500 mr-2">({user.username}) - {user.role === 'admin' ? 'مدیر' : 'همکار'}</span>
                                </div>
                                <button onClick={() => handleDeleteRequest(user)} className="text-red-500 hover:text-red-700">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                </button>
                            </li>
                        ))}
                    </ul>
                </SettingsSection>
                
                 <button onClick={handleSave} className="bg-blue-600 text-white p-3 rounded-lg w-full mt-6 hover:bg-blue-700 font-bold">ذخیره تنظیمات</button>
            </div>
            
            {userToDelete && (
                <ReassignMemberModal 
                    memberToDelete={userToDelete}
                    teamMembers={users}
                    onClose={handleReassignAndClose}
                />
            )}
        </div>
    );
};

const SettingsSection: React.FC<{title: string; children: React.ReactNode}> = ({ title, children }) => (
    <div>
        <h3 className="text-xl font-semibold mb-2 text-gray-800 border-b pb-2">{title}</h3>
        <div className="space-y-4 pt-2">{children}</div>
    </div>
);

const InputField: React.FC<{label: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, placeholder?: string}> = ({label, value, onChange, type="text", placeholder}) => (
    <label className="block">
        <span className="text-gray-700">{label}</span>
        <input type={type} placeholder={placeholder} value={value} onChange={onChange} className="mt-1 block w-full rounded-lg border border-gray-300 p-2 focus:ring-blue-500 focus:border-blue-500"/>
    </label>
);

export default SettingsView;