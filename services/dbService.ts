import { Settings, Task, User } from '../types';

const DB_PREFIX = 'realEstateApp_';
const CONFIG_KEY = `${DB_PREFIX}settings`;
const USERS_KEY = `${DB_PREFIX}users`;
const TASKS_KEY = `${DB_PREFIX}tasks`;

// --- Sync to External DB ---
const syncToExternalDb = async (dataType: 'settings' | 'users' | 'tasks', data: any) => {
    const settings = getSettings();
    if (!settings?.externalDbApiUrl) {
        return; // External DB not configured
    }
    
    try {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };
        if (settings.externalDbApiKey) {
            headers['Authorization'] = `Bearer ${settings.externalDbApiKey}`;
        }

        const response = await fetch(`${settings.externalDbApiUrl}/${dataType}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            console.error(`Failed to sync ${dataType} to external DB. Status: ${response.status}`);
        } else {
             console.log(`${dataType} synced successfully to external DB.`);
        }
    } catch (error) {
        console.error(`Error syncing ${dataType} to external DB:`, error);
    }
};


// --- Config ---
export const isAppConfigured = (): boolean => {
    return localStorage.getItem(CONFIG_KEY) !== null;
};

export const getSettings = (): Settings | null => {
    const data = localStorage.getItem(CONFIG_KEY);
    return data ? JSON.parse(data) : null;
};

export const saveSettings = (settings: Settings): void => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(settings));
    syncToExternalDb('settings', settings);
};


// --- Users ---
export const getUsers = (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
};

export const saveUsers = (users: User[]): void => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    syncToExternalDb('users', users);
};

// --- Tasks ---
export const getTasks = (): Task[] => {
    const data = localStorage.getItem(TASKS_KEY);
    return data ? JSON.parse(data) : [];
};

export const saveTasks = (tasks: Task[]): void => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    syncToExternalDb('tasks', tasks);
};


// --- Initialization ---
export const initializeDatabase = (settings: Settings, users: User[]): void => {
    saveSettings(settings);
    saveUsers(users);
    saveTasks([]); // Start with empty tasks
};

// --- Authentication ---
export const authenticateUser = (username: string, password: string): User | null => {
    const users = getUsers();
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
    if (user) {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword as User;
    }
    return null;
}