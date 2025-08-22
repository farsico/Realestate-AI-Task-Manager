import React, { useState, useMemo } from 'react';
import { Task, User } from '../types';
import TaskCard from './TaskCard';
import EditTaskModal from './modals/EditTaskModal';
import AddActionModal from './modals/AddActionModal';
import ConfirmModal from './modals/ConfirmModal';

interface TasksViewProps {
    tasks: Task[];
    users: User[];
    onUpdateTask: (task: Task) => void;
    onDeleteTask: (taskId: string) => void;
    onLogAction: (taskId: string, newActionText: string) => void;
}

const TasksView: React.FC<TasksViewProps> = ({ tasks, users, onUpdateTask, onDeleteTask, onLogAction }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterIntent, setFilterIntent] = useState('all');
    const [filterPropertyType, setFilterPropertyType] = useState('all');
    const [filterAssignee, setFilterAssignee] = useState('all');
    const [filterStatus, setFilterStatus] = useState('current');

    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [taskForAction, setTaskForAction] = useState<Task | null>(null);
    const [taskToConfirmStatus, setTaskToConfirmStatus] = useState<Task | null>(null);
    const [taskToConfirmDelete, setTaskToConfirmDelete] = useState<Task | null>(null);

    const filteredTasks = useMemo(() => {
        return tasks.filter(task => {
            const statusMatch = (filterStatus === 'all') || (filterStatus === 'completed' && task.isCompleted) || (filterStatus === 'current' && !task.isCompleted);
            const intentMatch = (filterIntent === 'all') || (task.intent === filterIntent);
            const propertyTypeMatch = (filterPropertyType === 'all') || (task.propertyType === filterPropertyType);
            const assigneeMatch = (filterAssignee === 'all') || (task.assignedTo === filterAssignee);
            const searchTermMatch = !searchTerm || Object.values(task).some(value => 
                typeof value === 'string' && value.toLowerCase().includes(searchTerm.toLowerCase())
            );
            return statusMatch && intentMatch && propertyTypeMatch && assigneeMatch && searchTermMatch;
        });
    }, [tasks, searchTerm, filterIntent, filterPropertyType, filterAssignee, filterStatus]);
    
    const uniquePropertyTypes = useMemo(() => {
        return [...new Set(tasks.map(task => task.propertyType).filter(Boolean))];
    }, [tasks]);
    
    const handleSaveEdit = (updatedTask: Task) => {
        onUpdateTask(updatedTask);
        setEditingTask(null);
    };

    const handleSaveAction = (newActionText: string) => {
        if(taskForAction) {
            onLogAction(taskForAction.id, newActionText);
        }
        setTaskForAction(null);
    };

    const handleConfirmStatusChange = () => {
        if(taskToConfirmStatus) {
            onUpdateTask({ ...taskToConfirmStatus, isCompleted: !taskToConfirmStatus.isCompleted });
        }
        setTaskToConfirmStatus(null);
    };

    const handleConfirmDelete = () => {
        if(taskToConfirmDelete) {
            onDeleteTask(taskToConfirmDelete.id);
        }
        setTaskToConfirmDelete(null);
    };

    return (
        <div className="flex flex-col h-full p-4">
            <div className="bg-white p-4 rounded-xl shadow-md mb-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="جستجو..."
                        className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 lg:col-span-2"
                    />
                    <select className="p-2 border border-gray-300 rounded-lg" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                        <option value="current">جاری</option>
                        <option value="completed">انجام شده</option>
                        <option value="all">همه</option>
                    </select>
                    <select className="p-2 border border-gray-300 rounded-lg" value={filterIntent} onChange={(e) => setFilterIntent(e.target.value)}>
                        <option value="all">همه قصدها</option>
                        <option value="فروشنده">فروشنده</option>
                        <option value="خریدار">خریدار</option>
                    </select>
                    <select className="p-2 border border-gray-300 rounded-lg" value={filterPropertyType} onChange={(e) => setFilterPropertyType(e.target.value)}>
                        <option value="all">همه املاک</option>
                        {uniquePropertyTypes.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                    <select className="p-2 border border-gray-300 rounded-lg sm:col-span-2 lg:col-span-1" value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)}>
                        <option value="all">همه کاربران</option>
                        {users.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}
                    </select>
                </div>
            </div>
            <div className="flex-1 overflow-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTasks.length > 0 ? (
                    filteredTasks.map(task => (
                        <TaskCard 
                            key={task.id} 
                            task={task} 
                            users={users} 
                            onEdit={() => setEditingTask(task)} 
                            onLogAction={() => setTaskForAction(task)}
                            onToggleStatus={() => setTaskToConfirmStatus(task)}
                            onDelete={() => setTaskToConfirmDelete(task)}
                        />
                    ))
                ) : (
                    <p className="text-gray-500 text-center col-span-full">هیچ وظیفه‌ای با این مشخصات پیدا نشد.</p>
                )}
            </div>

            {editingTask && (
                <EditTaskModal 
                    task={editingTask}
                    users={users}
                    onClose={() => setEditingTask(null)}
                    onSave={handleSaveEdit}
                />
            )}

            {taskForAction && (
                <AddActionModal 
                    onClose={() => setTaskForAction(null)}
                    onSave={handleSaveAction}
                />
            )}

            {taskToConfirmStatus && (
                <ConfirmModal 
                    title="تایید تغییر وضعیت"
                    message={`آیا از تغییر وضعیت وظیفه "${taskToConfirmStatus.name}" به حالت "${!taskToConfirmStatus.isCompleted ? 'انجام شده' : 'جاری'}" مطمئن هستید؟`}
                    onConfirm={handleConfirmStatusChange}
                    onCancel={() => setTaskToConfirmStatus(null)}
                    confirmButtonText="تایید"
                    confirmButtonClass="bg-green-600"
                />
            )}

            {taskToConfirmDelete && (
                <ConfirmModal
                    title="تایید حذف وظیفه"
                    message={`آیا از حذف وظیفه "${taskToConfirmDelete.name}" مطمئن هستید؟ این عمل قابل بازگشت نیست.`}
                    onConfirm={handleConfirmDelete}
                    onCancel={() => setTaskToConfirmDelete(null)}
                    confirmButtonText="تایید و حذف"
                    confirmButtonClass="bg-red-600"
                />
            )}
        </div>
    );
};

export default TasksView;
