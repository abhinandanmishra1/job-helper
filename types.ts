export enum Step {
    Input = 1,
    Verify = 2,
    Result = 3,
}

export interface JobDetails {
    skills: string[];
    experience: string;
    education: string;
}

export interface UserProfile {
    resumeText: string;
}

export interface AppState {
    currentStep: Step;
    jobUrl: string;
    jobDescription: string;
    resumeText: string;
    extractedDetails: JobDetails | null;
    userProfile: string;
    generatedMessage: string;
    isLoading: boolean;
    error: string | null;
    manualDescriptionRequired: boolean;
    isDrawerOpen: boolean;
}

export interface SavedMessage {
    id: string;
    jobUrl: string;
    message: string;
    timestamp: number;
}