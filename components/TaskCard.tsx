import React, { useState } from 'react';
import { Task, User } from '../types';

interface TaskCardProps {
    task: Task;
    users: User[];
    onEdit: () => void;
    onDelete: () => void;
    onToggleStatus: () => void;
    onLogAction: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, users, onEdit, onDelete, onToggleStatus, onLogAction }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const displayedLogs = isExpanded ? task.actionLogs : (task.actionLogs || []).slice(-2);
    const assigneeName = users.find(m => m.id === task.assignedTo)?.name || '---';

    return (
        <div className="bg-white p-4 rounded-xl shadow-md flex flex-col transition-all duration-200 hover:shadow-lg">
            <div className="flex-1">
                <div className="flex items-center space-x-2 rtl:space-x-reverse mb-1">
                    <span className={`h-4 w-4 rounded-full flex-shrink-0 ${task.isCompleted ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                    <p className="font-bold text-gray-800 text-lg truncate">فایل: {task.name || 'نامشخص'}</p>
                </div>
                <InfoRow label="قصد" value={task.intent} />
                <InfoRow label="نوع" value={task.propertyType} />
                <InfoRow label="قیمت" value={task.price} />
                <InfoRow label="مکان" value={task.location} />
                <InfoRow label="مشخصات" value={task.specs} isTruncated={true} />
                <InfoRow label="توضیحات" value={task.notes} isTruncated={true} />
                
                {task.actionLogs && task.actionLogs.length > 0 && (
                    <div className="mt-2 text-sm text-gray-500 border-t pt-2">
                        <p className="font-medium mb-1">آخرین اقدامات:</p>
                        <ul className="list-disc list-inside space-y-1">
                            {displayedLogs.map((log, index) => (
                                <li key={index} className="truncate">
                                    {new Date(log.timestamp).toLocaleDateString('fa-IR')}: {log.text}
                                </li>
                            ))}
                        </ul>
                        {task.actionLogs.length > 2 && (
                            <button
                                onClick={() => setIsExpanded(prev => !prev)}
                                className="mt-2 text-blue-500 hover:underline text-xs"
                            >
                                {isExpanded ? 'نمایش کمتر' : `نمایش ${task.actionLogs.length - 2} مورد دیگر`}
                            </button>
                        )}
                    </div>
                )}
            </div>
            <div className="flex justify-between items-center mt-2 pt-2 border-t">
                <p className="text-xs text-gray-500 truncate">{assigneeName}</p>
                <div className="flex space-x-1 rtl:space-x-reverse self-end">
                    {task.phone && <IconButton href={`tel:${task.phone}`} title="تماس" icon="phone" color="bg-blue-500" />}
                    <IconButton onClick={onLogAction} title="ثبت اقدام" icon="log" color="bg-purple-500" />
                    <IconButton onClick={onToggleStatus} title={task.isCompleted ? "لغو انجام" : "انجام شد"} icon="check" color={task.isCompleted ? 'bg-gray-500' : 'bg-green-500'} />
                    <IconButton onClick={onEdit} title="ویرایش" icon="edit" color="bg-yellow-500" />
                    <IconButton onClick={onDelete} title="حذف" icon="delete" color="bg-red-500" />
                </div>
            </div>
        </div>
    );
};

// Helper component for consistent info rows
const InfoRow: React.FC<{label: string, value: string, isTruncated?: boolean}> = ({ label, value, isTruncated }) => (
    <p className={`text-sm text-gray-600 ${isTruncated ? 'truncate' : ''}`}>
        <span className="font-medium">{label}:</span> {value || '---'}
    </p>
);

// Helper component for action buttons
const IconButton: React.FC<{title: string, color: string, icon: 'phone' | 'log' | 'check' | 'edit' | 'delete', onClick?: () => void, href?: string}> = ({title, color, icon, onClick, href}) => {
    const icons = {
        phone: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>,
        log: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 4a1 1 0 10-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4z" /></svg>,
        check: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>,
        edit: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>,
        delete: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
    };

    const commonProps = {
        className: `p-2 rounded-lg text-white transition-opacity hover:opacity-80`,
        title: title,
    };
    
    if (href) {
        return <a href={href} {...commonProps} className={`${commonProps.className} ${color}`}>{icons[icon]}</a>;
    }

    return <button onClick={onClick} {...commonProps} className={`${commonProps.className} ${color}`}>{icons[icon]}</button>;
};

export default TaskCard;
