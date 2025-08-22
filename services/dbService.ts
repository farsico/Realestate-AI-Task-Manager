import { Settings, Task, User } from '../types';

const DB_PREFIX = 'realEstateApp_';
const CONFIG_KEY = `${DB_PREFIX}settings`;
const USERS_KEY = `${DB_PREFIX}users`;
const TASKS_KEY = `${DB_PREFIX}tasks`;

// --- Config ---
export const isAppConfigured = (): boolean => {
    // Check if settings are saved, which happens at the end of the wizard.
    return localStorage.getItem(CONFIG_KEY) !== null;
};

export const getSettings = (): Settings | null => {
    const data = localStorage.getItem(CONFIG_KEY);
    return data ? JSON.parse(data) : null;
};

export const saveSettings = (settings: Settings): void => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(settings));
};


// --- Users ---
export const getUsers = (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
};

export const saveUsers = (users: User[]): void => {
    // In a real app, never save plain text passwords to client-side storage
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// --- Tasks ---
export const getTasks = (): Task[] => {
    const data = localStorage.getItem(TASKS_KEY);
    return data ? JSON.parse(data) : [];
};

export const saveTasks = (tasks: Task[]): void => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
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
        // Return user object without the password for security
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword as User;
    }
    return null;
}
