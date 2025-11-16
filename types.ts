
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

export interface AppState {
    currentStep: Step;
    jobUrl: string;
    jobDescription: string;
    linkedinUrl: string;
    extractedDetails: JobDetails | null;
    userProfile: string;
    generatedMessage: string;
    isLoading: boolean;
    error: string | null;
}
