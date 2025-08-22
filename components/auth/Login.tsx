import React, { useState } from 'react';

interface LoginProps {
    onLogin: (username: string, password: string) => boolean;
    agencyName: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, agencyName }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!onLogin(username, password)) {
            setError('نام کاربری یا رمز عبور اشتباه است.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4" dir="rtl">
            <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 space-y-6">
                 <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-800">ورود به پنل</h1>
                    <p className="text-gray-600">{agencyName}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm">{error}</div>}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">نام کاربری:</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">رمز عبور:</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-md font-bold">
                        ورود
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
