
import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-800 text-white text-center p-4">
            <a href="https://iosite.ir" target="_blank" rel="noopener noreferrer" className="hover:underline text-sm">
                © {new Date().getFullYear()} سینا احمدی - iosite.ir
            </a>
        </footer>
    );
};

export default Footer;
