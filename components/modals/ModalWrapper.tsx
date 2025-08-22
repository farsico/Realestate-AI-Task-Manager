
import React from 'react';

interface ModalWrapperProps {
    children: React.ReactNode;
    title: string;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({ children, title }) => {
    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-20">
            <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-lg">
                <h3 className="text-xl font-bold mb-4">{title}</h3>
                {children}
            </div>
        </div>
    );
};

export default ModalWrapper;
