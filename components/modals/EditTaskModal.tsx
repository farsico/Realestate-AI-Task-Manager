import React, { useState, useEffect } from 'react';
import { Task, User } from '../../types';
import ModalWrapper from './ModalWrapper';

interface EditTaskModalProps {
    task: Task;
    users: User[];
    onClose: () => void;
    onSave: (task: Task) => void;
}

const EditTaskModal: React.FC<EditTaskModalProps> = ({ task, users, onClose, onSave }) => {
    const [editingTask, setEditingTask] = useState<Task>(task);

    useEffect(() => {
        setEditingTask(task);
    }, [task]);
    
    const handleChange = (key: keyof Task, value: string) => {
        setEditingTask(prev => ({ ...prev, [key]: value }));
    };

    return (
        <ModalWrapper title="ویرایش وظیفه">
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {Object.entries({ 'نام': 'name', 'شماره تماس': 'phone', 'قصد': 'intent', 'نوع ملک': 'propertyType', 'مشخصات': 'specs', 'قیمت': 'price', 'مکان': 'location', 'توضیحات': 'notes' }).map(([label, key]) => (
                    <label key={key} className="block">
                        <span className="text-gray-700">{label}:</span>
                        <input type="text" value={editingTask[key as keyof Task] as string || ''} onChange={(e) => handleChange(key as keyof Task, e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 p-2" />
                    </label>
                ))}
                <label className="block">
                    <span className="text-gray-700">ارجاع به:</span>
                    <select value={editingTask.assignedTo || ''} onChange={(e) => handleChange('assignedTo', e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 p-2">
                        <option value="">انتخاب کنید...</option>
                        {users.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}
                    </select>
                </label>
            </div>
            <div className="mt-6 flex justify-end space-x-2 rtl:space-x-reverse">
                <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">لغو</button>
                <button onClick={() => onSave(editingTask)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">ذخیره</button>
            </div>
        </ModalWrapper>
    );
};

export default EditTaskModal;
