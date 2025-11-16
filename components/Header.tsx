
import React from 'react';

interface HeaderProps {
    onShowSavedMessages: () => void;
}

const Header: React.FC<HeaderProps> = ({ onShowSavedMessages }) => {
    return (
        <header className="bg-white shadow-md">
            <div className="container mx-auto max-w-4xl px-4 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                    <svg
                        className="w-8 h-8 text-blue-600"
                        xmlns="http://www.w.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 11c0 3.517-1.009 6.789-2.756 9.348a.75.75 0 001.383.575c.421-.762.72-1.57.873-2.423a4.5 4.5 0 00-2.3-5.592M12 11V3.75m0 7.25A4.5 4.5 0 0016.5 6.5m-4.5 4.5a4.5 4.5 0 01-4.5-4.5M12 3.75a4.5 4.5 0 014.5 2.75M8.25 6.5a4.5 4.5 0 00-4.5 4.5m0 0a4.5 4.5 0 004.5 4.5M3.75 11h-.5a.75.75 0 000 1.5h.5m1.5 4.5a.75.75 0 00-1.5 0v.5m0-1.5a.75.75 0 000 1.5v.5m3.75 0a.75.75 0 001.5 0v-.5m0 1.5a.75.75 0 000-1.5v-.5"
                        />
                    </svg>
                    <h1 className="text-2xl font-bold text-gray-800 tracking-tight">AI Referral Assistant</h1>
                </div>
                <button
                    onClick={onShowSavedMessages}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-3.125L5 18V4z" />
                    </svg>
                    Saved Messages
                </button>
            </div>
        </header>
    );
};

export default Header;
