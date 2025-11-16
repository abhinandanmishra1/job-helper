
import { UserProfile } from '../types';

const DB_NAME = 'ReferralAssistantDB';
const DB_VERSION = 1;
const STORE_NAME = 'userProfile';
const PROFILE_KEY = 'currentUser';

let db: IDBDatabase;

function initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (db) {
            return resolve(db);
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = (event) => {
            console.error('IndexedDB error:', request.error);
            reject('Error opening database.');
        };

        request.onsuccess = (event) => {
            db = request.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
    });
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(profile, PROFILE_KEY);

        request.onsuccess = () => {
            resolve();
        };

        request.onerror = () => {
            console.error('Error saving user profile:', request.error);
            reject('Could not save profile.');
        };
    });
}

export async function getUserProfile(): Promise<UserProfile | null> {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(PROFILE_KEY);

        request.onsuccess = () => {
            resolve(request.result || null);
        };

        request.onerror = () => {
            console.error('Error getting user profile:', request.error);
            reject('Could not retrieve profile.');
        };
    });
}
