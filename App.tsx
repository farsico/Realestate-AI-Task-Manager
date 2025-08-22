import React, { useState, useEffect } from 'react';
import { Task, User, Settings, ParsedData, AlertMessage, View } from './types';
import * as db from './services/dbService';
import Wizard from './components/auth/Wizard';
import Login from './components/auth/Login';

import Header from './components/Header';
import Footer from './components/Footer';
import ChatView from './components/ChatView';
import TasksView from './components/TasksView';
import SettingsView from './components/SettingsView';
import Alert from './components/Alert';

const App: React.FC = () => {
    const [isConfigured, setIsConfigured] = useState(db.isAppConfigured());
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    const [currentView, setCurrentView] = useState<View>(View.Chat);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [settings, setSettings] = useState<Settings | null>(db.getSettings());
    const [alertMessage, setAlertMessage] = useState<AlertMessage | null>(null);

    useEffect(() => {
        if (isAuthenticated) {
            setTasks(db.getTasks());
            setUsers(db.getUsers());
            setSettings(db.getSettings());
        }
    }, [isAuthenticated]);

    const handleWizardComplete = (newSettings: Settings, newUsers: User[]) => {
        db.initializeDatabase(newSettings, newUsers);
        setSettings(newSettings);
        setUsers(newUsers);
        setIsConfigured(true);
    };

    const handleLogin = (username: string, password: string): boolean => {
        const user = db.authenticateUser(username, password);
        if (user) {
            setCurrentUser(user);
            setIsAuthenticated(true);
            return true;
        }
        return false;
    };
    
    const handleLogout = () => {
        setIsAuthenticated(false);
        setCurrentUser(null);
    };

    const showAlert = (text: string, type: 'success' | 'error' = 'success') => {
        setAlertMessage({ text, type });
        setTimeout(() => setAlertMessage(null), 5000);
    };
    
    // --- Data Handlers ---
    
    const handleCreateTask = (taskData: ParsedData, assignedTo: string | null) => {
        const newTask: Task = {
            id: new Date().getTime().toString(),
            ...taskData,
            createdAt: new Date().toISOString(),
            isCompleted: false,
            assignedTo: assignedTo,
            actionLogs: []
        };
        const updatedTasks = [newTask, ...tasks].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTasks(updatedTasks);
        db.saveTasks(updatedTasks);
        showAlert('وظیفه جدید با موفقیت ثبت شد!', 'success');
    };

    const handleUpdateTask = (updatedTask: Task) => {
        const updatedTasks = tasks.map(task => task.id === updatedTask.id ? updatedTask : task);
        setTasks(updatedTasks);
        db.saveTasks(updatedTasks);
        showAlert('وظیفه با موفقیت به‌روزرسانی شد.', 'success');
    };

    const handleDeleteTask = (taskId: string) => {
        const updatedTasks = tasks.filter(task => task.id !== taskId);
        setTasks(updatedTasks);
        db.saveTasks(updatedTasks);
        showAlert('وظیفه با موفقیت حذف شد.', 'success');
    };
    
    const handleLogAction = (taskId: string, newActionText: string) => {
        const updatedTasks = tasks.map(task => {
            if (task.id === taskId) {
                const newLog = { text: newActionText, timestamp: new Date().toISOString() };
                return { ...task, actionLogs: [...(task.actionLogs || []), newLog] };
            }
            return task;
        });
        setTasks(updatedTasks);
        db.saveTasks(updatedTasks);
        showAlert('اقدام با موفقیت ثبت شد.', 'success');
    };

    const handleSaveSettings = (newSettings: Settings) => {
        setSettings(newSettings);
        db.saveSettings(newSettings);
        showAlert('تنظیمات با موفقیت ذخیره شد!', 'success');
    };
    
    const handleAddUser = (user: Omit<User, 'id' | 'password'> & {password: string}) => {
        const newUser: User = { ...user, id: new Date().getTime().toString() };
        const updatedUsers = [...users, newUser];
        setUsers(updatedUsers);
        db.saveUsers(updatedUsers);
        showAlert('کاربر جدید با موفقیت اضافه شد.', 'success');
    };

    const handleDeleteUser = (userId: string, reassignToId: string | null) => {
        if (reassignToId) {
            const updatedTasks = tasks.map(task => task.assignedTo === userId ? { ...task, assignedTo: reassignToId } : task);
            setTasks(updatedTasks);
            db.saveTasks(updatedTasks);
        }
        const updatedUsers = users.filter(user => user.id !== userId);
        setUsers(updatedUsers);
        db.saveUsers(updatedUsers);
        showAlert('کاربر حذف شد و وظایف (در صورت وجود) مجدداً ارجاع داده شد.', 'success');
    };

    const renderContent = () => {
        if (!settings || !currentUser) return null; // Should not happen if authenticated
        switch (currentView) {
            case View.Chat:
                return <ChatView users={users} onCreateTask={handleCreateTask} showAlert={showAlert} settings={settings} />;
            case View.Tasks:
                return <TasksView tasks={tasks} users={users} onUpdateTask={handleUpdateTask} onDeleteTask={handleDeleteTask} onLogAction={handleLogAction} />;
            case View.Settings:
                 if (currentUser.role !== 'admin') {
                     return <div className="p-8 text-center text-red-500">شما دسترسی به این بخش را ندارید.</div>
                 }
                return <SettingsView 
                  settings={settings}
                  onSave={handleSaveSettings}
                  users={users}
                  onAddUser={handleAddUser}
                  onDeleteUser={handleDeleteUser}
                  tasks={tasks}
                  showAlert={showAlert}
                />;
            default:
                return null;
        }
    };
    
    if (!isConfigured) {
        return <Wizard onComplete={handleWizardComplete} />;
    }
    
    if (!isAuthenticated) {
        return <Login onLogin={handleLogin} agencyName={settings?.agencyName || 'آژانس املاک'} />;
    }

    return (
        <div className="font-sans bg-gray-50 text-right min-h-screen flex flex-col" dir="rtl">
            <Header 
                currentView={currentView} 
                setCurrentView={setCurrentView} 
                agencyName={settings?.agencyName}
                user={currentUser}
                onLogout={handleLogout}
            />
            <main className="flex-1 flex flex-col overflow-hidden relative">
                 {alertMessage && <Alert message={alertMessage.text} type={alertMessage.type} onClose={() => setAlertMessage(null)} />}
                {renderContent()}
            </main>
            <Footer />
        </div>
    );
};

export default App;
