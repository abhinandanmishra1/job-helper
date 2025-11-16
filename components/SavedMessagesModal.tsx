import React, { useState, useEffect, useCallback } from 'react';
import { getSavedMessages, deleteMessage } from '../services/messageService';
import { SavedMessage } from '../types';

interface SavedMessagesDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

const SavedMessagesDrawer: React.FC<SavedMessagesDrawerProps> = ({ isOpen, onClose }) => {
    const [messages, setMessages] = useState<SavedMessage[]>([]);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            setMessages(getSavedMessages());
        }
    }, [isOpen]);
    
    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            onClose();
        }
    }, [onClose]);

    useEffect(() => {
        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        } else {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, handleKeyDown]);


    const handleDelete = (id: string) => {
        deleteMessage(id);
        setMessages(prev => prev.filter(msg => msg.id !== id));
    };

    const handleCopy = (message: string, id: string) => {
        navigator.clipboard.writeText(message);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div 
            className={`fixed inset-0 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            aria-labelledby="slide-over-title" 
            role="dialog" 
            aria-modal="true"
        >
            {/* Background backdrop */}
            <div className="absolute inset-0 bg-black/60" onClick={onClose} aria-hidden="true"></div>

            {/* Sliding panel */}
            <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
                <div className={`transform transition ease-in-out duration-500 sm:duration-700 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                    <div className="flex h-full w-screen max-w-md flex-col overflow-y-scroll bg-white shadow-xl">
                        <div className="p-6">
                            <div className="flex items-start justify-between">
                                <h2 className="text-lg font-medium text-gray-900" id="slide-over-title">Saved Messages</h2>
                                <div className="ml-3 flex h-7 items-center">
                                    <button 
                                        type="button" 
                                        className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                                        onClick={onClose}
                                    >
                                        <span className="sr-only">Close panel</span>
                                        <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 p-6 space-y-4 border-t border-gray-200">
                             {messages.length > 0 ? (
                                messages.map(msg => (
                                    <div key={msg.id} className="border rounded-lg p-4 bg-gray-50">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Saved on {new Date(msg.timestamp).toLocaleDateString()}
                                                </p>
                                                <a href={msg.jobUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue-600 hover:underline break-all">
                                                    {msg.jobUrl}
                                                </a>
                                            </div>
                                            <button onClick={() => handleDelete(msg.id)} className="text-red-500 hover:text-red-700 ml-4 p-1" aria-label="Delete message">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        </div>
                                        <pre className="mt-2 text-sm text-gray-700 whitespace-pre-wrap font-sans bg-white p-3 rounded border">{msg.message}</pre>
                                        <div className="text-right mt-2">
                                            <button
                                                onClick={() => handleCopy(msg.message, msg.id)}
                                                className="text-sm font-medium text-blue-600 hover:text-blue-800"
                                            >
                                                {copiedId === msg.id ? 'Copied!' : 'Copy Text'}
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500 py-8">You have no saved messages yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SavedMessagesDrawer;
