import React, { useState } from 'react';

interface MessageResultProps {
    message: string;
    onReset: () => void;
    onSaveMessage: (message: string) => void;
}

const MessageResult: React.FC<MessageResultProps> = ({ message, onReset, onSaveMessage }) => {
    const [isCopied, setIsCopied] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [editableMessage, setEditableMessage] = useState(message);

    const handleCopy = () => {
        navigator.clipboard.writeText(editableMessage);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleSave = () => {
        onSaveMessage(editableMessage);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
    };


    return (
        <div className="space-y-6">
            <div className="p-4 bg-green-50 border-l-4 border-green-400 text-green-800 rounded-r-lg">
                <p className="font-semibold">Success! Here's your personalized referral request.</p>
                <p className="text-sm">You can edit the message below before copying or saving it.</p>
            </div>
            
            <div className="relative">
                <textarea
                    value={editableMessage}
                    onChange={(e) => setEditableMessage(e.target.value)}
                    rows={12}
                    className="w-full p-4 border border-gray-300 rounded-lg shadow-inner bg-gray-50 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    aria-label="Generated referral message"
                />
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4">
                <button
                    onClick={onReset}
                    className="w-full sm:w-auto px-6 py-2 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Start Over
                </button>
                <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={handleSave}
                        disabled={isSaved}
                        className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-green-500"
                    >
                       {isSaved ? 'Saved!' : 'Save Message'}
                    </button>
                    <button
                        onClick={handleCopy}
                        className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        {isCopied ? 'Copied!' : 'Copy Message'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MessageResult;
