import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface JobInputFormProps {
    jobUrl: string;
    onJobUrlChange: (value: string) => void;
    jobDescription: string;
    onJobDescriptionChange: (value: string) => void;
    resumeText: string;
    onResumeTextChange: (value: string) => void;
    onAnalyze: () => void;
    onParsePdf: (file: File) => Promise<void>;
    isLoading: boolean;
    onSaveProfile: () => void;
    manualDescriptionRequired: boolean;
}

const JobInputForm: React.FC<JobInputFormProps> = ({
    jobUrl, onJobUrlChange,
    jobDescription, onJobDescriptionChange,
    resumeText, onResumeTextChange,
    onAnalyze, onParsePdf,
    isLoading, onSaveProfile,
    manualDescriptionRequired
}) => {
    const [urlError, setUrlError] = useState('');
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
    const [isParsing, setIsParsing] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const supportedTextTypes = ['text/plain', 'text/markdown'];
        if (file.type === 'application/pdf') {
            setIsParsing(true);
            try {
                await onParsePdf(file);
            } finally {
                setIsParsing(false);
            }
        } else if (supportedTextTypes.includes(file.type)) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const text = event.target?.result as string;
                onResumeTextChange(text);
            };
            reader.readAsText(file);
        } else {
            alert("Unsupported file type. Please upload a .pdf, .txt, or .md file.");
        }
        e.target.value = ''; // Reset file input to allow re-uploading the same file
    };

    const handleSave = () => {
        onSaveProfile();
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        let isValid = true;
        try {
            new URL(jobUrl);
            setUrlError('');
        } catch (_) {
            setUrlError('Please enter a valid Job Posting URL.');
            isValid = false;
        }

        if (isValid) {
            onAnalyze();
        }
    };

    const isAnalyzeDisabled = isLoading || isParsing || !jobUrl || (manualDescriptionRequired && !jobDescription);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <label htmlFor="jobUrl" className="block text-sm font-medium text-gray-700">
                    Job Posting URL
                </label>
                <div className="flex">
                    <input
                        type="url"
                        id="jobUrl"
                        value={jobUrl}
                        onChange={(e) => onJobUrlChange(e.target.value)}
                        className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${urlError ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="https://www.linkedin.com/jobs/view/..."
                        required
                        aria-describedby="jobUrl-error"
                    />
                </div>
                {urlError && <p id="jobUrl-error" className="text-red-500 text-xs mt-1">{urlError}</p>}
            </div>

            {manualDescriptionRequired && (
                <div>
                    <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-700 mb-1">
                        Job Description
                    </label>
                    <textarea
                        id="jobDescription"
                        rows={8}
                        value={jobDescription}
                        onChange={(e) => onJobDescriptionChange(e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Please paste the job description here..."
                        required
                    />
                </div>
            )}

            <div className="space-y-4 rounded-lg border border-gray-200 p-4 bg-gray-50">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-md font-semibold text-gray-800">Your Profile</h3>
                        <p className="text-sm text-gray-600">Provide your resume to auto-summarize your qualifications.</p>
                    </div>
                     <button
                        type="button"
                        onClick={handleSave}
                        disabled={saveStatus === 'saved' || isLoading || isParsing}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:bg-green-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    >
                        {saveStatus === 'saved' ? 'Saved!' : 'Save Profile'}
                    </button>
                </div>
                
                <div>
                    <label htmlFor="resumeText" className="block text-sm font-medium text-gray-700 mb-1">
                        Resume Content {isParsing && <span className="text-blue-600 font-normal">(Parsing PDF...)</span>}
                    </label>
                    <textarea
                        id="resumeText"
                        rows={6}
                        value={resumeText}
                        onChange={(e) => onResumeTextChange(e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Paste your resume here, or upload a file below."
                    />
                </div>
                <div className="relative">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center">
                        <span className="bg-gray-50 px-2 text-sm text-gray-500">Or</span>
                    </div>
                </div>
                 <div>
                    <label htmlFor="resumeUpload" className="block text-sm font-medium text-gray-700 mb-1">
                        Upload Resume
                    </label>
                    <input
                        id="resumeUpload"
                        type="file"
                        accept=".pdf,.txt,.md"
                        onChange={handleFileChange}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                     <p className="text-xs text-gray-500 mt-1">Supported formats: .pdf, .txt, .md. Uploading will replace pasted content.</p>
                </div>
            </div>

            <div className="flex justify-end pt-2">
                <button
                    type="submit"
                    disabled={isAnalyzeDisabled}
                    className="inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                    {isLoading && !isParsing ? <LoadingSpinner /> : 'Analyze Job'}
                </button>
            </div>
        </form>
    );
};

export default JobInputForm;
