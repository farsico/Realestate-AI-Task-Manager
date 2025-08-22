export interface ActionLog {
    text: string;
    timestamp: string;
}

export interface Task {
    id: string;
    name: string;
    phone: string;
    intent: 'فروشنده' | 'خریدار' | string;
    propertyType: 'آپارتمان' | 'خانه' | 'ویلا' | 'زمین' | 'تجاری' | 'سوله' | string;
    specs: string;
    price: string;
    location: string;
    notes: string;
    assignedTo: string | null; // Corresponds to User ID
    createdAt: string;
    isCompleted: boolean;
    actionLogs: ActionLog[];
}

export type ParsedData = Omit<Task, 'id' | 'createdAt' | 'isCompleted' | 'actionLogs' | 'assignedTo'>;


export interface User {
    id: string;
    name: string; // Full name
    username: string;
    password?: string; // Should be hashed in a real app, and not sent to client after auth
    role: 'admin' | 'member';
}

export enum AiProviderType {
    Gemini = 'gemini',
    OpenAI = 'openai',
}

export interface Settings {
    agencyName: string;
    agencyOwner: string;
    contactNumber: string;
    speechApiUrl: string;
    speechApiToken: string;
    
    // AI Settings
    aiProvider: AiProviderType;
    aiApiKey: string;

    // External DB Sync Settings
    externalDbApiUrl?: string;
    externalDbApiKey?: string;
}

export interface AlertMessage {
    text: string;
    type: 'success' | 'error';
}

export enum View {
    Chat = 'chat',
    Tasks = 'tasks',
    Settings = 'settings',
}