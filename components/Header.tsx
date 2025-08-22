import React from 'react';
import { View, User } from '../types';

interface HeaderProps {
    currentView: View;
    setCurrentView: (view: View) => void;
    agencyName?: string;
    user: User | null;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, agencyName, user, onLogout }) => {
    const navItems = [
        { view: View.Chat, label: 'اعلام وظیفه' },
        { view: View.Tasks, label: 'لیست وظایف' },
    ];
    if (user?.role === 'admin') {
        navItems.push({ view: View.Settings, label: 'تنظیمات' });
    }
    
    return (
        <header className="bg-gray-800 text-white p-4 shadow-md z-10">
            <div className="flex justify-between items-center max-w-7xl mx-auto flex-wrap">
                 <div className="flex items-center space-x-4 rtl:space-x-reverse">
                    <div className="text-right">
                        <h1 className="text-lg sm:text-xl font-bold">{agencyName || 'مدیریت وظایف املاک'}</h1>
                    </div>
                 </div>

                <nav className="flex-grow flex justify-center order-3 sm:order-2 w-full sm:w-auto mt-4 sm:mt-0">
                    <div className="flex justify-center space-x-2 rtl:space-x-reverse">
                       {navItems.map(item => (
                           <button 
                               key={item.view}
                               onClick={() => setCurrentView(item.view)} 
                               className={`px-3 py-2 rounded-lg text-sm transition-colors duration-200 ${currentView === item.view ? 'bg-blue-600' : 'hover:bg-gray-700'}`}
                           >
                               {item.label}
                           </button>
                       ))}
                    </div>
                </nav>

                 <div className="flex items-center space-x-2 rtl:space-x-reverse order-2 sm:order-3">
                    {user && <span className="text-sm text-gray-300 hidden sm:block">خوش آمدید، {user.name}</span>}
                     <button onClick={onLogout} className="px-3 py-2 text-sm text-gray-300 hover:bg-red-600 hover:text-white rounded-lg transition-colors">
                         خروج
                     </button>
                 </div>
            </div>
        </header>
    );
};

export default Header;
