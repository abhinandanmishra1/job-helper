import React, { useState, useCallback, useEffect } from 'react';
import { JobDetails, AppState, Step } from './types';
import { extractJobDetails, generateReferralMessage, summarizeResume, fetchJobDescriptionFromUrl, extractTextFromPdf } from './services/geminiService';
import { getUserProfile, saveUserProfile } from './services/dbService';
import { saveMessage } from './services/messageService';
import Header from './components/Header';
import StepIndicator from './components/StepIndicator';
import JobInputForm from './components/JobInputForm';
import DetailsVerification from './components/DetailsVerification';
import MessageResult from './components/MessageResult';
import ErrorDisplay from './components/ErrorDisplay';
import SavedMessagesDrawer from './components/SavedMessagesModal';

const initialState: AppState = {
    currentStep: Step.Input,
    jobUrl: '',
    jobDescription: '',
    resumeText: '',
    extractedDetails: null,
    userProfile: '',
    generatedMessage: '',
    isLoading: false,
    error: null,
    manualDescriptionRequired: false,
    isDrawerOpen: false,
};

function App() {
    const [state, setState] = useState<AppState>(initialState);
    const [isDbLoaded, setIsDbLoaded] = useState(false);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const profile = await getUserProfile();
                if (profile?.resumeText) {
                    setState(prevState => ({ ...prevState, resumeText: profile.resumeText }));
                }
            } catch (error) {
                console.error("Failed to load profile from DB:", error);
            } finally {
                setIsDbLoaded(true);
            }
        };
        loadProfile();
    }, []);

    const handleReset = useCallback(() => {
        setState(prevState => ({
            ...initialState,
            resumeText: prevState.resumeText,
            isDrawerOpen: false,
        }));
    }, []);

    const handleAnalysis = useCallback(async () => {
        setState(prev => ({ ...prev, isLoading: true, error: null, manualDescriptionRequired: false }));
        const { jobUrl, jobDescription, resumeText } = state;

        try {
            let descriptionToAnalyze = jobDescription;

            if (!descriptionToAnalyze) {
                try {
                    descriptionToAnalyze = await fetchJobDescriptionFromUrl(jobUrl);
                    setState(prev => ({ ...prev, jobDescription: descriptionToAnalyze }));
                } catch (fetchError) {
                    console.error(fetchError);
                    const errorMessage = fetchError instanceof Error ? fetchError.message : "We couldn't fetch the job description automatically.";
                    setState(prev => ({
                        ...prev,
                        isLoading: false,
                        error: `${errorMessage} Please paste it below and try again.`,
                        manualDescriptionRequired: true
                    }));
                    return;
                }
            }

            const [details, profileSummary] = await Promise.all([
                extractJobDetails(descriptionToAnalyze),
                summarizeResume(resumeText)
            ]);

            setState(prevState => ({
                ...prevState,
                isLoading: false,
                currentStep: Step.Verify,
                extractedDetails: details,
                userProfile: profileSummary || prevState.userProfile,
                manualDescriptionRequired: false,
            }));

        } catch (analysisError) {
            console.error(analysisError);
            const errorMessage = analysisError instanceof Error ? analysisError.message : 'An unknown error occurred during analysis.';
            setState(prevState => ({ ...prevState, isLoading: false, error: errorMessage }));
        }
    }, [state.jobUrl, state.jobDescription, state.resumeText]);

    const handleGeneration = useCallback(async (details: JobDetails, userProfile: string) => {
        setState(prevState => ({ ...prevState, isLoading: true, error: null, extractedDetails: details, userProfile }));
        if (!state.jobUrl || !details) return;
        try {
            const message = await generateReferralMessage(state.jobUrl, details, userProfile);
            setState(prevState => ({
                ...prevState,
                isLoading: false,
                currentStep: Step.Result,
                generatedMessage: message,
            }));
        } catch (e) {
            console.error(e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during message generation.';
            setState(prevState => ({ ...prevState, isLoading: false, error: errorMessage }));
        }
    }, [state.jobUrl]);

    const handleBackToInput = useCallback(() => {
        setState(prevState => ({
            ...prevState,
            currentStep: Step.Input,
            extractedDetails: null,
        }))
    }, []);

    const handleSaveProfile = useCallback(async () => {
        try {
            await saveUserProfile({ resumeText: state.resumeText });
        } catch (error) {
            console.error("Failed to save profile:", error);
            setState(prevState => ({ ...prevState, error: 'Could not save your profile. Please try again.' }));
        }
    }, [state.resumeText]);

    const handleParsePdf = useCallback(async (file: File) => {
        setState(prevState => ({ ...prevState, isLoading: true, error: null }));
        try {
            const text = await extractTextFromPdf(file);
            setState(prevState => ({ ...prevState, resumeText: text, isLoading: false }));
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while parsing the PDF.';
            setState(prevState => ({ ...prevState, isLoading: false, error: errorMessage }));
        }
    }, []);

    const handleSaveMessage = useCallback((message: string) => {
        try {
            saveMessage(message, state.jobUrl);
        } catch (e) {
            console.error("Failed to save message:", e);
            setState(prevState => ({...prevState, error: 'Could not save message.'}));
        }
    }, [state.jobUrl]);


    const renderCurrentStep = () => {
        switch (state.currentStep) {
            case Step.Input:
                return isDbLoaded ? (
                    <JobInputForm
                        jobUrl={state.jobUrl}
                        onJobUrlChange={jobUrl => setState(s => ({ ...s, jobUrl, manualDescriptionRequired: false, jobDescription: '', error: null }))}
                        jobDescription={state.jobDescription}
                        onJobDescriptionChange={jobDescription => setState(s => ({ ...s, jobDescription }))}
                        resumeText={state.resumeText}
                        onResumeTextChange={resumeText => setState(s => ({ ...s, resumeText }))}
                        onAnalyze={handleAnalysis}
                        onParsePdf={handleParsePdf}
                        isLoading={state.isLoading}
                        onSaveProfile={handleSaveProfile}
                        manualDescriptionRequired={state.manualDescriptionRequired}
                    />
                ) : <div className="text-center p-8"><p>Loading profile...</p></div>;
            case Step.Verify:
                return state.extractedDetails ? (
                    <DetailsVerification
                        details={state.extractedDetails}
                        initialProfile={state.userProfile}
                        onGenerate={handleGeneration}
                        isLoading={state.isLoading}
                        onBack={handleBackToInput}
                    />
                ) : null;
            case Step.Result:
                return (
                    <MessageResult
                        message={state.generatedMessage}
                        onReset={handleReset}
                        onSaveMessage={handleSaveMessage}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-800 antialiased">
            <Header onShowSavedMessages={() => setState(s => ({...s, isDrawerOpen: true}))} />
            <main className="container mx-auto max-w-4xl px-4 py-8">
                <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 md:p-10 border border-gray-200">
                    <StepIndicator currentStep={state.currentStep} />
                    <div className="mt-8">
                        {state.error && <ErrorDisplay message={state.error} onClose={() => setState(s => ({ ...s, error: null }))} />}
                        {renderCurrentStep()}
                    </div>
                </div>
                <footer className="text-center mt-8 text-gray-500 text-sm">
                    <p>&copy; {new Date().getFullYear()} AI Referral Assistant. Streamline your job applications.</p>
                </footer>
            </main>
            <SavedMessagesDrawer 
                isOpen={state.isDrawerOpen} 
                onClose={() => setState(s => ({ ...s, isDrawerOpen: false }))} 
            />
        </div>
    );
}

export default App;