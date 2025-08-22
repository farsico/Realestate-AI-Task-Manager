
import React from 'react';
import ModalWrapper from './ModalWrapper';

interface ConfirmModalProps {
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmButtonText?: string;
    confirmButtonClass?: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ title, message, onConfirm, onCancel, confirmButtonText = 'Confirm', confirmButtonClass = 'bg-red-600' }) => {
    return (
        <ModalWrapper title={title}>
            <p className="mb-4">{message}</p>
            <div className="mt-6 flex justify-end space-x-2 rtl:space-x-reverse">
                <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">لغو</button>
                <button onClick={onConfirm} className={`px-4 py-2 text-white rounded-lg hover:opacity-90 ${confirmButtonClass}`}>
                    {confirmButtonText}
                </button>
            </div>
        </ModalWrapper>
    );
};

export default ConfirmModal;
