import React, { useState } from 'react';

interface MessageResultProps {
    message: string;
    onReset: () => void;
}

const MessageResult: React.FC<MessageResultProps> = ({ message, onReset }) => {
    const [isCopied, setIsCopied] = useState(false);
    const [editableMessage, setEditableMessage] = useState(message);

    const handleCopy = () => {
        navigator.clipboard.writeText(editableMessage);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <div className="space-y-6">
            <div className="p-4 bg-green-50 border-l-4 border-green-400 text-green-800 rounded-r-lg">
                <p className="font-semibold">Success! Here's your personalized referral request.</p>
                <p className="text-sm">You can edit the message below before copying it.</p>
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
                <button
                    onClick={handleCopy}
                    className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    {isCopied ? (
                        <>
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                           Copied!
                        </>
                    ) : (
                        <>
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                           Copy Message
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default MessageResult;