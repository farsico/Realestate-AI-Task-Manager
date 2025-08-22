
import React, { useState } from 'react';
import ModalWrapper from './ModalWrapper';

interface AddActionModalProps {
    onClose: () => void;
    onSave: (actionText: string) => void;
}

const AddActionModal: React.FC<AddActionModalProps> = ({ onClose, onSave }) => {
    const [newActionText, setNewActionText] = useState('');

    const handleSave = () => {
        if(newActionText.trim()){
            onSave(newActionText);
        }
    };
    
    return (
        <ModalWrapper title="ثبت اقدام جدید">
            <textarea 
                value={newActionText} 
                onChange={(e) => setNewActionText(e.target.value)} 
                rows={4} 
                className="mt-1 block w-full rounded-lg border border-gray-300 p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="توضیحات اقدام انجام شده..."
            />
            <div className="mt-6 flex justify-end space-x-2 rtl:space-x-reverse">
                <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">لغو</button>
                <button onClick={handleSave} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">ثبت</button>
            </div>
        </ModalWrapper>
    );
};

export default AddActionModal;
