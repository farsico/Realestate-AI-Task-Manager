import React, { useEffect, useState } from 'react';

interface AlertProps {
    message: string;
    type: 'success' | 'error';
    onClose: () => void;
}

const Alert: React.FC<AlertProps> = ({ message, type, onClose }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setVisible(true);
        const timer = setTimeout(() => {
            setVisible(false);
            // Allow time for fade-out animation before calling onClose
            setTimeout(onClose, 300);
        }, 4700);
        
        return () => clearTimeout(timer);
    }, [message, type, onClose]);
    
    const baseClasses = "fixed bottom-5 left-5 p-4 rounded-lg shadow-lg text-white text-sm z-50 transition-all duration-300 transform";
    const typeClasses = type === 'success' ? 'bg-green-500' : 'bg-red-500';
    const visibilityClasses = visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10';

    return (
        <div className={`${baseClasses} ${typeClasses} ${visibilityClasses}`}>
            {message}
        </div>
    );
};

export default Alert;