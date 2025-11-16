
import React, { useState, useCallback } from 'react';
import { JobDetails, AppState, Step } from './types';
import { extractJobDetails, generateReferralMessage, summarizeProfileFromUrl } from './services/geminiService';
import Header from './components/Header';
import StepIndicator from './components/StepIndicator';
import JobInputForm from './components/JobInputForm';
import DetailsVerification from './components/DetailsVerification';
import MessageResult from './components/MessageResult';
import ErrorDisplay from './components/ErrorDisplay';

const initialState: AppState = {
    currentStep: Step.Input,
    jobUrl: '',
    jobDescription: '',
    linkedinUrl: '',
    extractedDetails: null,
    userProfile: '',
    generatedMessage: '',
    isLoading: false,
    error: null,
};

function App() {
    const [state, setState] = useState<AppState>(initialState);

    const handleReset = useCallback(() => {
        setState(initialState);
    }, []);

    const handleAnalysis = useCallback(async (jobUrl: string, jobDescription: string, linkedinUrl: string) => {
        setState(prevState => ({ ...prevState, isLoading: true, error: null, jobUrl, jobDescription, linkedinUrl }));
        try {
            const [details, profileSummary] = await Promise.all([
                extractJobDetails(jobDescription),
                summarizeProfileFromUrl(linkedinUrl)
            ]);

            setState(prevState => ({
                ...prevState,
                isLoading: false,
                currentStep: Step.Verify,
                extractedDetails: details,
                userProfile: profileSummary,
            }));
        } catch (e) {
            console.error(e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during analysis.';
            setState(prevState => ({ ...prevState, isLoading: false, error: errorMessage }));
        }
    }, []);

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
            userProfile: '',
            extractedDetails: null,
        }))
    }, []);


    const renderCurrentStep = () => {
        switch (state.currentStep) {
            case Step.Input:
                return (
                    <JobInputForm 
                        onAnalyze={handleAnalysis} 
                        isLoading={state.isLoading} 
                    />
                );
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
                    />
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-800 antialiased">
            <Header />
            <main className="container mx-auto max-w-4xl px-4 py-8">
                <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 md:p-10 border border-gray-200">
                    <StepIndicator currentStep={state.currentStep} />
                    <div className="mt-8">
                        {state.error && <ErrorDisplay message={state.error} onClose={() => setState(s => ({...s, error: null}))}/>}
                        {renderCurrentStep()}
                    </div>
                </div>
                <footer className="text-center mt-8 text-gray-500 text-sm">
                    <p>&copy; {new Date().getFullYear()} AI Referral Assistant. Streamline your job applications.</p>
                </footer>
            </main>
        </div>
    );
}

export default App;
