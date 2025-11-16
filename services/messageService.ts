import { SavedMessage } from '../types';

const STORAGE_KEY = 'aiReferralAssistantMessages';

export function getSavedMessages(): SavedMessage[] {
    try {
        const savedMessages = localStorage.getItem(STORAGE_KEY);
        if (savedMessages) {
            const messages = JSON.parse(savedMessages) as SavedMessage[];
            // Sort by most recent first
            return messages.sort((a, b) => b.timestamp - a.timestamp);
        }
        return [];
    } catch (error) {
        console.error("Error retrieving messages from localStorage:", error);
        return [];
    }
}

export function saveMessage(message: string, jobUrl: string): void {
    try {
        const messages = getSavedMessages();
        const newMessage: SavedMessage = {
            id: crypto.randomUUID(),
            jobUrl,
            message,
            timestamp: Date.now(),
        };
        messages.push(newMessage);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (error) {
        console.error("Error saving message to localStorage:", error);
        throw new Error("Could not save the message.");
    }
}

export function deleteMessage(id: string): void {
    try {
        let messages = getSavedMessages();
        messages = messages.filter(msg => msg.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (error) {
        console.error("Error deleting message from localStorage:", error);
        throw new Error("Could not delete the message.");
    }
}
